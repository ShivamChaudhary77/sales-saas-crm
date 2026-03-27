import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { LeadStatus, Prisma, TaskStatus, User } from "@prisma/client";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

import { PrismaService } from "../prisma/prisma.service";
import { JwtPayload } from "./auth.types";
import { LoginDto } from "./dto/login.dto";
import { SignupDto } from "./dto/signup.dto";

const scryptAsync = promisify(scrypt);

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existingUser) {
      throw new BadRequestException("An account with that email already exists.");
    }

    const nameParts = dto.name.trim().split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] ?? dto.name.trim();
    const lastName = nameParts.slice(1).join(" ") || "Admin";

    return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const tenant = await tx.tenant.create({
        data: {
          name: dto.companyName || `${firstName}'s Workspace`,
        },
      });

      const user = await tx.user.create({
        data: {
          email: dto.email.toLowerCase(),
          password: await this.hashPassword(dto.password),
          firstName,
          lastName,
          role: "admin",
          tenantId: tenant.id,
        },
      });

      await tx.pipelineStage.createMany({
        data: [
          { tenantId: tenant.id, name: "New", order: 1 },
          { tenantId: tenant.id, name: "Contacted", order: 2 },
          { tenantId: tenant.id, name: "Interested", order: 3 },
          { tenantId: tenant.id, name: "Converted", order: 4 },
          { tenantId: tenant.id, name: "Lost", order: 5 },
        ],
      });

      const firstStage = await tx.pipelineStage.findFirst({
        where: {
          tenantId: tenant.id,
          order: 1,
        },
      });

      if (firstStage) {
        await tx.lead.create({
          data: {
            tenantId: tenant.id,
            ownerId: user.id,
            stageId: firstStage.id,
            name: "Morgan Alvarez",
            company: "Northwind Labs",
            email: "morgan@northwindlabs.com",
            status: LeadStatus.NEW,
            value: 12000,
          },
        });
      }

      await tx.task.create({
        data: {
          tenantId: tenant.id,
          assigneeId: user.id,
          title: "Review new inbound lead",
          notes: "Follow up within 24 hours and confirm budget range.",
          status: TaskStatus.TODO,
        },
      });

      return this.buildAuthResponse(user, tenant.name);
    });
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        email: dto.email.toLowerCase(),
      },
      include: {
        tenant: true,
      },
    });

    if (!user || !(await this.verifyPassword(dto.password, user.password))) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    return this.buildAuthResponse(user, user.tenant.name);
  }

  async getCurrentUser(userId: string, tenantId: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id: userId,
        tenantId,
      },
      include: {
        tenant: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException("User session is no longer valid.");
    }

    return {
      user: this.buildUserResponse(user, user.tenant.name),
    };
  }

  private async hashPassword(password: string) {
    const salt = randomBytes(16).toString("hex");
    const hash = (await scryptAsync(password, salt, 64)) as Buffer;

    return `${salt}:${hash.toString("hex")}`;
  }

  private async verifyPassword(password: string, storedPassword: string) {
    const [salt, storedHash] = storedPassword.split(":");

    if (!salt || !storedHash) {
      return false;
    }

    const derivedHash = (await scryptAsync(password, salt, 64)) as Buffer;

    return timingSafeEqual(Buffer.from(storedHash, "hex"), derivedHash);
  }

  private async buildAuthResponse(user: User, tenantName: string) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      tenant_id: user.tenantId,
      firstName: user.firstName,
      lastName: user.lastName,
      tenantName,
    };

    const token = await this.jwtService.signAsync(payload);

    return {
      token,
      user: this.buildUserResponse(user, tenantName),
    };
  }

  private buildUserResponse(user: User, tenantName: string) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      tenantId: user.tenantId,
      tenantName,
    };
  }
}

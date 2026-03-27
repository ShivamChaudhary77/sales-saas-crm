import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";

import { PrismaService } from "../prisma/prisma.service";
import { InviteUserDto } from "./dto/invite-user.dto";
import { UserRole } from "./user-roles";

const scryptAsync = promisify(scrypt);

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string) {
    return this.prisma.user.findMany({
      where: {
        tenantId,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        tenantId: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async findOne(id: string, tenantId: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        tenantId,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        tenantId: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException("User not found.");
    }

    return user;
  }

  async inviteUser(tenantId: string, actorRole: string, dto: InviteUserDto) {
    this.ensureAdmin(actorRole);

    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: dto.email.toLowerCase(),
      },
    });

    if (existingUser) {
      throw new BadRequestException("A user with that email already exists.");
    }

    const nameParts = dto.name.trim().split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] ?? dto.name.trim();
    const lastName = nameParts.slice(1).join(" ") || dto.role;
    const temporaryPassword = this.generateTemporaryPassword();

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        password: await this.hashPassword(temporaryPassword),
        firstName,
        lastName,
        role: dto.role,
        tenantId,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        tenantId: true,
        createdAt: true,
      },
    });

    return {
      message: "User invited successfully.",
      temporaryPassword,
      user,
    };
  }

  async updateRole(id: string, tenantId: string, actorRole: string, role: UserRole) {
    this.ensureAdmin(actorRole);

    const existingUser = await this.prisma.user.findFirst({
      where: {
        id,
        tenantId,
      },
    });

    if (!existingUser) {
      throw new NotFoundException("User not found.");
    }

    return this.prisma.user.update({
      where: {
        id: existingUser.id,
      },
      data: {
        role,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        tenantId: true,
        createdAt: true,
      },
    });
  }

  private ensureAdmin(role: string) {
    if (role !== "admin") {
      throw new ForbiddenException("Only admins can manage tenant users.");
    }
  }

  private generateTemporaryPassword() {
    return randomBytes(9).toString("base64url");
  }

  private async hashPassword(password: string) {
    const salt = randomBytes(16).toString("hex");
    const hash = (await scryptAsync(password, salt, 64)) as Buffer;

    return `${salt}:${hash.toString("hex")}`;
  }
}

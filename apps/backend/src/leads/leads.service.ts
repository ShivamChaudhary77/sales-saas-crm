import { Injectable, NotFoundException } from "@nestjs/common";
import { LeadStatus } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { CreateLeadDto } from "./dto/create-lead.dto";
import { LeadQueryDto } from "./dto/lead-query.dto";
import { UpdateLeadDto } from "./dto/update-lead.dto";

@Injectable()
export class LeadsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string, query: LeadQueryDto) {
    return this.prisma.lead.findMany({
      where: {
        tenantId,
        status: query.status ? LeadStatus[query.status] : undefined,
        ownerId: query.ownerId || undefined,
      },
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        stage: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async findOne(id: string, tenantId: string) {
    const lead = await this.prisma.lead.findFirst({
      where: {
        id,
        tenantId,
      },
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        stage: true,
      },
    });

    if (!lead) {
      throw new NotFoundException("Lead not found.");
    }

    return lead;
  }

  async create(tenantId: string, input: CreateLeadDto) {
    await this.ensureRelationsBelongToTenant(tenantId, input.ownerId, input.stageId);
    const stage = input.stageId
      ? await this.prisma.pipelineStage.findFirst({
          where: {
            id: input.stageId,
            tenantId,
          },
        })
      : await this.prisma.pipelineStage.findFirst({
          where: {
            tenantId,
          },
          orderBy: {
            order: "asc",
          },
        });

    return this.prisma.lead.create({
      data: {
        tenantId,
        ownerId: input.ownerId || null,
        stageId: stage?.id ?? null,
        name: input.name,
        company: input.company,
        email: input.email,
        status: input.status ? LeadStatus[input.status] : this.mapStageToStatus(stage?.name),
        value: input.value ?? 0,
      },
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        stage: true,
      },
    });
  }

  async update(id: string, tenantId: string, input: UpdateLeadDto) {
    await this.findOne(id, tenantId);
    await this.ensureRelationsBelongToTenant(tenantId, input.ownerId, input.stageId);

    return this.prisma.lead.update({
      where: {
        id,
      },
      data: {
        ownerId: input.ownerId === undefined ? undefined : input.ownerId || null,
        stageId: input.stageId === undefined ? undefined : input.stageId || null,
        name: input.name,
        company: input.company,
        email: input.email,
        status: input.status ? LeadStatus[input.status] : undefined,
        value: input.value,
      },
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        stage: true,
      },
    });
  }

  async remove(id: string, tenantId: string) {
    await this.findOne(id, tenantId);

    await this.prisma.lead.delete({
      where: {
        id,
      },
    });

    return { success: true };
  }

  private async ensureRelationsBelongToTenant(
    tenantId: string,
    ownerId?: string,
    stageId?: string,
  ) {
    if (ownerId) {
      const owner = await this.prisma.user.findFirst({
        where: {
          id: ownerId,
          tenantId,
        },
        select: { id: true },
      });

      if (!owner) {
        throw new NotFoundException("Assigned user not found in this tenant.");
      }
    }

    if (stageId) {
      const stage = await this.prisma.pipelineStage.findFirst({
        where: {
          id: stageId,
          tenantId,
        },
        select: { id: true },
      });

      if (!stage) {
        throw new NotFoundException("Pipeline stage not found in this tenant.");
      }
    }
  }

  private mapStageToStatus(stageName?: string) {
    const normalized = stageName?.trim().toLowerCase();

    if (normalized === "contacted") {
      return LeadStatus.QUALIFIED;
    }

    if (normalized === "interested") {
      return LeadStatus.PROPOSAL;
    }

    if (normalized === "converted") {
      return LeadStatus.WON;
    }

    if (normalized === "lost") {
      return LeadStatus.LOST;
    }

    return LeadStatus.NEW;
  }
}

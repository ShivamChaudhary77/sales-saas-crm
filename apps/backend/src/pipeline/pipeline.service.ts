import { Injectable, NotFoundException } from "@nestjs/common";
import { LeadStatus } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";

type CreateStageInput = {
  name: string;
  order: number;
};

@Injectable()
export class PipelineService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string) {
    return this.prisma.pipelineStage.findMany({
      where: { tenantId },
      include: {
        leads: {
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
        },
        _count: {
          select: {
            leads: true,
          },
        },
      },
      orderBy: {
        order: "asc",
      },
    });
  }

  create(tenantId: string, input: CreateStageInput) {
    return this.prisma.pipelineStage.create({
      data: {
        tenantId,
        ...input,
      },
      include: {
        leads: {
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
        },
        _count: {
          select: {
            leads: true,
          },
        },
      },
    });
  }

  async moveLead(tenantId: string, leadId: string, stageId: string) {
    const [lead, stage] = await Promise.all([
      this.prisma.lead.findFirst({
        where: {
          id: leadId,
          tenantId,
        },
      }),
      this.prisma.pipelineStage.findFirst({
        where: {
          id: stageId,
          tenantId,
        },
      }),
    ]);

    if (!lead) {
      throw new NotFoundException("Lead not found.");
    }

    if (!stage) {
      throw new NotFoundException("Stage not found.");
    }

    return this.prisma.lead.update({
      where: {
        id: lead.id,
      },
      data: {
        stageId: stage.id,
        status: this.mapStageToStatus(stage.name),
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

  private mapStageToStatus(stageName: string) {
    const normalized = stageName.trim().toLowerCase();

    if (normalized === "new") {
      return LeadStatus.NEW;
    }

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

import { Injectable, NotFoundException } from "@nestjs/common";
import { TaskStatus } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service";
import { CreateTaskDto } from "./dto/create-task.dto";
import { TaskQueryDto } from "./dto/task-query.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string, query: TaskQueryDto) {
    return this.prisma.task.findMany({
      where: {
        tenantId,
        status: query.status ? TaskStatus[query.status] : undefined,
        assigneeId: query.assigneeId || undefined,
        leadId: query.leadId || undefined,
      },
      include: {
        assignee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        lead: {
          select: {
            id: true,
            name: true,
            company: true,
            email: true,
            status: true,
          },
        },
      },
      orderBy: [
        {
          dueDate: "asc",
        },
        {
          createdAt: "desc",
        },
      ],
    });
  }

  async create(tenantId: string, input: CreateTaskDto) {
    await this.ensureRelationsBelongToTenant(tenantId, input.leadId, input.assigneeId);

    return this.prisma.task.create({
      data: {
        tenantId,
        leadId: input.leadId,
        assigneeId: input.assigneeId,
        title: input.title,
        notes: input.notes,
        status: input.status ? TaskStatus[input.status] : TaskStatus.TODO,
        dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
      },
      include: {
        assignee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        lead: {
          select: {
            id: true,
            name: true,
            company: true,
            email: true,
            status: true,
          },
        },
      },
    });
  }

  async update(id: string, tenantId: string, input: UpdateTaskDto) {
    await this.findOne(id, tenantId);
    await this.ensureRelationsBelongToTenant(tenantId, undefined, input.assigneeId);

    return this.prisma.task.update({
      where: {
        id,
      },
      data: {
        assigneeId: input.assigneeId === undefined ? undefined : input.assigneeId || null,
        title: input.title,
        notes: input.notes,
        status: input.status ? TaskStatus[input.status] : undefined,
        dueDate: input.dueDate === undefined ? undefined : input.dueDate ? new Date(input.dueDate) : null,
      },
      include: {
        assignee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        lead: {
          select: {
            id: true,
            name: true,
            company: true,
            email: true,
            status: true,
          },
        },
      },
    });
  }

  private async findOne(id: string, tenantId: string) {
    const task = await this.prisma.task.findFirst({
      where: {
        id,
        tenantId,
      },
      select: {
        id: true,
      },
    });

    if (!task) {
      throw new NotFoundException("Task not found.");
    }

    return task;
  }

  private async ensureRelationsBelongToTenant(
    tenantId: string,
    leadId?: string,
    assigneeId?: string,
  ) {
    if (leadId) {
      const lead = await this.prisma.lead.findFirst({
        where: {
          id: leadId,
          tenantId,
        },
        select: { id: true },
      });

      if (!lead) {
        throw new NotFoundException("Lead not found in this tenant.");
      }
    }

    if (assigneeId) {
      const assignee = await this.prisma.user.findFirst({
        where: {
          id: assigneeId,
          tenantId,
        },
        select: { id: true },
      });

      if (!assignee) {
        throw new NotFoundException("Assigned user not found in this tenant.");
      }
    }
  }
}

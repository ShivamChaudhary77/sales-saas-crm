import "dotenv/config";

import { LeadStatus, PrismaClient, TaskStatus } from "@prisma/client";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";

const prisma = new PrismaClient();
const scryptAsync = promisify(scrypt);

const tempUser = {
  name: "Shivam",
  company: "oslohq",
  email: "shivam@oslohq.local",
  password: "OsloHQ!Shivam27",
};

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = (await scryptAsync(password, salt, 64)) as Buffer;

  return `${salt}:${hash.toString("hex")}`;
}

async function main() {
  const tenant =
    (await prisma.tenant.findFirst({
      where: {
        name: tempUser.company,
      },
    })) ??
    (await prisma.tenant.create({
      data: {
        name: tempUser.company,
      },
    }));

  const hashedPassword = await hashPassword(tempUser.password);

  const user = await prisma.user.upsert({
    where: {
      email: tempUser.email,
    },
    update: {
      firstName: tempUser.name,
      lastName: "Admin",
      role: "admin",
      tenantId: tenant.id,
      password: hashedPassword,
    },
    create: {
      email: tempUser.email,
      password: hashedPassword,
      firstName: tempUser.name,
      lastName: "Admin",
      role: "admin",
      tenantId: tenant.id,
    },
  });

  await prisma.pipelineStage.createMany({
    data: [
      { tenantId: tenant.id, name: "New", order: 1 },
      { tenantId: tenant.id, name: "Contacted", order: 2 },
      { tenantId: tenant.id, name: "Interested", order: 3 },
      { tenantId: tenant.id, name: "Converted", order: 4 },
      { tenantId: tenant.id, name: "Lost", order: 5 },
    ],
    skipDuplicates: true,
  });

  const firstStage = await prisma.pipelineStage.findFirst({
    where: {
      tenantId: tenant.id,
      order: 1,
    },
  });

  const leadCount = await prisma.lead.count({
    where: {
      tenantId: tenant.id,
    },
  });

  if (firstStage && leadCount === 0) {
    await prisma.lead.create({
      data: {
        tenantId: tenant.id,
        ownerId: user.id,
        stageId: firstStage.id,
        name: "Nora Bennett",
        company: "OsloHQ Inbound",
        email: "nora@oslohq.com",
        status: LeadStatus.NEW,
        value: 8000,
      },
    });
  }

  const taskCount = await prisma.task.count({
    where: {
      tenantId: tenant.id,
    },
  });

  if (taskCount === 0) {
    await prisma.task.create({
      data: {
        tenantId: tenant.id,
        assigneeId: user.id,
        title: "Welcome to the workspace",
        notes: "Review the dashboard and invite your first teammate.",
        status: TaskStatus.TODO,
      },
    });
  }

  console.log("Temporary admin account is ready:");
  console.log(`Name: ${tempUser.name}`);
  console.log(`Company: ${tempUser.company}`);
  console.log(`Email: ${tempUser.email}`);
  console.log(`Password: ${tempUser.password}`);
}

main()
  .catch((error) => {
    console.error("Failed to seed temporary user.");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

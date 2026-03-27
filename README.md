<<<<<<< HEAD
# SaaS CRM Monorepo

Full-stack CRM starter built with:

- Next.js App Router
- NestJS
- TypeScript
- Prisma
- PostgreSQL
- Tailwind CSS

## Apps

- `apps/frontend`: Next.js frontend with auth pages and dashboard shell
- `apps/backend`: NestJS REST API with Prisma-powered CRM modules

## Quick start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy env values:

   ```bash
   cp .env.example apps/backend/.env
   cp .env.example apps/frontend/.env.local
   ```

3. Generate Prisma client and run migrations:

   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

   This step is required before signup will work because it creates the PostgreSQL tables used by the NestJS API.

4. Start both apps:

   ```bash
   npm run dev
   ```

## Temporary Dev Login

After PostgreSQL is running and migrations are applied, you can create a temporary admin account with:

```bash
npm run seed:temp-user --workspace @saas-crm/backend
```

Seeded account:

- Name: `Shivam`
- Company: `oslohq`
- Email: `shivam@oslohq.local`
- Password: `OsloHQ!Shivam27`

## Default URLs

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000/api`

## Backend modules

- `auth`
- `users`
- `tenants`
- `leads`
- `tasks`
- `pipeline`
=======
# sales-saas-crm
>>>>>>> a4bc30630582df22f4d2f423bf2e43ecba2f653f

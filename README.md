# Clinic SaaS Backend MVP

## 1. High-level architecture summary

This project is a multi-tenant NestJS REST backend for a clinic SaaS MVP. Each clinic is a tenant, and every business-critical record is scoped by `clinicId`. Authentication uses JWT access tokens plus refresh-token rotation with a single active session per user. Authorization is enforced through role-based guards and clinic-aware service queries. Prisma manages the PostgreSQL schema, migrations, and seed data, while audit logging records important security and mutation events.

Core design choices:

- NestJS monolith with clean feature modules
- Prisma ORM with PostgreSQL
- UUID primary keys on all models
- `timestamptz` timestamps for timezone-safe persistence
- Clinic isolation enforced in JWT payloads and service queries
- Internal billing/subscription surface restricted to owners
- File handling limited to metadata storage for MVP

## 2. Final folder structure

```text
.
├── prisma
│   ├── migrations
│   │   ├── 20260321140000_init
│   │   │   └── migration.sql
│   │   └── migration_lock.toml
│   ├── schema.prisma
│   └── seed.ts
├── src
│   ├── app.module.ts
│   ├── main.ts
│   ├── appointments
│   ├── audit-logs
│   ├── auth
│   ├── clinics
│   ├── common
│   ├── config
│   ├── consultations
│   ├── files
│   ├── patients
│   ├── payments
│   ├── prescriptions
│   ├── prisma
│   ├── subscriptions
│   └── users
├── test
├── .env.example
├── docker-compose.yml
├── Dockerfile
├── package.json
└── tsconfig*.json
```

## 3. Module-by-module implementation

- `auth`: clinic registration, login, refresh, logout, current-user lookup, JWT strategies
- `clinics`: authenticated clinic profile read/update
- `users`: clinic user management with role constraints
- `patients`: clinic-scoped patient CRUD for MVP
- `appointments`: scheduling, filtering, status transitions, doctor-specific restrictions
- `consultations`: encounter creation/update with appointment ownership validation
- `prescriptions`: consultation-scoped prescription CRUD
- `subscriptions`: owner-only subscription read/update
- `payments`: owner-only payment listing and detail
- `audit-logs`: owner/admin audit-log listing and write helpers
- `files`: patient file metadata create/read
- `common`: decorators, guards, filters, interfaces, utilities, clinic access helpers
- `prisma`: Prisma client bootstrapping

## 4. Environment variables

See [.env.example](./.env.example).

Important variables:

- `DATABASE_URL`
- `JWT_ACCESS_SECRET`
- `JWT_ACCESS_EXPIRES_IN`
- `JWT_REFRESH_SECRET`
- `JWT_REFRESH_EXPIRES_IN`
- `PORT`
- `API_PREFIX`
- `APP_CORS_ORIGIN`

## 5. Docker support

- [Dockerfile](./Dockerfile) builds the production image
- [docker-compose.yml](./docker-compose.yml) runs the Nest API with PostgreSQL

Start the stack:

```bash
cp .env.example .env
docker compose up --build
```

## 6. Migration instructions

Install dependencies and generate the Prisma client:

```bash
npm install
npx prisma generate
```

Create or apply migrations:

```bash
npx prisma migrate dev --name init
npx prisma migrate deploy
```

An initial generated SQL migration is already included in [`prisma/migrations/20260321140000_init/migration.sql`](./prisma/migrations/20260321140000_init/migration.sql).

## 7. Seed script

The seed script creates:

- a demo clinic
- an owner account
- a starter subscription
- a seed audit log entry

Run it with:

```bash
npm run prisma:seed
```

Seed inputs are configurable through:

- `SEED_CLINIC_NAME`
- `SEED_CLINIC_SLUG`
- `SEED_OWNER_EMAIL`
- `SEED_OWNER_PASSWORD`

## 8. API usage examples

Register a clinic:

```bash
curl -X POST http://localhost:3000/api/v1/auth/register-clinic \
  -H "Content-Type: application/json" \
  -d '{
    "clinicName": "Acme Clinic",
    "clinicSlug": "acme-clinic",
    "ownerFirstName": "Alice",
    "ownerLastName": "Owner",
    "ownerEmail": "alice@acme-clinic.com",
    "ownerPassword": "ChangeMe123!"
  }'
```

Login:

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@acme-clinic.com",
    "password": "ChangeMe123!"
  }'
```

Create a patient:

```bash
curl -X POST http://localhost:3000/api/v1/patients \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "phone": "5551234567",
    "sex": "MALE"
  }'
```

Create an appointment:

```bash
curl -X POST http://localhost:3000/api/v1/appointments \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "<PATIENT_ID>",
    "doctorId": "<DOCTOR_ID>",
    "scheduledAt": "2026-03-22T09:00:00.000Z",
    "durationMinutes": 30,
    "reasonForVisit": "Follow-up"
  }'
```

Refresh an access token:

```bash
curl -X POST http://localhost:3000/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<REFRESH_TOKEN>"
  }'
```

## 9. Notes on clinic isolation

Clinic isolation is enforced in three layers:

1. Access and refresh JWTs carry `clinicId`
2. Protected DTOs never accept client-supplied `clinicId`
3. Services query by both record id and authenticated `clinicId`

Additional safeguards:

- referenced doctors and patients are verified against the caller's clinic
- doctors are restricted to their own appointments, consultations, and prescriptions where required
- owner-only billing endpoints do not rely on incoming clinic identifiers

## 10. Notes on what is intentionally postponed until post-MVP

The following are intentionally left for later phases:

- password reset and email verification
- invitation-based user onboarding
- binary file upload/storage integration
- soft deletes and archival workflows
- advanced per-action permissions beyond role-based access
- webhooks and payment-provider integrations
- rate limiting and abuse protection beyond the structural hook points
- background jobs, notifications, and analytics pipelines
- microservices or event-driven decomposition

## 11. Validation completed

Completed locally:

- `npm run build`
- `npm test -- --runInBand`
- `npx prisma generate`
- `npx prisma validate`

# Clinic SaaS MVP

A multi-tenant NestJS REST API for a clinic SaaS, plus a Next.js public booking site that runs against it.

**Quick start:** [Running locally](#5-running-locally) · **API docs:** http://localhost:3000/api/v1/docs

## 1. High-level architecture summary

Each clinic is a tenant, and every business-critical record is scoped by `clinicId`. Authentication uses JWT access tokens plus refresh-token rotation with a single active session per user. Authorization is enforced through role-based guards and clinic-aware service queries. Prisma manages the PostgreSQL schema, migrations, and seed data, while audit logging records important security and mutation events.

The repo holds two deployables:

- **`src/`** — the NestJS API (37 endpoints across 12 tags), documented with OpenAPI/Swagger.
- **`apps/web/`** — a Next.js 15 App Router site serving the public, unauthenticated patient booking flow. It has no fixtures; every clinic, time slot, and booking is read from and written to the API.

Core design choices:

- NestJS monolith with clean feature modules
- Prisma ORM with PostgreSQL
- UUID primary keys on all models
- `timestamptz` timestamps for timezone-safe persistence
- Clinic isolation enforced in JWT payloads and service queries
- Internal billing/subscription surface restricted to owners
- File handling limited to metadata storage for MVP
- Availability derived from clinic booking config rather than stored as rows

## 2. Final folder structure

```text
.
├── prisma
│   ├── migrations
│   │   ├── 20260321140000_init
│   │   ├── 20260803073230_clinic_booking_config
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
│   ├── public-booking      # unauthenticated patient booking surface
│   ├── subscriptions
│   └── users
├── apps
│   └── web                 # Next.js public booking site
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
- `public-booking`: unauthenticated clinic lookup, derived availability, patient self-booking
- `common`: decorators, guards, filters, interfaces, utilities, clinic access helpers
- `prisma`: Prisma client bootstrapping

Guards are applied per-controller, not globally. `PublicBookingController` is public precisely because it omits `JwtAuthGuard`; its write endpoint still carries `ThrottlerGuard` (5 requests/minute/IP).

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
- `SWAGGER_ENABLED`

The frontend reads `NEXT_PUBLIC_API_URL` from `apps/web/.env.local` — see [apps/web/.env.local.example](./apps/web/.env.local.example).

## 5. Running locally

Postgres runs in Docker; the API and the web app run on the host. That keeps a single
`DATABASE_URL` valid for Nest, `prisma migrate`, `prisma db seed`, and `prisma studio` alike.

### First-time setup

```bash
cp .env.example .env          # then set DATABASE_URL and the two JWT secrets
npm install
docker compose up -d postgres
npx prisma generate
npx prisma migrate deploy
npx prisma db seed

cd apps/web
cp .env.local.example .env.local
npm install
```

> **Port note.** The compose Postgres publishes on host port **5433**, not 5432, so it
> coexists with a natively installed PostgreSQL. `DATABASE_URL` must match:
> `postgresql://postgres:postgres@localhost:5433/clinic_saas?schema=public`

> **JWT secrets.** `src/config/env.validation.ts` requires at least 16 characters, so the
> placeholders in `.env.example` will fail startup. Generate real ones with:
> `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### Day to day

Three terminals:

```bash
docker compose up -d postgres   # 1. database        -> localhost:5433
npm run start:dev               # 2. API             -> http://localhost:3000/api/v1
cd apps/web && npm run dev      # 3. booking site    -> http://localhost:3001
```

The web app runs on 3001 because the API holds 3000; `APP_CORS_ORIGIN` is set to match.

Useful extras:

- `npx prisma studio` — browse the database
- `npm test` — unit tests
- `docker compose down -v` — reset the database completely

### All-Docker alternative

[docker-compose.yml](./docker-compose.yml) also defines an `app` service that runs the API in a
container. If you use it, point `DATABASE_URL` at the compose hostname instead
(`postgres:5432`, see the commented line in `.env.example`), since `localhost:5433` only resolves
from the host.

## 6. API documentation (Swagger)

With the API running, interactive OpenAPI docs are at:

**http://localhost:3000/api/v1/docs** (raw document at `/api/v1/docs-json`)

Request and response schemas are generated by the `@nestjs/swagger` CLI plugin
(enabled in [nest-cli.json](./nest-cli.json)) from the TypeScript types and `class-validator`
decorators, so the docs stay in step with the DTOs automatically.

To call the protected endpoints:

1. `POST /auth/login` with the seeded owner (`owner@demo-clinic.com` / `ChangeMe123!`)
2. Copy `accessToken` from the response
3. Click **Authorize**, paste it, and the rest of the endpoints become callable

Set `SWAGGER_ENABLED=false` to disable the docs route.

## 7. Migrations and seed

```bash
npx prisma migrate deploy   # apply existing migrations
npx prisma migrate dev      # create a new one after editing schema.prisma
npx prisma db seed
```

The seed script creates:

- a demo clinic, including its public booking configuration
- an owner account
- a doctor account (public booking needs an `ACTIVE` `DOCTOR` to assign appointments to)
- a starter subscription
- a seed audit log entry

Run it with:

```bash
npm run prisma:seed
```

> Use `npx prisma db seed` (or `npm run prisma:seed`, which now wraps it) rather than calling
> `tsx prisma/seed.ts` directly — `tsx` does not load `.env`, so `DATABASE_URL` would be undefined.

Seed inputs are configurable through:

- `SEED_CLINIC_NAME`
- `SEED_CLINIC_SLUG`
- `SEED_OWNER_EMAIL`
- `SEED_OWNER_PASSWORD`
- `SEED_DOCTOR_EMAIL`
- `SEED_DOCTOR_PASSWORD`

## 8. Public booking site (`apps/web`)

A Next.js 15 App Router app serving the patient-facing flow: pick a clinic, pick a day and time,
enter details, confirm. It holds no fixture data — clinics, availability, and bookings all go
through the API's `public-booking` endpoints.

Routes:

| Route | Purpose |
|---|---|
| `/` | clinic index, from `GET /public/clinics` |
| `/book/[clinicSlug]` | booking flow; renders a not-found state for unknown slugs and a disabled state when the clinic has booking switched off |
| `/book/[clinicSlug]/success` | confirmation with booking reference |

### How availability works

`Clinic` stores a booking window (`openWeekdays`, `openTime`, `closeTime`, `slotDurationMinutes`)
rather than individual slot rows. `GET /public/clinics/:slug/availability` steps through that
window and marks a slot unavailable if it is in the past or overlaps an existing appointment for
the assigned doctor. Each slot's `id` is its ISO start instant, which is what the booking endpoint
expects back — so there is no separate slot table to keep in sync.

Slot generation lives in a pure function,
[`src/public-booking/slot-derivation.util.ts`](./src/public-booking/slot-derivation.util.ts),
covered by unit tests that need no database.

### Booking a slot

`POST /public/clinics/:slug/appointments` re-checks the slot inside a transaction (so a booking
that raced another returns `409`), finds or creates the `Patient` by clinic + email, then creates
the `Appointment`. Since there is no authenticated actor, `createdBy` is attributed to the clinic
owner and the audit-log entry is written with a null `userId`.

## 9. API usage examples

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

Public booking, no authentication required:

```bash
# clinic profile
curl http://localhost:3000/api/v1/public/clinics/demo-clinic

# availability (slot ids are ISO start instants)
curl "http://localhost:3000/api/v1/public/clinics/demo-clinic/availability?days=6"

# book a slot
curl -X POST http://localhost:3000/api/v1/public/clinics/demo-clinic/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "slotStartsAt": "<SLOT_ID_FROM_AVAILABILITY>",
    "firstName": "Jane",
    "lastName": "Doe",
    "email": "jane.doe@example.com",
    "mobileNumber": "91234567",
    "reasonForVisit": "Persistent cough"
  }'
```

## 10. Notes on clinic isolation

Clinic isolation is enforced in three layers:

1. Access and refresh JWTs carry `clinicId`
2. Protected DTOs never accept client-supplied `clinicId`
3. Services query by both record id and authenticated `clinicId`

Additional safeguards:

- referenced doctors and patients are verified against the caller's clinic
- doctors are restricted to their own appointments, consultations, and prescriptions where required
- owner-only billing endpoints do not rely on incoming clinic identifiers

## 11. Known limitations

Deliberate constraints of this build, not oversights:

- **No timezone handling.** `openTime`/`closeTime` are treated as server-local wall clock and
  slots are generated in the server's timezone. This is correct only while the clinic and the
  server share a timezone — true for local development, not for a real multi-region deployment.
  Fixing it means storing a per-clinic IANA timezone and converting through it.
- **One doctor per clinic for public booking.** Availability and bookings resolve to the first
  `ACTIVE` `DOCTOR` in the clinic. There is no per-doctor schedule model and no doctor selection
  in the booking UI.
- **Clinic-level booking windows only.** No per-day overrides, holidays, breaks, or blackout dates.
- **No staff-facing UI.** The authenticated endpoints are exercised through Swagger; there is no
  dashboard, calendar, or admin screen.
- **Thin test coverage.** Unit tests cover the slot derivation, role guard, and status/audit
  utilities. There are no controller or end-to-end tests.

## 12. Notes on what is intentionally postponed until post-MVP

The following are intentionally left for later phases:

- password reset and email verification
- invitation-based user onboarding
- binary file upload/storage integration
- soft deletes and archival workflows
- advanced per-action permissions beyond role-based access
- webhooks and payment-provider integrations
- broader rate limiting beyond the public booking endpoint
- background jobs, notifications, and analytics pipelines
- microservices or event-driven decomposition

## 13. Validation completed

Completed locally:

- `npm run build`
- `npm test -- --runInBand`
- `npx prisma generate`
- `npx prisma validate`
- `cd apps/web && npx tsc --noEmit && npm run build`
- full booking round trip through the UI against a live database

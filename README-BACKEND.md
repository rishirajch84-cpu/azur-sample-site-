# AURA backend — setup

## 1. Copy files
Merge `src/`, `prisma/`, `tests/`, `vitest.config.mts`, `.env.example` into `D:\Projects\aura`.
Existing files with the same name (e.g. `src/data/vehicles.ts`, `src/lib/*`): **diff first**, keep your versions of anything already working,
and make sure the `vehicles` array in `src/data/vehicles.ts` stays the one source of truth.
`src/proxy.ts` is for Next 16 (use `middleware.ts` + `export function middleware` on older versions; don't keep both).

## 2. Install
```powershell
npm i zod server-only @prisma/client@6
npm i -D prisma@6 vitest
```
(Pinned to Prisma 6 style generator. Prisma 7 needs `prisma.config.ts` + a driver adapter — different setup.)
Ensure tsconfig has `"paths": { "@/*": ["./src/*"] }`.

## 3. Env + DB
```powershell
copy .env.example .env      # fill DATABASE_URL, BUSINESS_EMAIL, EMAIL_*
npx prisma migrate dev --name init
npx prisma generate
```
Without DATABASE_URL: homepage works, form APIs return 503 DATABASE_UNAVAILABLE (never fake success).
Email: `EMAIL_PROVIDER=resend` + `EMAIL_API_KEY` + `EMAIL_FROM` (verified domain) + `BUSINESS_EMAIL`. `none` = skip emails, still save.

## 4. package.json scripts
```json
"test": "vitest run",
"typecheck": "tsc --noEmit",
"postinstall": "prisma generate"
```

## 5. Check
```powershell
npm run typecheck; npm run lint; npm test; npm run build
curl http://localhost:3000/api/health
curl -X POST http://localhost:3000/api/contact -H "Content-Type: application/json" -d "{\"name\":\"Test User\",\"email\":\"t@example.com\",\"message\":\"Hello from curl test\"}"
```

## Frontend contract
All POST endpoints take JSON, return `{success,message,data,error}`. Add a hidden input named `website` in each form (honeypot) and send it as-is.
Test drive: `preferredDate` = `YYYY-MM-DD`, `preferredTime` = `HH:MM`. Newsletter: `consent: true`.
Enquiry types: GENERAL | SPECIFICATIONS | PRICING | CONFIGURATION | DELIVERY | OTHER.

## Known limits
- Rate limiter is in-memory (per instance). Use Redis/Upstash for multi-instance/serverless.
- Email provider implemented: Resend only (plain fetch, no SDK).
- No admin UI/auth by design; read records via Prisma Studio / SQL.

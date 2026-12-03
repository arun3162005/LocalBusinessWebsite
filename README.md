# The Roast & Crumb

A mobile responsive cafe storefront and staff dashboard built with Next.js, TypeScript, Tailwind CSS, Prisma, and SQLite.

## Local setup

Requirements: Node.js 20 or newer and npm.

```powershell
npm ci
Copy-Item .env.example .env
npm run setup
npm run dev
```

`npm run setup` generates Prisma Client, creates or updates the SQLite database
from the checked-in schema, and loads the development demo data. The repository
includes a clean demo database and a development-only `.env` so the storefront
also opens immediately after cloning. Setup creates the demo admin and sample
inquiries; do not use those demo credentials or settings for a live deployment.

Open `http://localhost:3000` for the storefront and `http://localhost:3000/admin` for the staff dashboard.

Development seed credentials:

- PIN: `1234`
- Email: `admin@roastandcrumb.in`
- Password: `admin123`

The demo account is created only when `NODE_ENV` is not `production`. Production seeding requires `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD`, and `ADMIN_PIN` to be configured privately.

After five failed sign-in attempts, that admin account is locked for 15 minutes. A successful login clears the counter. Production requires an admin password of at least 12 characters and an 8–12 digit PIN. The demo credentials and one-click login are available only outside production.

## Environment

The committed `.env` is for local development only. Before deploying, configure
private environment variables on the host and set `JWT_SECRET` to a unique
random value of at least 32 characters. For example, in PowerShell:

```powershell
$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
$bytes = New-Object byte[] 48
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

Use the generated value as `JWT_SECRET`. The development example value is
rejected in production.

The demo database is `prisma/github-demo.db`. SQLite is intended for a single app instance with a persistent, writable filesystem. For production, set `DATABASE_URL` to a database file on the host's persistent volume and back it up regularly. Do not use an ephemeral serverless filesystem or run multiple app instances against a local SQLite file. The schema can be changed to PostgreSQL when a managed database is preferred.

The cafe settings can be edited by staff in the dashboard. Menu items and inquiries are stored in the database. `npm run build` generates Prisma Client and builds the production app; use `npm start` to serve that build.

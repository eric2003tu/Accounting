# AccPlan

An accounting and business management frontend built with Next.js 16 (App Router), React 19 and Tailwind CSS 4.

There is no backend. Every screen runs on demo data held in the browser: records start from the seed in
`app/lib/demo/seed.ts` and are saved to `localStorage` by `app/lib/demo/db.ts`, so anything you create, edit,
approve or delete persists across reloads in that browser.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Demo accounts

All seeded accounts use the password `User@12345`. The login page also has one-click buttons for each role.

| Role    | Email                        | Lands on     |
| ------- | ---------------------------- | ------------ |
| Admin   | admin@accplan.com            | `/admin`     |
| Owner   | eric.tuyishime@accplan.com   | `/dashboard` |
| Manager | jean.claude@accplan.com      | `/manager`   |
| Normal  | user@accplan.com             | `/normal`    |

New sign-ups are verified with the one-time code `123456` and start as Normal users. A Normal user can apply to
become an Owner; when an Admin approves the application, the user is promoted and gets the business they applied with.

## Project layout

| Path                   | What it holds                                                    |
| ---------------------- | ---------------------------------------------------------------- |
| `app/lib/demo/`        | Demo database (`db.ts`) and its seed data (`seed.ts`)            |
| `app/lib/clients/`     | Data clients used by pages; they read and write the demo database |
| `app/admin/`           | Platform admin console                                           |
| `app/dashboard/`       | Business owner workspace                                         |
| `app/manager/`         | Business manager workspace                                       |
| `app/normal/`          | Normal user workspace                                            |

## Scripts

| Command             | Purpose                    |
| ------------------- | -------------------------- |
| `npm run dev`       | Start the dev server       |
| `npm run build`     | Production build           |
| `npm run start`     | Serve the production build |
| `npm run lint`      | ESLint                     |
| `npm run typecheck` | TypeScript, no emit        |

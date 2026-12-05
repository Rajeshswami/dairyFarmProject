# Free deploy: Fly.io (API) + Netlify (frontend)

This NestJS API should run on **Fly.io** (always-on free allowance). Keep the React/Vite UI on **Netlify**. Do not host NestJS on Netlify.

## Why not Render free?

Render’s free web service **sleeps after idle**. Cold starts make the app feel broken. Fly keeps one small machine warm with `min_machines_running = 1`.

## 1. Backend on Fly.io

1. Install the CLI and sign in: https://fly.io/docs/hands-on/install-flyctl/
2. From this repo:

```bash
fly launch --no-deploy   # accept/create app; keep existing fly.toml if prompted
fly secrets set \
  MONGODB_URI="mongodb+srv://..." \
  JWT_SECRET="your-long-secret" \
  JWT_EXPIRES_IN="1d" \
  FRONTEND_URL="https://YOUR-SITE.netlify.app" \
  MILK_RATE="75" \
  FARM_TIMEZONE="Asia/Kolkata" \
  NODE_ENV="production"
fly deploy
```

3. Health check: `https://YOUR-APP.fly.dev/api/health` should return `{ "status": "ok", ... }`.

4. Update `app` in `fly.toml` if `fly launch` chose a different name.

## 2. Frontend on Netlify

Point Netlify at the Vite frontend repo (`dairyFarmManagementFrontend`).

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Publish directory | `dist` |
| Env var | `VITE_API_URL=https://YOUR-APP.fly.dev/api` |

Redeploy after setting `VITE_API_URL` (Vite bakes env vars at build time).

## 3. MongoDB Atlas (free)

Keep Atlas M0. In Network Access, allow Fly egress (or temporarily `0.0.0.0/0` for a small private farm app).

Recommended indexes (also defined in schemas so Mongoose can create them):

- `milkdeliveries`: `{ date: 1 }`, `{ customerId: 1, date: 1 }`
- `payments`: `{ customerId: 1, paymentDate: -1 }`, `{ billId: 1 }`
- `monthlybills`: unique `{ customerId: 1, year: 1, month: 1 }` (already present)

## 4. Auth / cookies

Production cookies use `SameSite=None; Secure` so Netlify ↔ Fly cross-site login works. `FRONTEND_URL` must match the Netlify origin exactly for CORS.

## 5. Security note

If MongoDB / JWT secrets were ever committed, rotate them in Atlas and set new values with `fly secrets set`.

# AuraBio

Link-in-bio pages with music, widgets, effects and themes.

## Run locally

Needs Node.js 20.9+, MySQL 8 and Redis.

```sh
npm ci
cp .env.example .env.local   # fill in DB_*, JWT_SECRET_KEY, REDIS_URL
npx drizzle-kit push
npm run dev
```

## Notices

See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

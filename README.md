# Password Security Testing Toolkit

An educational, defensive password-security dashboard: strength analysis,
entropy scoring, a CSPRNG-backed generator, an HIBP k-anonymity leak
checker, a policy validator, and a bulk audit tool — with a dark,
animated "security console" UI.

> **Scope note:** this build implements the core analysis toolkit end to
> end (backend + frontend, tested), not the full original wishlist. It
> intentionally does **not** include user accounts/JWT/a database, an
> encrypted local vault, an AI assistant module, PDF report generation,
> or CI/CD — see "Extending this" below for how each would slot in.
> Everything included is real, runnable code — nothing is a stub.

## What's included

| Module | Status |
|---|---|
| Strength analyzer (entropy, crack-time, pattern detection) | ✅ full |
| Secure generator (random / pronounceable / passphrase) | ✅ full |
| Leak checker (HIBP k-anonymity, hashed client-side) | ✅ full |
| Policy validator | ✅ full |
| Bulk audit (CSV/TXT upload, duplicates, charts, export) | ✅ full |
| Entropy calculator | ✅ full |
| Dashboard / session activity feed | ✅ full (session-only, not persisted) |
| User auth, JWT, database | ❌ not built |
| Encrypted local vault | ❌ not built |
| AI security assistant | ❌ not built |
| PDF report generation | ❌ not built |
| Docker Compose / Dockerfiles | ✅ basic scaffold included |
| CI/CD | ❌ not built |

## Architecture

```
backend/    FastAPI, Python 3.13, zero external services except an
            opt-in call to the public HIBP range API
frontend/   React 18 + TypeScript + Vite + Tailwind + Framer Motion +
            Recharts + Zustand
```

No password is ever logged, persisted to disk, or sent to a database —
by design. The leak checker goes further: the password is hashed with
SHA-1 **in the browser** via the Web Crypto API, and only the first 5
hex characters of that hash are ever transmitted anywhere.

## Running locally

**Backend**
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend** (separate terminal)
```bash
cd frontend
npm install
npm run dev
```
Then open http://localhost:5173 — Vite proxies `/api/*` to the backend
on port 8000 automatically (see `vite.config.ts`).

**Tests**
```bash
cd backend
pip install pytest
pytest -v
```
17 tests cover the analyzer, generator, policy validator, and bulk
audit logic.

**Docker** (basic scaffold — see caveat below)
```bash
docker compose up --build
```

> Caveat: the Docker Compose setup builds a static frontend served by
> `serve`, which has no dev proxy. Set `VITE_API_URL` at build time (see
> `frontend/.env.example`) or put both containers behind a reverse
> proxy (e.g. nginx) that routes `/api` to the backend — this is the
> one place in the repo that's scaffolding rather than a tested path.

## Design

Dark "security console" theme: near-black navy background, cyan/emerald
accent pair, JetBrains Mono for data and headings, Inter for body copy.
The signature interaction is the radar-sweep strength gauge and live
scanline password input, tying the visual language directly to the
"scanning for threats" subject matter rather than a generic dashboard
look.

## Extending this

- **Auth/JWT/DB**: add a `backend/app/auth/` module (passlib + python-jose
  or fastapi-users), a SQLAlchemy `models/` package, and swap the
  session-only Zustand activity store for API-backed history.
- **Encrypted vault**: AES-256-GCM via the `cryptography` package,
  Argon2id-derived key from a master password, stored client-side only
  — never persisted server-side in plaintext or otherwise.
- **AI assistant**: a `/api/ai/explain` endpoint that forwards
  (never the raw password — pattern findings only) to a local or
  hosted LLM.
- **Reports**: `reportlab` or `weasyprint` for PDF, reusing the same
  JSON shape the bulk audit endpoint already returns.
- **CI**: a GitHub Actions workflow running `pytest` (backend) and
  `npm run build` (frontend) on push is a natural first addition.

## Security notes

- Passwords are never logged or written to disk anywhere in this codebase.
- The generator uses Python's `secrets` module exclusively (OS CSPRNG) —
  never `random`.
- HIBP integration follows the k-anonymity model per Troy Hunt's
  published API design: only a 5-character SHA-1 prefix is ever sent
  over the network.
- CORS is locked to the local dev origin; tighten this before any
  real deployment.



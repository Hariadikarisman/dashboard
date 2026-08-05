# Dizimon Direct Dashboard

Next.js implementation of the Dizimon Direct Figma design (core modules).

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scope

### Core
- Dashboard — ribbon balances, quick actions, balances table, disputes
- Balance — list + currency detail, add/collect funds
- Convert — history + convert → confirm → done
- Pay — list + multi-step payment wizard
- Transactions — searchable/filterable ledger
- Profile — profile / account / approval settings

### Extended
- Onboarding — document checklist, KYB company form, directors KYC
- Beneficiaries — CRUD + activate/deactivate
- Transfers — intra-wallet transfer flow
- Developer — API Keys (create/edit/revoke/delete) + Webhooks
- Product rates — assign / unassign products

Mock data lives in `src/lib/mock-data.ts` and is mutated client-side via `src/lib/store.tsx`.

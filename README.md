# MeritGrid

**Evidence-based candidate ranking for hiring teams.**

MeritGrid is a hiring-intelligence prototype for recruiters and HR teams. Instead of
browsing endless profiles in an opaque feed, a recruiter defines the factors that matter
for a role, assigns a weight to each, and gets a **ranked talent pool where every score is
explained and backed by evidence**.

It is deliberately *not* another job board. The core idea is **recruiter-controlled,
explainable ranking** — you decide what "good" means for a role, and the engine shows its
work.

---

## Highlights

- **Recruiter Scoring Engine** — build a custom weighted model per role (e.g. Java 20%,
  DSA 20%, Projects 20%, Spring Boot 15%, CGPA 10%, GitHub 10%, Communication 5%).
- **Explainable ranking** — every candidate shows matched / missing / strong / weak signals
  and a full per-factor breakdown. No black box.
- **Evidence layer** — skills tie to repos, live deployments, transcripts, certificates and
  verified internship letters instead of self-claims.
- **Live shortlist simulation** — the ranking re-computes as you drag weights in the model
  builder, before you publish a role.
- **Candidate comparison** — 2–4 candidates side by side across every dimension.
- **Pipeline analytics** — funnel conversion, fit distribution, skill-gap analysis, source
  quality and aggregate fairness indicators.
- **Fair-hiring controls** — a fairness mode that halves the weight of college brand, marks
  and location so demonstrated ability leads. Sensitive personal attributes are never scored.
- **Candidate pools** — Interview now, Future pipeline, Needs more evidence, and more.
- **Scoring templates** — Backend Intern, Frontend Intern, Data Analyst, AI/ML Intern,
  Full Stack, Product Ops.

---

## Tech stack

- **Next.js 16** (App Router) + **React 19**
- **TypeScript**
- **Tailwind CSS v4** (design tokens defined in `src/app/globals.css`)
- **lucide-react** icons
- A small, hand-built component system (shadcn-style) in `src/components/ui`
- Client state via React Context (`src/lib/store.tsx`), persisted to `localStorage`

No backend or database — all data is realistic mock data and all scoring runs in the
browser, so the prototype is fully interactive with no setup.

---

## Getting started

```bash
# from this directory (meritgrid/)
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

> Note: this app lives in the `meritgrid/` subfolder of the repository. The other files in
> the parent directory belong to an unrelated project and are untouched.

---

## Where to look

| Page | Route | What it does |
| --- | --- | --- |
| Landing | `/` | Value prop, how the engine works, live ranking preview |
| Dashboard | `/dashboard` | Active roles, pipeline, top matches, recent activity |
| Candidate discovery | `/candidates` | Ranked cards + full filter rail + compare tray |
| Candidate profile | `/candidates/[id]` | Resume, evidence, fit analysis, score breakdown |
| Compare | `/compare` | Side-by-side comparison of 2–4 selected candidates |
| Role & scoring builder | `/roles/new`, `/roles/[id]` | Create a role and its weighted model with live preview |
| Analytics | `/analytics` | Funnel, fit distribution, skill gaps, fairness indicators |
| Settings | `/settings` | Company, team, templates, preferences, notifications |

The **active scoring role** is chosen from the switcher in the top bar and drives ranking
everywhere in the app.

---

## Folder structure

```
src/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── layout.tsx               # Root layout (Inter font, base styles)
│   ├── globals.css              # Tailwind v4 + design tokens
│   └── (app)/                   # Authenticated app shell (sidebar + topbar)
│       ├── layout.tsx           # StoreProvider + AppShell
│       ├── dashboard/
│       ├── candidates/[id]/
│       ├── compare/
│       ├── roles/new + [id]/
│       ├── analytics/
│       └── settings/
├── components/
│   ├── ui/                      # Button, Card, Badge, Score, Field, Misc primitives
│   ├── app/                     # Sidebar, Topbar, AppShell, PageHeader
│   ├── candidate/               # CandidateCard, CandidateProfile, ScoreBreakdown
│   ├── role/                    # RoleBuilder (scoring model editor)
│   ├── marketing/               # Landing nav + ranking preview
│   └── Logo.tsx
└── lib/
    ├── types.ts                 # Domain model (Role, Candidate, ScoringFactor, …)
    ├── scoring.ts               # The scoring engine (see notes below)
    ├── candidates.ts            # 16 realistic mock candidates
    ├── roles.ts                 # Sample roles + their models
    ├── templates.ts             # Reusable scoring templates
    ├── store.tsx                # Global client state
    └── utils.ts                 # cn(), formatting helpers
```

---

## How the scoring works

See [`SCORING.md`](./SCORING.md) for the full explanation of the engine, including the
exact formula, how each factor category is resolved from evidence, gating, and fairness
mode.

The short version:

1. A **scoring model** is a list of weighted factors. Each factor has a category
   (skills, education, academics, experience, projects, role fit, soft signals, location,
   compensation, reliability), a weight, an optional minimum threshold, and a
   required/preferred flag.
2. For each candidate and each factor, the engine resolves a **0–100 sub-score from
   evidence** (e.g. a `Java` factor reads the candidate's demonstrated Java level and a
   verification bonus).
3. Final fit = `Σ(sub-score × weight) ÷ total active weight`, clamped to 0–100.
4. If a **required** factor falls below its threshold, the candidate is **gated** (flagged
   and sorted to the bottom) rather than silently hidden.
5. **Fairness mode** halves the effective weight of pedigree-style factors (college tier,
   10th/12th marks, location) so they pull less on the ranking.

Every number in the UI is traceable to this calculation — the candidate profile shows each
factor's sub-score, weight, contribution and a one-line reason.

---

## Notes on the prototype

- All candidate, role and analytics data is mock data crafted for a realistic Indian +
  global early-career hiring context (tier-1 to tier-3 colleges, internships, open-source,
  freelance, research).
- Shortlists and candidate pools persist to `localStorage`, so your actions survive a
  refresh.
- Ranking only ever uses recruiter-selected, role-relevant criteria. The product never uses
  sensitive personal attributes (gender, age, religion, etc.) in scoring or analytics.

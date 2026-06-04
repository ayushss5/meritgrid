# MeritGrid — Scoring logic

This document explains exactly how the **Recruiter Scoring Engine** works. The goal is that
nothing about a candidate's rank is a mystery: every number in the UI can be derived from
the rules below. All of this lives in [`src/lib/scoring.ts`](./src/lib/scoring.ts).

---

## 1. The model

A **scoring model** belongs to a role and is a list of weighted factors:

```ts
interface ScoringFactor {
  name: string;          // "Java", "Project quality", "CGPA"
  category: FactorCategory;  // skills | education | academics | experience |
                             // projects | rolefit | soft | location |
                             // compensation | reliability
  weight: number;        // percentage; the enabled factors should sum to 100
  required: boolean;     // required factors can gate a candidate
  threshold?: number;    // minimum acceptable sub-score (0–100)
  description?: string;  // recruiter-facing note
}

interface ScoringModel {
  factors: ScoringFactor[];
  fairnessMode: boolean;
}
```

The model builder validates that weights total **100%** and offers a one-click
**Normalize to 100%** that scales proportionally and corrects rounding drift on the largest
factor.

---

## 2. Resolving a factor → a 0–100 sub-score

For each `(candidate, factor)` pair, `resolveFactor()` returns
`{ score, reason, evidence? }`. It first looks at the **factor name**, then falls back to
the **category**. This is what makes custom factors "just work": a factor literally named
`Spring Boot` matches the candidate's Spring Boot skill, while a generic factor named
`Skills` measures coverage of the role's required stack.

| Category | How the sub-score is computed |
| --- | --- |
| **skills** | Fuzzy-match the factor name to a candidate skill → use its demonstrated `level` (0–100). **Verified** skills get **+6**, unverified **−8**. A generic "Skills" factor scores coverage of the role's required skills (avg level × fraction covered). |
| **academics** | `CGPA` → `cgpa/10×100`; `10th`/`12th` → that percentage; `trend/consistency` → semester stability. Default is CGPA. |
| **education** | Composite of degree relevance (30%), college tier (35%: tier 1/2/3 → 92/78/64) and branch relevance (35%). |
| **experience** | `internship` → `40 + months×9`; `open source` → `60 + count×15`; `hackathon`, `research` handled similarly; generic → total hands-on months. |
| **projects** | `github` → repos + stars + documentation; `live/deployment/traction` → deployed projects + users reached; generic → average of project **depth** and **relevance**, naming the strongest project. |
| **rolefit** | Reads the candidate's per-track fit vector (`backend`, `frontend`, `fullstack`, `data`, `aiml`, `devops`, `product`). The factor name picks the track; otherwise the role's own track is used. |
| **soft** | Maps the name to a soft signal (communication, leadership, teamwork, initiative, learning, problem-solving); default is their average. |
| **location** | `availability/notice` → immediate vs not; `relocate` → willingness; generic → work-mode + city match against the role. |
| **compensation** | Ratio of expected stipend to the role budget: ≤0.85 → 95, ≤1.0 → 82, ≤1.15 → 55, else 28. |
| **reliability** | `complete`, `verified`, `consistency/claim`, `response`, `interview/attendance`; default is their average. |

Every branch also returns a **human-readable reason** (e.g. *"Covers 3/4 required skills
(Java, DSA, PostgreSQL)"*) and, where relevant, an **evidence pointer** (a repo, a
transcript, an internship letter). These are what populate the breakdown and the "Why this
rank" bullets.

---

## 3. From sub-scores to a final fit score

```
contribution(factor)  = sub_score × effective_weight / 100
final_fit             = Σ contribution / Σ effective_weight × 100   (clamped 0–100)
```

Normalising by the **total effective weight** means the final score stays on a clean 0–100
scale even when weights don't perfectly sum to 100 (e.g. while the recruiter is still
editing) and when fairness mode lowers some weights.

---

## 4. Required factors and gating

If a factor is `required` and the candidate's sub-score is **below its threshold**, the
candidate is **gated**:

- `gated = true` and a reason is recorded (e.g. *"DSA below required threshold (42 < 50)"*).
- Gated candidates are **sorted to the bottom** of the ranking and clearly flagged in the
  card and profile — they are never silently removed, so the recruiter stays in control.

---

## 5. Fairness mode

When `fairnessMode` is on, the **effective weight** of pedigree-style factors is **halved**:

- `education` factors about college / university / tier / brand,
- all `academics` factors (CGPA, 10th/12th, trend),
- `location` factors that aren't about availability.

Demonstrated factors — skills, projects, verified experience, role fit — keep their full
weight. The result: strong builders from tier-2/3 colleges rank competitively. MeritGrid
**never** uses sensitive personal attributes (gender, age, religion, etc.) at any point.

---

## 6. Explanation output

`scoreCandidate()` returns a `CandidateScore` containing everything the UI needs to be
transparent:

- `total` — the final fit score.
- `breakdown` — every factor with its sub-score, weight, contribution, threshold status,
  tone (`strong | neutral | weak | missing`), reason and evidence.
- `strengths` / `gaps` — the highest-contribution strong factors and the
  highest-weight weak/missing factors.
- `summary` — the short "Strong … / Missing … / below preferred …" lines used on cards.
- `gated` / `gatedReasons`.

`rankCandidates()` simply scores the whole pool and sorts by `(not gated, total desc)`.

---

## 7. Worked example

**Role:** Backend Developer Intern · fairness mode on
**Model:** Java 20, DSA 20, Project quality 20, Spring Boot 15, CGPA 10, GitHub 10,
Communication 5.

For **Aarav Mehta** (verified Java 88, DSA 90, Spring Boot 82, strong projects, CGPA 8.7):

| Factor | Sub-score | Weight | Contribution |
| --- | --- | --- | --- |
| Java | 88 + 6 = 94 | 20 | 18.8 |
| DSA | 90 | 20 | 18.0 |
| Project quality | ~87 | 20 | 17.4 |
| Spring Boot | 82 + 6 = 88 | 15 | 13.2 |
| CGPA | 87 | 10 (→ 5 in fairness) | 4.35 |
| GitHub quality | ~85 | 10 | 8.5 |
| Communication | 78 | 5 | 3.9 |

`final = Σ contribution / Σ effective_weight × 100` → an **Excellent fit** in the high-80s,
with strengths surfaced as *Strong java*, *Strong DSA*, and no gates.

Drop Spring Boot's weight to 0 and raise Projects, or turn fairness mode off, and the live
preview re-ranks instantly — which is exactly the **shortlist simulation** the builder
provides.

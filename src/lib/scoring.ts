import {
  Candidate,
  CandidateScore,
  FactorScore,
  Role,
  ScoringFactor,
  ScoringModel,
  SignalTone,
} from "./types";

// ─────────────────────────────────────────────────────────────────────────────
// MeritGrid scoring engine
//
// The engine is intentionally transparent. For every factor a recruiter places
// in a scoring model we resolve a 0–100 sub-score *from candidate evidence*,
// multiply it by the factor weight, and sum. No hidden model, no black box —
// every contribution and the reasoning behind it is returned to the UI.
// ─────────────────────────────────────────────────────────────────────────────

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

const has = (text: string, ...needles: string[]) =>
  needles.some((n) => text.toLowerCase().includes(n));

/** Locate a candidate skill by fuzzy name match. */
function findSkill(c: Candidate, name: string) {
  const q = name.toLowerCase().trim();
  return c.skills.find(
    (s) => s.name.toLowerCase() === q || s.name.toLowerCase().includes(q) || q.includes(s.name.toLowerCase()),
  );
}

interface Resolved {
  score: number;
  reason: string;
  evidence?: string;
}

/**
 * Resolve a single factor against a candidate using the factor's category and
 * name. Returns a sub-score plus human-readable reasoning + evidence pointer.
 */
function resolveFactor(c: Candidate, f: ScoringFactor, role: Role): Resolved {
  const n = f.name;

  switch (f.category) {
    case "skills": {
      // Named skill (e.g. "Java", "Spring Boot", "DSA")
      const skill = findSkill(c, n);
      if (skill) {
        const verifiedBonus = skill.verified ? 6 : -8;
        return {
          score: clamp(skill.level + verifiedBonus),
          reason: skill.verified
            ? `${skill.name} demonstrated at ${skill.level}/100 with verified evidence`
            : `${skill.name} at ${skill.level}/100 — not yet verified`,
          evidence: skill.evidence,
        };
      }
      if (has(n, "dsa", "data structures", "algorithm")) {
        const dsa = findSkill(c, "DSA");
        if (dsa) return { score: dsa.level, reason: `DSA proficiency ${dsa.level}/100`, evidence: dsa.evidence };
      }
      // Generic "Skills" factor → coverage of the role's required stack
      const relevant = role.requiredSkills
        .map((rs) => findSkill(c, rs))
        .filter(Boolean) as { name: string; level: number }[];
      if (relevant.length) {
        const avg = relevant.reduce((s, x) => s + x.level, 0) / relevant.length;
        return {
          score: clamp(avg * (relevant.length / Math.max(role.requiredSkills.length, 1))),
          reason: `Covers ${relevant.length}/${role.requiredSkills.length} required skills (${relevant
            .map((r) => r.name)
            .join(", ")})`,
        };
      }
      return { score: 20, reason: `No evidence found for ${n}` };
    }

    case "academics": {
      if (has(n, "10th", "tenth")) return { score: clamp(c.education.tenth), reason: `Class X: ${c.education.tenth}%` };
      if (has(n, "12th", "twelfth")) return { score: clamp(c.education.twelfth), reason: `Class XII: ${c.education.twelfth}%` };
      if (has(n, "trend", "improvement", "consistency", "semester"))
        return { score: c.education.consistency, reason: `Semester trend stability ${c.education.consistency}/100` };
      // Default → CGPA, scaled to 100
      const cgpaScore = clamp((c.education.cgpa / 10) * 100);
      return {
        score: cgpaScore,
        reason: `CGPA ${c.education.cgpa.toFixed(1)}/10`,
        evidence: "Transcript on file",
      };
    }

    case "education": {
      const degreeScore = has(c.education.degree, "b.tech", "b.e", "bachelor", "m.tech", "master") ? 84 : 70;
      const tierScore = { 1: 92, 2: 78, 3: 64 }[c.education.collegeTier];
      const branchMatch = has(c.education.branch, "computer", "information", "data", "electronics", "software")
        ? 90
        : 72;
      const score = clamp(degreeScore * 0.3 + tierScore * 0.35 + branchMatch * 0.35);
      return {
        score,
        reason: `${c.education.degree} · ${c.education.branch} · ${c.education.college}`,
        evidence: "Degree verified",
      };
    }

    case "experience": {
      if (has(n, "internship", "intern")) {
        const interns = c.experience.filter((e) => e.kind === "Internship");
        const months = interns.reduce((s, e) => s + e.durationMonths, 0);
        return {
          score: clamp(40 + months * 9),
          reason: interns.length
            ? `${interns.length} internship(s), ${months} months total`
            : "No internship experience yet",
          evidence: interns[0]?.org ? `${interns[0].org} letter` : undefined,
        };
      }
      if (has(n, "open source", "open-source", "oss", "contrib")) {
        const oss = c.experience.filter((e) => e.kind === "Open source");
        return {
          score: clamp(oss.length ? 60 + oss.length * 15 : 25),
          reason: oss.length ? `${oss.length} open-source engagement(s)` : "No open-source contributions found",
        };
      }
      if (has(n, "hackathon")) {
        const hk = c.skills.find((s) => s.name.toLowerCase().includes("hackathon"));
        return { score: hk?.level ?? 35, reason: hk ? "Active hackathon participation" : "Limited hackathon record" };
      }
      if (has(n, "research")) {
        const r = c.experience.filter((e) => e.kind === "Research");
        return { score: clamp(r.length ? 70 + r.length * 12 : 20), reason: r.length ? "Published / research work present" : "No research record" };
      }
      // Generic experience → total months across all engagements
      const totalMonths = c.experience.reduce((s, e) => s + e.durationMonths, 0);
      return {
        score: clamp(35 + totalMonths * 5),
        reason: `${c.experience.length} engagement(s), ${totalMonths} months of hands-on work`,
      };
    }

    case "projects": {
      if (has(n, "github", "repo")) {
        const repos = c.projects.filter((p) => p.github);
        const stars = repos.reduce((s, p) => s + p.stars, 0);
        const docs = repos.filter((p) => p.documented).length;
        return {
          score: clamp(repos.length ? 45 + Math.min(stars, 200) / 5 + docs * 6 : 20),
          reason: repos.length
            ? `${repos.length} public repo(s), ${stars}★, ${docs} documented`
            : "No public GitHub activity",
          evidence: c.links.github,
        };
      }
      if (has(n, "deploy", "live", "traction", "users")) {
        const live = c.projects.filter((p) => p.live);
        const traction = c.projects.reduce((s, p) => s + p.traction, 0);
        return {
          score: clamp(live.length ? 50 + live.length * 10 + Math.min(traction, 1000) / 30 : 25),
          reason: live.length
            ? `${live.length} live project(s)${traction ? `, ~${traction} users reached` : ""}`
            : "No deployed projects",
        };
      }
      // Generic project quality → depth + relevance composite
      if (!c.projects.length) return { score: 15, reason: "No projects on file" };
      const depth = c.projects.reduce((s, p) => s + p.depth, 0) / c.projects.length;
      const rel = c.projects.reduce((s, p) => s + p.relevance, 0) / c.projects.length;
      const top = [...c.projects].sort((a, b) => b.depth + b.relevance - (a.depth + a.relevance))[0];
      return {
        score: clamp(depth * 0.5 + rel * 0.5),
        reason: `Avg depth ${Math.round(depth)} / relevance ${Math.round(rel)} — strongest: ${top.name}`,
        evidence: top.liveUrl ?? top.repoUrl,
      };
    }

    case "rolefit": {
      // Map factor name → track, else use the role's own track.
      const map: { keys: string[]; track: keyof Candidate["fit"] }[] = [
        { keys: ["backend"], track: "backend" },
        { keys: ["frontend", "front-end"], track: "frontend" },
        { keys: ["full"], track: "fullstack" },
        { keys: ["data"], track: "data" },
        { keys: ["ai", "ml", "machine"], track: "aiml" },
        { keys: ["devops", "infra"], track: "devops" },
        { keys: ["product", "ops"], track: "product" },
      ];
      const matched = map.find((m) => has(n, ...m.keys))?.track ?? role.track;
      return {
        score: c.fit[matched],
        reason: `${matched} fit ${c.fit[matched]}/100 based on stack, projects and assessments`,
      };
    }

    case "soft": {
      const s = c.soft;
      if (has(n, "communication")) return { score: s.communication, reason: `Communication ${s.communication}/100 (interview + writing sample)` };
      if (has(n, "leadership")) return { score: s.leadership, reason: `Leadership ${s.leadership}/100` };
      if (has(n, "teamwork", "collab")) return { score: s.teamwork, reason: `Teamwork ${s.teamwork}/100` };
      if (has(n, "initiative")) return { score: s.initiative, reason: `Initiative ${s.initiative}/100` };
      if (has(n, "learn")) return { score: s.learning, reason: `Learning speed ${s.learning}/100` };
      if (has(n, "problem")) return { score: s.problemSolving, reason: `Problem-solving ${s.problemSolving}/100` };
      const avg = (s.communication + s.leadership + s.teamwork + s.initiative + s.learning + s.problemSolving) / 6;
      return { score: clamp(avg), reason: `Composite soft-signal score ${Math.round(avg)}/100` };
    }

    case "location": {
      if (has(n, "avail", "join", "notice")) {
        const immediate = /immediate|0|two week|2 week/i.test(c.availability);
        return { score: immediate ? 95 : 70, reason: `Availability: ${c.availability}` };
      }
      if (has(n, "relocat")) return { score: c.willingToRelocate ? 95 : 45, reason: c.willingToRelocate ? "Open to relocation" : "Prefers to stay in current city" };
      // Generic location / work-mode match against the role
      const modeMatch =
        c.workMode === "Flexible" ||
        role.workMode === "Remote" ||
        c.workMode === role.workMode;
      const cityMatch = role.workMode === "Remote" || c.location.split(",")[0].trim() === role.location.split(",")[0].trim();
      const score = clamp((modeMatch ? 60 : 30) + (cityMatch ? 40 : c.willingToRelocate ? 25 : 5));
      return {
        score,
        reason: `${c.location} · prefers ${c.workMode} · role is ${role.workMode} in ${role.location}`,
      };
    }

    case "compensation": {
      if (role.budgetMax <= 0) return { score: 70, reason: "No budget cap set" };
      const ratio = c.expectedStipend / role.budgetMax;
      let score: number;
      let reason: string;
      if (ratio <= 0.85) {
        score = 95;
        reason = `Expects ₹${c.expectedStipend.toLocaleString("en-IN")} — comfortably within ₹${role.budgetMax.toLocaleString("en-IN")} budget`;
      } else if (ratio <= 1.0) {
        score = 82;
        reason = `Expects ₹${c.expectedStipend.toLocaleString("en-IN")} — within budget`;
      } else if (ratio <= 1.15) {
        score = 55;
        reason = `Expects ₹${c.expectedStipend.toLocaleString("en-IN")} — slightly above ₹${role.budgetMax.toLocaleString("en-IN")} budget`;
      } else {
        score = 28;
        reason = `Expects ₹${c.expectedStipend.toLocaleString("en-IN")} — above budget band`;
      }
      return { score, reason };
    }

    case "reliability": {
      const r = c.reliability;
      if (has(n, "complete")) return { score: r.profileCompleteness, reason: `Profile ${r.profileCompleteness}% complete` };
      if (has(n, "verif")) return { score: r.verifiedDocs, reason: `${r.verifiedDocs}% of documents verified` };
      if (has(n, "consist", "claim")) return { score: r.claimConsistency, reason: `Resume / project / skill consistency ${r.claimConsistency}/100` };
      if (has(n, "response")) return { score: r.responseRate, reason: `Responds to ${r.responseRate}% of recruiter messages` };
      if (has(n, "interview", "attend")) return { score: r.interviewAttendance, reason: `${r.interviewAttendance}% interview attendance` };
      const avg = (r.profileCompleteness + r.verifiedDocs + r.claimConsistency + r.responseRate + r.interviewAttendance) / 5;
      return { score: clamp(avg), reason: `Composite reliability ${Math.round(avg)}/100` };
    }
  }
}

/** Factors whose weight is softened when fairness mode is on. */
const FAIRNESS_SOFTENED: { category: ScoringFactor["category"]; test: (f: ScoringFactor) => boolean }[] = [
  { category: "education", test: (f) => has(f.name, "college", "university", "tier", "brand") || f.name === "Education" },
  { category: "academics", test: () => true },
  { category: "location", test: (f) => !has(f.name, "avail", "join") },
];

function isSoftened(f: ScoringFactor) {
  return FAIRNESS_SOFTENED.some((rule) => rule.category === f.category && rule.test(f));
}

function toneFor(score: number, threshold: number | undefined, meets: boolean): SignalTone {
  if (!meets) return "missing";
  if (score >= 78) return "strong";
  if (score < 50) return "weak";
  return "neutral";
}

/** Score one candidate against a role's scoring model. */
export function scoreCandidate(c: Candidate, role: Role): CandidateScore {
  const model = role.model;
  const active = model.factors.filter((f) => f.weight > 0);

  const breakdown: FactorScore[] = active.map((f) => {
    const { score, reason, evidence } = resolveFactor(c, f, role);
    // Fairness mode halves the effective weight of softened factors and
    // redistributes nothing — it simply lowers their pull on the ranking.
    const effectiveWeight = model.fairnessMode && isSoftened(f) ? f.weight * 0.5 : f.weight;
    const meetsThreshold = f.threshold == null || score >= f.threshold;
    const contribution = (score * effectiveWeight) / 100;
    return {
      factor: f,
      score,
      contribution,
      meetsThreshold,
      tone: toneFor(score, f.threshold, meetsThreshold),
      reason,
      evidence,
    };
  });

  const effectiveTotal = active.reduce(
    (s, f) => s + (model.fairnessMode && isSoftened(f) ? f.weight * 0.5 : f.weight),
    0,
  ) || 1;

  const raw = breakdown.reduce((s, b) => s + b.contribution, 0);
  // Normalise to a 0–100 scale relative to the effective weight in play.
  const total = clamp((raw / effectiveTotal) * 100);

  const gatedReasons = breakdown
    .filter((b) => b.factor.required && !b.meetsThreshold)
    .map((b) => `${b.factor.name} below required threshold (${b.score} < ${b.factor.threshold})`);

  const strengths = [...breakdown]
    .filter((b) => b.tone === "strong")
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, 4);

  const gaps = [...breakdown]
    .filter((b) => b.tone === "weak" || b.tone === "missing")
    .sort((a, b) => b.factor.weight - a.factor.weight)
    .slice(0, 4);

  const summary = buildSummary(breakdown, c, role);

  return {
    candidate: c,
    total,
    breakdown: [...breakdown].sort((a, b) => b.contribution - a.contribution),
    gated: gatedReasons.length > 0,
    gatedReasons,
    strengths,
    gaps,
    summary,
  };
}

function buildSummary(breakdown: FactorScore[], c: Candidate, role: Role): string[] {
  const lines: string[] = [];
  const sorted = [...breakdown].sort((a, b) => b.contribution - a.contribution);
  const topStrong = sorted.filter((b) => b.tone === "strong").slice(0, 2);
  topStrong.forEach((b) => lines.push(`Strong ${b.factor.name.toLowerCase()} — ${b.reason}`));

  const weak = sorted.filter((b) => b.tone === "weak" || b.tone === "missing").slice(0, 2);
  weak.forEach((b) =>
    lines.push(
      b.tone === "missing"
        ? `Missing ${b.factor.name} — required threshold not met`
        : `${b.factor.name} below preferred level — ${b.reason}`,
    ),
  );

  if (!lines.length) lines.push(`Balanced profile for ${role.title} with no standout gaps`);
  return lines;
}

/** Score and rank an entire candidate pool against a role. */
export function rankCandidates(candidates: Candidate[], role: Role): CandidateScore[] {
  return candidates
    .map((c) => scoreCandidate(c, role))
    .sort((a, b) => {
      if (a.gated !== b.gated) return a.gated ? 1 : -1; // gated candidates sink
      return b.total - a.total;
    });
}

export function totalWeight(model: ScoringModel): number {
  return model.factors.reduce((s, f) => s + f.weight, 0);
}

export function scoreBand(score: number): { label: string; tone: "strong" | "good" | "fair" | "low" } {
  if (score >= 80) return { label: "Excellent fit", tone: "strong" };
  if (score >= 65) return { label: "Strong fit", tone: "good" };
  if (score >= 50) return { label: "Moderate fit", tone: "fair" };
  return { label: "Limited fit", tone: "low" };
}

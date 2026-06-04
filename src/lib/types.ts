// ── Core domain types for MeritGrid ────────────────────────────────────────

export type FactorCategory =
  | "skills"
  | "education"
  | "academics"
  | "experience"
  | "projects"
  | "rolefit"
  | "soft"
  | "location"
  | "compensation"
  | "reliability";

export const CATEGORY_LABELS: Record<FactorCategory, string> = {
  skills: "Skills",
  education: "Education",
  academics: "Academic performance",
  experience: "Experience",
  projects: "Project quality",
  rolefit: "Role fit",
  soft: "Soft signals",
  location: "Location & availability",
  compensation: "Compensation fit",
  reliability: "Risk & reliability",
};

export type RoleTrack =
  | "backend"
  | "frontend"
  | "fullstack"
  | "data"
  | "aiml"
  | "devops"
  | "product";

export const TRACK_LABELS: Record<RoleTrack, string> = {
  backend: "Backend",
  frontend: "Frontend",
  fullstack: "Full-stack",
  data: "Data science",
  aiml: "AI / ML",
  devops: "DevOps",
  product: "Product / Ops",
};

/** A single weighted criterion inside a recruiter's scoring model. */
export interface ScoringFactor {
  id: string;
  name: string;
  category: FactorCategory;
  /** Percentage weight. The sum of all enabled factors should equal 100. */
  weight: number;
  /** Required factors gate the candidate; preferred factors only add points. */
  required: boolean;
  /** Minimum acceptable sub-score (0–100). Below this, the factor is flagged. */
  threshold?: number;
  /** Recruiter-facing note explaining what the factor measures. */
  description?: string;
}

export interface ScoringModel {
  factors: ScoringFactor[];
  /** When true, low-signal demographic-adjacent factors are de-emphasised. */
  fairnessMode: boolean;
}

export type RoleStatus = "draft" | "active" | "closed";

export interface Role {
  id: string;
  title: string;
  track: RoleTrack;
  type: "Internship" | "Full-time" | "Contract";
  workMode: "Remote" | "Hybrid" | "On-site";
  location: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minCgpa: number;
  experienceLevel: "Student" | "Entry" | "Mid";
  budgetMax: number; // monthly stipend / monthly salary in INR
  status: RoleStatus;
  createdAt: string;
  model: ScoringModel;
  // Pipeline counters (mock)
  pipeline: {
    sourced: number;
    reviewed: number;
    shortlisted: number;
    interviewing: number;
  };
}

// ── Candidate model ─────────────────────────────────────────────────────────

export interface CandidateSkill {
  name: string;
  /** Demonstrated proficiency 0–100, derived from evidence not self-claim. */
  level: number;
  verified: boolean;
  evidence?: string;
}

export interface CandidateProject {
  name: string;
  summary: string;
  tech: string[];
  live: boolean;
  liveUrl?: string;
  github: boolean;
  repoUrl?: string;
  stars: number;
  /** Monthly active users / measurable traction, 0 if none. */
  traction: number;
  /** Technical depth 0–100 (architecture, testing, complexity). */
  depth: number;
  /** Real-world / business relevance 0–100. */
  relevance: number;
  documented: boolean;
}

export interface CandidateExperience {
  kind: "Internship" | "Freelance" | "Open source" | "Research" | "Full-time";
  org: string;
  role: string;
  durationMonths: number;
  period: string;
  highlights: string[];
}

export interface EvidenceItem {
  type:
    | "Project link"
    | "GitHub"
    | "Certificate"
    | "Transcript"
    | "Internship letter"
    | "Assessment"
    | "Portfolio";
  label: string;
  verified: boolean;
}

export interface SoftSignals {
  communication: number;
  leadership: number;
  teamwork: number;
  initiative: number;
  learning: number;
  problemSolving: number;
}

export interface Candidate {
  id: string;
  name: string;
  headline: string;
  location: string;
  workMode: "Remote" | "Hybrid" | "On-site" | "Flexible";
  availability: string;
  willingToRelocate: boolean;
  expectedStipend: number; // monthly INR

  education: {
    degree: string;
    branch: string;
    college: string;
    /** 1 = top-tier, 2 = strong, 3 = emerging. Used only when enabled. */
    collegeTier: 1 | 2 | 3;
    gradYear: number;
    cgpa: number; // out of 10
    tenth: number; // percentage
    twelfth: number; // percentage
    consistency: number; // 0–100, semester trend stability
  };

  skills: CandidateSkill[];
  projects: CandidateProject[];
  experience: CandidateExperience[];
  soft: SoftSignals;

  /** Per-track demonstrated fit, 0–100. */
  fit: Record<RoleTrack, number>;

  reliability: {
    profileCompleteness: number;
    verifiedDocs: number;
    responseRate: number;
    interviewAttendance: number;
    /** Consistency between resume, projects and claimed skills, 0–100. */
    claimConsistency: number;
  };

  evidence: EvidenceItem[];
  links: { github?: string; portfolio?: string; linkedin?: string };
  /** Last meaningful profile update — powers the "What changed?" view. */
  lastUpdated: string;
  recentChange?: string;
}

// ── Scoring output ──────────────────────────────────────────────────────────

export type SignalTone = "strong" | "neutral" | "weak" | "missing";

export interface FactorScore {
  factor: ScoringFactor;
  /** Sub-score for this factor, 0–100. */
  score: number;
  /** Weighted contribution to the final score (score * weight / 100). */
  contribution: number;
  meetsThreshold: boolean;
  tone: SignalTone;
  reason: string;
  evidence?: string;
}

export interface CandidateScore {
  candidate: Candidate;
  /** Final weighted score, 0–100. */
  total: number;
  breakdown: FactorScore[];
  /** Required factor not met → candidate is gated. */
  gated: boolean;
  gatedReasons: string[];
  strengths: FactorScore[];
  gaps: FactorScore[];
  summary: string[];
}

// ── Templates & pools ───────────────────────────────────────────────────────

export interface ScoringTemplate {
  id: string;
  name: string;
  track: RoleTrack;
  description: string;
  factors: Omit<ScoringFactor, "id">[];
}

export type PoolKey =
  | "interview"
  | "future"
  | "evidence"
  | "project"
  | "academics"
  | "budget";

export const POOLS: { key: PoolKey; label: string; hint: string }[] = [
  { key: "interview", label: "Interview now", hint: "Ready for a first round" },
  { key: "future", label: "Future pipeline", hint: "Strong, not for this role" },
  { key: "evidence", label: "Needs more evidence", hint: "Claims need backing" },
  { key: "project", label: "Strong project profile", hint: "Builders" },
  { key: "academics", label: "Strong academics", hint: "Consistent performers" },
  { key: "budget", label: "Budget fit", hint: "Within compensation band" },
];

import { Role } from "./types";
import { instantiateFactors, SCORING_TEMPLATES } from "./templates";

const tpl = (id: string) =>
  instantiateFactors(SCORING_TEMPLATES.find((t) => t.id === id)!.factors);

export const ROLES: Role[] = [
  {
    id: "role-backend-intern",
    title: "Backend Developer Intern",
    track: "backend",
    type: "Internship",
    workMode: "Hybrid",
    location: "Bengaluru, IN",
    requiredSkills: ["Java", "DSA", "Spring Boot", "PostgreSQL"],
    preferredSkills: ["Docker", "System Design"],
    minCgpa: 6.0,
    experienceLevel: "Student",
    budgetMax: 35000,
    status: "active",
    createdAt: "2026-05-12",
    model: { factors: tpl("tpl-backend-intern"), fairnessMode: true },
    pipeline: { sourced: 1840, reviewed: 312, shortlisted: 18, interviewing: 6 },
  },
  {
    id: "role-frontend-intern",
    title: "Frontend Engineer Intern",
    track: "frontend",
    type: "Internship",
    workMode: "Remote",
    location: "Remote, IN",
    requiredSkills: ["React", "JavaScript", "TypeScript"],
    preferredSkills: ["CSS / Tailwind", "Accessibility"],
    minCgpa: 6.0,
    experienceLevel: "Student",
    budgetMax: 30000,
    status: "active",
    createdAt: "2026-05-18",
    model: { factors: tpl("tpl-frontend-intern"), fairnessMode: false },
    pipeline: { sourced: 1420, reviewed: 240, shortlisted: 14, interviewing: 4 },
  },
  {
    id: "role-data-analyst",
    title: "Data Analyst (Entry)",
    track: "data",
    type: "Full-time",
    workMode: "Hybrid",
    location: "Gurugram, IN",
    requiredSkills: ["SQL", "Python", "Statistics"],
    preferredSkills: ["Power BI", "Tableau"],
    minCgpa: 6.5,
    experienceLevel: "Entry",
    budgetMax: 32000,
    status: "active",
    createdAt: "2026-04-28",
    model: { factors: tpl("tpl-data-analyst"), fairnessMode: true },
    pipeline: { sourced: 980, reviewed: 190, shortlisted: 11, interviewing: 3 },
  },
  {
    id: "role-aiml-intern",
    title: "AI/ML Research Intern",
    track: "aiml",
    type: "Internship",
    workMode: "On-site",
    location: "Hyderabad, IN",
    requiredSkills: ["Python", "Machine Learning", "PyTorch"],
    preferredSkills: ["Computer Vision", "Research work"],
    minCgpa: 7.0,
    experienceLevel: "Student",
    budgetMax: 45000,
    status: "draft",
    createdAt: "2026-06-01",
    model: { factors: tpl("tpl-aiml-intern"), fairnessMode: false },
    pipeline: { sourced: 0, reviewed: 0, shortlisted: 0, interviewing: 0 },
  },
  {
    id: "role-fullstack",
    title: "Full Stack Developer",
    track: "fullstack",
    type: "Full-time",
    workMode: "Remote",
    location: "Remote",
    requiredSkills: ["React", "Node.js", "TypeScript", "PostgreSQL"],
    preferredSkills: ["Next.js", "AWS"],
    minCgpa: 6.0,
    experienceLevel: "Entry",
    budgetMax: 40000,
    status: "active",
    createdAt: "2026-05-05",
    model: { factors: tpl("tpl-fullstack"), fairnessMode: true },
    pipeline: { sourced: 1610, reviewed: 280, shortlisted: 16, interviewing: 5 },
  },
];

export function getRole(id: string) {
  return ROLES.find((r) => r.id === id);
}

export const DEFAULT_ROLE_ID = "role-backend-intern";

import { ScoringFactor, ScoringTemplate } from "./types";

let _id = 0;
export const newFactorId = () => `f_${Date.now().toString(36)}_${(_id++).toString(36)}`;

/** Turn a template's factor blueprint into live factors with ids. */
export function instantiateFactors(
  factors: Omit<ScoringFactor, "id">[],
): ScoringFactor[] {
  return factors.map((f) => ({ ...f, id: newFactorId() }));
}

export const SCORING_TEMPLATES: ScoringTemplate[] = [
  {
    id: "tpl-backend-intern",
    name: "Backend Intern",
    track: "backend",
    description: "Weighs core language depth, DSA and shipped backend projects over pedigree.",
    factors: [
      { name: "Java", category: "skills", weight: 20, required: true, threshold: 55, description: "Demonstrated Java proficiency from projects and assessments." },
      { name: "DSA", category: "skills", weight: 20, required: true, threshold: 50, description: "Data structures & algorithms problem-solving." },
      { name: "Spring Boot", category: "skills", weight: 15, required: false, threshold: 40, description: "Framework familiarity — preferred, not mandatory." },
      { name: "Project quality", category: "projects", weight: 20, required: false, description: "Depth and real-world relevance of backend projects." },
      { name: "CGPA", category: "academics", weight: 10, required: false, threshold: 60, description: "Academic baseline." },
      { name: "GitHub quality", category: "projects", weight: 10, required: false, description: "Public repositories, documentation, activity." },
      { name: "Communication", category: "soft", weight: 5, required: false, description: "Clarity in interviews and written updates." },
    ],
  },
  {
    id: "tpl-frontend-intern",
    name: "Frontend Intern",
    track: "frontend",
    description: "Prioritises UI craft, React depth and live, polished products.",
    factors: [
      { name: "React", category: "skills", weight: 22, required: true, threshold: 55 },
      { name: "JavaScript", category: "skills", weight: 18, required: true, threshold: 50 },
      { name: "Frontend fit", category: "rolefit", weight: 15, required: false },
      { name: "Live deployment", category: "projects", weight: 18, required: false, description: "Shipped, accessible front-ends." },
      { name: "Project quality", category: "projects", weight: 12, required: false },
      { name: "Communication", category: "soft", weight: 8, required: false },
      { name: "CGPA", category: "academics", weight: 7, required: false, threshold: 55 },
    ],
  },
  {
    id: "tpl-data-analyst",
    name: "Data Analyst",
    track: "data",
    description: "SQL and analytical rigour first, with a clear academic baseline.",
    factors: [
      { name: "SQL", category: "skills", weight: 22, required: true, threshold: 55 },
      { name: "Python", category: "skills", weight: 18, required: true, threshold: 50 },
      { name: "Data science fit", category: "rolefit", weight: 15, required: false },
      { name: "Project quality", category: "projects", weight: 15, required: false },
      { name: "CGPA", category: "academics", weight: 12, required: false, threshold: 60 },
      { name: "Problem-solving", category: "soft", weight: 10, required: false },
      { name: "Communication", category: "soft", weight: 8, required: false },
    ],
  },
  {
    id: "tpl-aiml-intern",
    name: "AI / ML Intern",
    track: "aiml",
    description: "Applied ML depth and research/projects over generic credentials.",
    factors: [
      { name: "Python", category: "skills", weight: 18, required: true, threshold: 55 },
      { name: "Machine Learning", category: "skills", weight: 22, required: true, threshold: 55 },
      { name: "AI/ML fit", category: "rolefit", weight: 15, required: false },
      { name: "Project quality", category: "projects", weight: 18, required: false },
      { name: "Research work", category: "experience", weight: 10, required: false },
      { name: "DSA", category: "skills", weight: 9, required: false, threshold: 40 },
      { name: "CGPA", category: "academics", weight: 8, required: false, threshold: 60 },
    ],
  },
  {
    id: "tpl-fullstack",
    name: "Full Stack Developer",
    track: "fullstack",
    description: "Balanced front and back-end skill with shipped, end-to-end products.",
    factors: [
      { name: "Full-stack fit", category: "rolefit", weight: 18, required: false },
      { name: "React", category: "skills", weight: 16, required: true, threshold: 50 },
      { name: "Node.js", category: "skills", weight: 16, required: true, threshold: 50 },
      { name: "Project quality", category: "projects", weight: 18, required: false },
      { name: "Live deployment", category: "projects", weight: 12, required: false },
      { name: "Experience", category: "experience", weight: 12, required: false },
      { name: "Communication", category: "soft", weight: 8, required: false },
    ],
  },
  {
    id: "tpl-product-ops",
    name: "Product Operations Associate",
    track: "product",
    description: "Communication, ownership and analytical thinking over deep coding.",
    factors: [
      { name: "Product/operations fit", category: "rolefit", weight: 20, required: false },
      { name: "Communication", category: "soft", weight: 18, required: true, threshold: 60 },
      { name: "Initiative", category: "soft", weight: 14, required: false },
      { name: "SQL", category: "skills", weight: 12, required: false, threshold: 35 },
      { name: "Project quality", category: "projects", weight: 14, required: false },
      { name: "Experience", category: "experience", weight: 12, required: false },
      { name: "CGPA", category: "academics", weight: 10, required: false, threshold: 60 },
    ],
  },
];

export function getTemplate(id: string) {
  return SCORING_TEMPLATES.find((t) => t.id === id);
}

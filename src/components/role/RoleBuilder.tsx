"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Wand2,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Scale,
  Save,
  Sparkles,
  GripVertical,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  FactorCategory,
  Role,
  RoleTrack,
  ScoringFactor,
  TRACK_LABELS,
} from "@/lib/types";
import { SCORING_TEMPLATES, instantiateFactors, newFactorId } from "@/lib/templates";
import { CANDIDATES } from "@/lib/candidates";
import { rankCandidates, totalWeight } from "@/lib/scoring";
import { useStore } from "@/lib/store";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Label, Input, Select, Slider, Toggle } from "@/components/ui/Field";
import { ScoreRing } from "@/components/ui/Score";
import { Avatar } from "@/components/ui/Misc";
import { cn, inr } from "@/lib/utils";

const CATEGORIES = Object.keys(CATEGORY_LABELS) as FactorCategory[];

function blankRole(): Role {
  return {
    id: `role-${Date.now().toString(36)}`,
    title: "",
    track: "backend",
    type: "Internship",
    workMode: "Hybrid",
    location: "Bengaluru, IN",
    requiredSkills: [],
    preferredSkills: [],
    minCgpa: 6,
    experienceLevel: "Student",
    budgetMax: 35000,
    status: "draft",
    createdAt: new Date().toISOString().slice(0, 10),
    model: { factors: instantiateFactors(SCORING_TEMPLATES[0].factors), fairnessMode: true },
    pipeline: { sourced: 0, reviewed: 0, shortlisted: 0, interviewing: 0 },
  };
}

export function RoleBuilder({ initialRoleId }: { initialRoleId?: string }) {
  const router = useRouter();
  const { roles, upsertRole, setActiveRoleId } = useStore();
  const existing = initialRoleId ? roles.find((r) => r.id === initialRoleId) : undefined;

  const [role, setRole] = useState<Role>(() =>
    existing ? structuredClone(existing) : blankRole(),
  );
  const [skillsInput, setSkillsInput] = useState(role.requiredSkills.join(", "));
  const [prefInput, setPrefInput] = useState(role.preferredSkills.join(", "));
  const [saved, setSaved] = useState(false);

  const factors = role.model.factors;
  const total = totalWeight(role.model);
  const balanced = total === 100;

  const patch = (p: Partial<Role>) => setRole((r) => ({ ...r, ...p }));
  const patchFactor = (id: string, p: Partial<ScoringFactor>) =>
    setRole((r) => ({
      ...r,
      model: { ...r.model, factors: r.model.factors.map((f) => (f.id === id ? { ...f, ...p } : f)) },
    }));
  const removeFactor = (id: string) =>
    setRole((r) => ({ ...r, model: { ...r.model, factors: r.model.factors.filter((f) => f.id !== id) } }));
  const addFactor = () =>
    setRole((r) => ({
      ...r,
      model: {
        ...r.model,
        factors: [...r.model.factors, { id: newFactorId(), name: "New factor", category: "skills", weight: 0, required: false }],
      },
    }));

  const loadTemplate = (templateId: string) => {
    const t = SCORING_TEMPLATES.find((x) => x.id === templateId);
    if (!t) return;
    setRole((r) => ({
      ...r,
      track: t.track,
      title: r.title || t.name,
      model: { ...r.model, factors: instantiateFactors(t.factors) },
    }));
  };

  const normalize = () => {
    if (total === 0) return;
    setRole((r) => {
      const f = r.model.factors;
      // proportionally scale to 100 and round, fixing drift on the largest factor
      const scaled = f.map((x) => ({ ...x, weight: Math.round((x.weight / total) * 100) }));
      const drift = 100 - scaled.reduce((s, x) => s + x.weight, 0);
      if (drift !== 0 && scaled.length) {
        const idx = scaled.reduce((mi, x, i, arr) => (x.weight > arr[mi].weight ? i : mi), 0);
        scaled[idx].weight += drift;
      }
      return { ...r, model: { ...r.model, factors: scaled } };
    });
  };

  // Draft role used for the live preview (sync transient skill inputs)
  const draftRole: Role = useMemo(
    () => ({
      ...role,
      requiredSkills: skillsInput.split(",").map((s) => s.trim()).filter(Boolean),
      preferredSkills: prefInput.split(",").map((s) => s.trim()).filter(Boolean),
    }),
    [role, skillsInput, prefInput],
  );

  const preview = useMemo(() => rankCandidates(CANDIDATES, draftRole).slice(0, 5), [draftRole]);

  const handleSave = () => {
    const finalRole: Role = {
      ...draftRole,
      title: draftRole.title || "Untitled role",
      status: existing ? existing.status : "active",
    };
    upsertRole(finalRole);
    setActiveRoleId(finalRole.id);
    setSaved(true);
    setTimeout(() => router.push("/candidates"), 700);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      {/* LEFT: configuration */}
      <div className="space-y-6">
        {/* Role details */}
        <Card>
          <CardHeader title="Role details" subtitle="What you're hiring for" />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label className="mb-1.5">Role title</Label>
              <Input value={role.title} onChange={(e) => patch({ title: e.target.value })} placeholder="e.g. Backend Developer Intern" />
            </div>
            <div>
              <Label className="mb-1.5">Track</Label>
              <Select value={role.track} onChange={(e) => patch({ track: e.target.value as RoleTrack })}>
                {(Object.keys(TRACK_LABELS) as RoleTrack[]).map((t) => (
                  <option key={t} value={t}>{TRACK_LABELS[t]}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label className="mb-1.5">Type</Label>
              <Select value={role.type} onChange={(e) => patch({ type: e.target.value as Role["type"] })}>
                {["Internship", "Full-time", "Contract"].map((t) => <option key={t}>{t}</option>)}
              </Select>
            </div>
            <div>
              <Label className="mb-1.5">Work mode</Label>
              <Select value={role.workMode} onChange={(e) => patch({ workMode: e.target.value as Role["workMode"] })}>
                {["Remote", "Hybrid", "On-site"].map((t) => <option key={t}>{t}</option>)}
              </Select>
            </div>
            <div>
              <Label className="mb-1.5">Location</Label>
              <Input value={role.location} onChange={(e) => patch({ location: e.target.value })} placeholder="City, Country" />
            </div>
            <div className="sm:col-span-2">
              <Label className="mb-1.5" hint="comma-separated">Required skills</Label>
              <Input value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} placeholder="Java, DSA, Spring Boot, PostgreSQL" />
            </div>
            <div className="sm:col-span-2">
              <Label className="mb-1.5" hint="comma-separated">Preferred skills</Label>
              <Input value={prefInput} onChange={(e) => setPrefInput(e.target.value)} placeholder="Docker, System Design" />
            </div>
            <div>
              <Label className="mb-1.5">Minimum CGPA <span className="font-normal text-muted">· {role.minCgpa.toFixed(1)}</span></Label>
              <Slider value={role.minCgpa} onChange={(v) => patch({ minCgpa: v })} min={0} max={10} step={0.1} />
            </div>
            <div>
              <Label className="mb-1.5">Budget (max stipend / mo) <span className="font-normal text-muted">· {inr(role.budgetMax)}</span></Label>
              <Slider value={role.budgetMax} onChange={(v) => patch({ budgetMax: v })} min={15000} max={60000} step={1000} />
            </div>
            <div>
              <Label className="mb-1.5">Experience level</Label>
              <Select value={role.experienceLevel} onChange={(e) => patch({ experienceLevel: e.target.value as Role["experienceLevel"] })}>
                {["Student", "Entry", "Mid"].map((t) => <option key={t}>{t}</option>)}
              </Select>
            </div>
          </div>
        </Card>

        {/* Templates */}
        <Card>
          <CardHeader title="Start from a template" subtitle="Pre-built scoring models you can tune" />
          <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {SCORING_TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => loadTemplate(t.id)}
                className="rounded-lg border border-line bg-surface p-3 text-left transition-colors hover:border-accent hover:bg-accent-soft/40"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-ink">{t.name}</p>
                  <Wand2 className="h-4 w-4 text-muted" />
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted">{t.description}</p>
              </button>
            ))}
          </div>
        </Card>

        {/* Scoring model builder */}
        <Card>
          <CardHeader
            title="Scoring model"
            subtitle="Assign weights to the factors that matter for this role"
            action={
              <div className="flex items-center gap-3">
                <Badge tone={balanced ? "success" : "warning"}>
                  {balanced ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                  Total {total}%
                </Badge>
                {!balanced && (
                  <button onClick={normalize} className="text-xs font-medium text-accent hover:underline">
                    Normalize to 100%
                  </button>
                )}
              </div>
            }
          />

          {/* Weight progress */}
          <div className="px-5 pt-4">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-line">
              {factors.map((f, i) => (
                <div
                  key={f.id}
                  className={cn("h-full", i % 2 === 0 ? "bg-accent" : "bg-accent/60")}
                  style={{ width: `${f.weight}%` }}
                  title={`${f.name}: ${f.weight}%`}
                />
              ))}
            </div>
            {!balanced && (
              <p className="mt-2 text-xs text-warning">
                Weights must total 100% before the model is balanced. Currently {total}%.
              </p>
            )}
          </div>

          {/* Factor rows */}
          <div className="divide-y divide-line">
            {factors.map((f) => (
              <div key={f.id} className="p-4">
                <div className="flex items-start gap-3">
                  <GripVertical className="mt-2.5 h-4 w-4 shrink-0 text-line-strong" />
                  <div className="grid flex-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-4">
                      <Label className="mb-1 text-xs">Factor</Label>
                      <Input value={f.name} onChange={(e) => patchFactor(f.id, { name: e.target.value })} className="h-9" />
                    </div>
                    <div className="sm:col-span-3">
                      <Label className="mb-1 text-xs">Category</Label>
                      <Select className="h-9" value={f.category} onChange={(e) => patchFactor(f.id, { category: e.target.value as FactorCategory })}>
                        {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
                      </Select>
                    </div>
                    <div className="sm:col-span-3">
                      <Label className="mb-1 text-xs">Weight · {f.weight}%</Label>
                      <div className="flex h-9 items-center gap-2">
                        <Slider value={f.weight} onChange={(v) => patchFactor(f.id, { weight: v })} min={0} max={50} />
                        <Input
                          type="number"
                          value={f.weight}
                          onChange={(e) => patchFactor(f.id, { weight: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                          className="h-9 w-14 px-2 text-center"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="mb-1 text-xs">Min threshold</Label>
                      <Input
                        type="number"
                        value={f.threshold ?? ""}
                        placeholder="—"
                        onChange={(e) => patchFactor(f.id, { threshold: e.target.value === "" ? undefined : Number(e.target.value) })}
                        className="h-9 px-2 text-center"
                      />
                    </div>
                    <div className="sm:col-span-12">
                      <Input
                        value={f.description ?? ""}
                        onChange={(e) => patchFactor(f.id, { description: e.target.value })}
                        placeholder="Explanation — what this factor measures (optional)"
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button onClick={() => removeFactor(f.id)} className="rounded-lg p-1.5 text-muted hover:bg-danger-soft hover:text-danger" aria-label="Remove factor">
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <Toggle checked={f.required} onChange={(v) => patchFactor(f.id, { required: v })} />
                    <span className="text-[10px] text-muted">{f.required ? "Required" : "Preferred"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-line p-4">
            <Button variant="outline" size="sm" onClick={addFactor}>
              <Plus className="h-4 w-4" /> Add factor
            </Button>
            <span className="text-xs text-muted">{factors.length} factors</span>
          </div>
        </Card>

        {/* Fairness controls */}
        <Card>
          <CardHeader title="Fair hiring controls" subtitle="Reduce the pull of pedigree and focus on demonstrated ability" />
          <div className="flex items-start gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success-soft text-success">
              <Scale className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-ink">Fairness mode</p>
                <Toggle checked={role.model.fairnessMode} onChange={(v) => setRole((r) => ({ ...r, model: { ...r.model, fairnessMode: v } }))} />
              </div>
              <p className="mt-1 text-sm text-muted">
                When on, college brand, 10th/12th marks and location preference contribute at half
                weight, so verified skills and shipped projects lead the ranking. Sensitive personal
                attributes are never scored.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* RIGHT: live preview */}
      <div className="space-y-6">
        <Card className="sticky top-20">
          <CardHeader
            title="Shortlist simulation"
            subtitle="Live ranking on your current model"
            action={<Sparkles className="h-4 w-4 text-accent" />}
          />
          <div className="divide-y divide-line">
            {preview.map((r, i) => (
              <div key={r.candidate.id} className="flex items-center gap-3 px-4 py-3">
                <span className="w-4 text-xs font-semibold text-muted">{i + 1}</span>
                <Avatar name={r.candidate.name} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{r.candidate.name}</p>
                  <p className="truncate text-xs text-muted">{r.summary[0]}</p>
                </div>
                <ScoreRing score={r.total} size={38} stroke={4} />
              </div>
            ))}
          </div>
          <div className="border-t border-line bg-subtle px-4 py-3 text-xs text-muted">
            Preview re-ranks {CANDIDATES.length} candidates as you edit. Save to apply this model across the workspace.
          </div>
        </Card>

        <div className="sticky top-[420px] space-y-3">
          <Button className="w-full" onClick={handleSave} disabled={saved}>
            {saved ? <><CheckCircle2 className="h-4 w-4" /> Saved — opening pool…</> : <><Save className="h-4 w-4" /> {existing ? "Save model" : "Create role & rank"}</>}
          </Button>
          {!balanced && (
            <p className="text-center text-xs text-warning">Tip: balance weights to 100% for a clean, comparable score.</p>
          )}
          <div className="rounded-lg bg-subtle p-3 text-xs text-muted">
            <ShieldCheck className="mb-1 h-4 w-4 text-success" />
            Ranking uses only these recruiter-selected factors. Every candidate score opens a full,
            auditable breakdown.
          </div>
        </div>
      </div>
    </div>
  );
}

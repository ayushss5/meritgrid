"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Users2,
  LayoutTemplate,
  SlidersHorizontal,
  Bell,
  ShieldCheck,
  Plus,
  Wand2,
} from "lucide-react";
import { SCORING_TEMPLATES } from "@/lib/templates";
import { TRACK_LABELS } from "@/lib/types";
import { PageHeader, PageBody } from "@/components/app/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Misc";
import { Label, Input, Select, Textarea, Toggle } from "@/components/ui/Field";

const SECTIONS = [
  { key: "company", label: "Company profile", icon: Building2 },
  { key: "team", label: "Team members", icon: Users2 },
  { key: "templates", label: "Scoring templates", icon: LayoutTemplate },
  { key: "preferences", label: "Hiring preferences", icon: SlidersHorizontal },
  { key: "notifications", label: "Notifications", icon: Bell },
] as const;

const TEAM = [
  { name: "Riya Kapoor", email: "riya@northwind.co", role: "Owner" },
  { name: "Arman Sethi", email: "arman@northwind.co", role: "Recruiter" },
  { name: "Lena Fischer", email: "lena@northwind.co", role: "Hiring manager" },
  { name: "Dev Malhotra", email: "dev@northwind.co", role: "Interviewer" },
];

export default function SettingsPage() {
  const [section, setSection] = useState<(typeof SECTIONS)[number]["key"]>("company");
  const [prefs, setPrefs] = useState({ fairness: true, minCgpa: "6.0", currency: "INR (₹)", autoReScore: true });
  const [notif, setNotif] = useState({ newMatch: true, profileChange: true, weekly: false, interviewReminder: true });

  return (
    <>
      <PageHeader title="Settings" description="Manage your workspace, team, scoring templates and preferences." />
      <PageBody>
        <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
          {/* Section nav */}
          <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {SECTIONS.map((s) => (
              <button
                key={s.key}
                onClick={() => setSection(s.key)}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors lg:w-full ${
                  section === s.key ? "bg-accent-soft text-accent-hover" : "text-ink-soft hover:bg-subtle"
                }`}
              >
                <s.icon className="h-[18px] w-[18px]" />
                {s.label}
              </button>
            ))}
          </nav>

          <div className="space-y-6">
            {section === "company" && (
              <Card>
                <CardHeader title="Company profile" subtitle="How your organisation appears to candidates and your team" />
                <div className="grid gap-4 p-5 sm:grid-cols-2">
                  <div className="sm:col-span-2 flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-ink text-lg font-semibold text-white">N</div>
                    <Button variant="outline" size="sm">Change logo</Button>
                  </div>
                  <div>
                    <Label className="mb-1.5">Company name</Label>
                    <Input defaultValue="Northwind Technologies" />
                  </div>
                  <div>
                    <Label className="mb-1.5">Website</Label>
                    <Input defaultValue="northwind.co" />
                  </div>
                  <div>
                    <Label className="mb-1.5">Industry</Label>
                    <Select defaultValue="Software">
                      {["Software", "Fintech", "E-commerce", "Healthcare", "Consulting"].map((i) => <option key={i}>{i}</option>)}
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1.5">Team size</Label>
                    <Select defaultValue="51–200">
                      {["1–10", "11–50", "51–200", "201–500", "500+"].map((i) => <option key={i}>{i}</option>)}
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="mb-1.5">About</Label>
                    <Textarea defaultValue="We build developer tooling for high-growth teams. We hire for demonstrated ability and ship-fast instincts over pedigree." />
                  </div>
                  <div className="sm:col-span-2">
                    <Button>Save changes</Button>
                  </div>
                </div>
              </Card>
            )}

            {section === "team" && (
              <Card>
                <CardHeader
                  title="Team members"
                  subtitle="People who can view and act on candidates"
                  action={<Button size="sm"><Plus className="h-4 w-4" /> Invite</Button>}
                />
                <div className="divide-y divide-line">
                  {TEAM.map((m) => (
                    <div key={m.email} className="flex items-center gap-3 px-5 py-3.5">
                      <Avatar name={m.name} size={38} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{m.name}</p>
                        <p className="truncate text-xs text-muted">{m.email}</p>
                      </div>
                      <Badge tone={m.role === "Owner" ? "accent" : "neutral"}>{m.role}</Badge>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {section === "templates" && (
              <Card>
                <CardHeader
                  title="Scoring templates"
                  subtitle="Reusable models your team can apply to new roles"
                  action={<Link href="/roles/new"><Button size="sm"><Plus className="h-4 w-4" /> New template</Button></Link>}
                />
                <div className="grid gap-3 p-5 sm:grid-cols-2">
                  {SCORING_TEMPLATES.map((t) => (
                    <div key={t.id} className="rounded-lg border border-line p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-ink">{t.name}</p>
                        <Badge tone="neutral">{TRACK_LABELS[t.track]}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted">{t.description}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xs text-muted">{t.factors.length} factors</span>
                        <Link href="/roles/new" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
                          <Wand2 className="h-3.5 w-3.5" /> Use template
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {section === "preferences" && (
              <Card>
                <CardHeader title="Hiring preferences" subtitle="Defaults applied to new roles" />
                <div className="space-y-5 p-5">
                  <div className="flex items-start justify-between gap-4 rounded-lg border border-line p-4">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="mt-0.5 h-5 w-5 text-success" />
                      <div>
                        <p className="text-sm font-medium text-ink">Fairness mode by default</p>
                        <p className="text-xs text-muted">De-emphasise college brand, marks and location on new roles.</p>
                      </div>
                    </div>
                    <Toggle checked={prefs.fairness} onChange={(v) => setPrefs((p) => ({ ...p, fairness: v }))} />
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
                    <div>
                      <p className="text-sm font-medium text-ink">Auto re-score on profile updates</p>
                      <p className="text-xs text-muted">Re-rank the pool when a candidate adds new evidence.</p>
                    </div>
                    <Toggle checked={prefs.autoReScore} onChange={(v) => setPrefs((p) => ({ ...p, autoReScore: v }))} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label className="mb-1.5">Default minimum CGPA</Label>
                      <Input value={prefs.minCgpa} onChange={(e) => setPrefs((p) => ({ ...p, minCgpa: e.target.value }))} />
                    </div>
                    <div>
                      <Label className="mb-1.5">Currency</Label>
                      <Select value={prefs.currency} onChange={(e) => setPrefs((p) => ({ ...p, currency: e.target.value }))}>
                        {["INR (₹)", "USD ($)", "SGD (S$)"].map((c) => <option key={c}>{c}</option>)}
                      </Select>
                    </div>
                  </div>
                  <Button>Save preferences</Button>
                </div>
              </Card>
            )}

            {section === "notifications" && (
              <Card>
                <CardHeader title="Notifications" subtitle="Choose what your team is alerted about" />
                <div className="divide-y divide-line">
                  {[
                    ["newMatch", "New strong-fit candidate", "When a candidate scores ≥ 80 on an active role"],
                    ["profileChange", "Candidate profile updates", "When a shortlisted candidate adds new evidence"],
                    ["interviewReminder", "Interview reminders", "Before scheduled interviews"],
                    ["weekly", "Weekly pipeline digest", "A Monday summary of every active role"],
                  ].map(([key, title, desc]) => (
                    <div key={key} className="flex items-center justify-between gap-4 px-5 py-4">
                      <div>
                        <p className="text-sm font-medium text-ink">{title}</p>
                        <p className="text-xs text-muted">{desc}</p>
                      </div>
                      <Toggle
                        checked={notif[key as keyof typeof notif]}
                        onChange={(v) => setNotif((n) => ({ ...n, [key]: v }))}
                      />
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </PageBody>
    </>
  );
}

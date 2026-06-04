import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Sliders,
  Eye,
  FileCheck2,
  GitCompareArrows,
  Layers,
  Filter,
  BarChart3,
  Sparkles,
  Quote,
  Check,
  Search,
  Scale,
  History,
} from "lucide-react";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { RankingPreview } from "@/components/marketing/RankingPreview";
import { Logo } from "@/components/Logo";
import { LinkButton } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/Misc";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg">
      <MarketingNav />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-8 lg:px-8 lg:py-24">
          <div>
            <Badge tone="accent" className="mb-5">
              <Sparkles className="h-3.5 w-3.5" /> Evidence-based hiring intelligence
            </Badge>
            <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
              Rank candidates on the factors your team actually values.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
              MeritGrid lets recruiters build role-specific scoring models, see exactly why each
              candidate is recommended, and move from endless profile browsing to evidence-based
              shortlisting — at the scale of thousands of applicants.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LinkButton href="/dashboard" size="lg">
                Open the live demo
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
              <LinkButton href="/roles/new" size="lg" variant="outline">
                Build a scoring model
              </LinkButton>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-success" /> Recruiter-controlled ranking
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-success" /> Transparent score breakdowns
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-success" /> Fair-hiring controls built in
              </span>
            </div>
          </div>
          <div className="lg:pl-6">
            <RankingPreview />
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-4 py-6 text-sm text-muted sm:px-6 lg:px-8">
          <span className="font-medium">Built for hiring teams at</span>
          {["Northwind", "Hatchworks", "Lumina Labs", "Finch & Co", "Meridian", "Brightfold"].map((n) => (
            <span key={n} className="font-semibold tracking-tight text-ink-soft">
              {n}
            </span>
          ))}
        </div>
      </section>

      {/* Problem */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          center
          eyebrow="The problem"
          title="Hiring tools optimise for engagement, not for fit"
          description="Job boards rank profiles with opaque feeds, reward self-reported claims, and leave recruiters to eyeball thousands of applications. The signal that matters for a specific role gets buried."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Black-box feeds",
              body: "An algorithm decides who you see first, with no way to align it to the role you are actually hiring for.",
            },
            {
              title: "Claims over evidence",
              body: "Profiles are full of self-rated skills and buzzwords. Real proof — shipped projects, transcripts, verified work — is hard to find.",
            },
            {
              title: "Manual at scale",
              body: "A single posting draws thousands of applicants. Reviewing them by hand is slow, inconsistent, and quietly biased.",
            },
          ].map((c) => (
            <div key={c.title} className="rounded-xl border border-line bg-surface p-6 shadow-card">
              <h3 className="text-base font-semibold text-ink">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Solution */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading
            center
            eyebrow="The approach"
            title="You define what good looks like. MeritGrid does the ranking — in the open."
            description="Choose the factors that matter for a role, weight them, and get a ranked talent pool where every position is explained and backed by evidence."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Sliders, title: "Recruiter-controlled", body: "You own the weights. Skills, projects, CGPA, communication — tuned per role." },
              { icon: Eye, title: "Explainable", body: "Each score opens a full breakdown of matched, missing and weak signals." },
              { icon: FileCheck2, title: "Evidence-backed", body: "Skills tie to repos, deployments, transcripts and verified letters — not claims." },
              { icon: Scale, title: "Fair by design", body: "De-emphasise college brand or marks to focus on demonstrated ability." },
            ].map((c) => (
              <div key={c.title} className="rounded-xl border border-line bg-bg p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <c.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink">{c.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How the scoring engine works */}
      <section id="how" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="The scoring engine"
          title="A weighted model, not a mystery"
          description="Give each factor a weight that sums to 100%. For every candidate, MeritGrid resolves a 0–100 sub-score from evidence, multiplies by your weight, and sums it into a final fit score you can audit line by line."
        />
        <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-center">
          <ol className="space-y-6">
            {[
              { n: "01", t: "Pick the factors", d: "Start from a template or add your own — Java, DSA, project quality, CGPA, communication, and more." },
              { n: "02", t: "Assign weights", d: "Drag weights until they total 100%. Mark factors required or preferred and set minimum thresholds." },
              { n: "03", t: "Rank the pool", d: "Every candidate is scored against your model and sorted by fit, with gated candidates flagged." },
              { n: "04", t: "Shortlist with reasons", d: "Read the breakdown, check the evidence, and shortlist — or simulate changes before publishing the role." },
            ].map((s) => (
              <li key={s.n} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink text-sm font-semibold text-white">
                  {s.n}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-ink">{s.t}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>

          {/* Example model card */}
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-lift">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-ink">Backend Developer Intern</p>
              <Badge tone="success">Weights total 100%</Badge>
            </div>
            <div className="mt-5 space-y-3">
              {[
                ["Java", 20],
                ["DSA", 20],
                ["Project quality", 20],
                ["Spring Boot", 15],
                ["CGPA", 10],
                ["GitHub quality", 10],
                ["Communication", 5],
              ].map(([name, w]) => (
                <div key={name as string}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-soft">{name}</span>
                    <span className="font-medium tabular-nums text-ink">{w}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${(w as number) * 4}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Recruiter workflow */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading center eyebrow="The workflow" title="From role brief to shortlist in one place" />
          <div className="mt-12 grid gap-4 md:grid-cols-5">
            {[
              { icon: Layers, t: "Create role" },
              { icon: Sliders, t: "Build model" },
              { icon: Filter, t: "Filter pool" },
              { icon: GitCompareArrows, t: "Compare" },
              { icon: ShieldCheck, t: "Shortlist" },
            ].map((s, i) => (
              <div key={s.t} className="relative rounded-xl border border-line bg-bg p-5 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <s.icon className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-ink">{s.t}</p>
                {i < 4 && (
                  <ArrowRight className="absolute -right-3 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-line-strong md:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section id="features" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          center
          eyebrow="Capabilities"
          title="Everything a hiring team needs to decide with confidence"
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Sliders, t: "Custom scoring models", d: "Role-specific weights with required/preferred factors and thresholds." },
            { icon: Eye, t: "Explainable ranking", d: "Matched, missing, strong and weak signals for every candidate." },
            { icon: FileCheck2, t: "Evidence layer", d: "Projects, GitHub, certificates, transcripts and verified letters in one view." },
            { icon: GitCompareArrows, t: "Side-by-side compare", d: "Put 2–4 candidates head to head across every dimension that matters." },
            { icon: Filter, t: "Batch filtering", d: "Slice thousands of candidates by skill, CGPA, availability, budget and more." },
            { icon: Layers, t: "Candidate pools", d: "Save talent into Interview, Future pipeline, Needs evidence and custom pools." },
            { icon: History, t: "What changed", d: "See when a candidate improves their profile and re-evaluate instantly." },
            { icon: BarChart3, t: "Pipeline analytics", d: "Shortlist rate, funnel conversion, skill gaps and source quality." },
            { icon: Scale, t: "Fair-hiring controls", d: "Reduce the pull of pedigree and marks to focus on demonstrated work." },
          ].map((f) => (
            <div key={f.t} className="rounded-xl border border-line bg-surface p-6 shadow-card transition-shadow hover:shadow-pop">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-subtle text-ink-soft">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink">{f.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Analytics preview */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <SectionHeading
              eyebrow="Analytics"
              title="Know how your pipeline is really performing"
              description="Track shortlist rate, average fit, funnel conversion and skill gaps across roles — and surface fairness indicators without exposing sensitive personal attributes."
            />
            <ul className="mt-6 space-y-3">
              {["Shortlist rate and funnel conversion", "Skill-gap analysis across the pool", "Source quality by channel", "Fairness indicators on relevant factors"].map((t) => (
                <li key={t} className="flex items-center gap-2 text-sm text-ink-soft">
                  <Check className="h-4 w-4 text-success" /> {t}
                </li>
              ))}
            </ul>
            <LinkButton href="/analytics" variant="outline" className="mt-7">
              Explore analytics <ArrowRight className="h-4 w-4" />
            </LinkButton>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { k: "Candidates reviewed", v: "312", s: "Backend Intern role" },
              { k: "Shortlist rate", v: "5.8%", s: "+1.2pts vs last role" },
              { k: "Average fit score", v: "71", s: "Across reviewed pool" },
              { k: "Time to shortlist", v: "2.4d", s: "−38% with scoring models" },
            ].map((m) => (
              <div key={m.k} className="rounded-xl border border-line bg-bg p-5">
                <p className="text-sm text-muted">{m.k}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{m.v}</p>
                <p className="mt-1 text-xs text-muted">{m.s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fair hiring */}
      <section id="fairness" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
          <div className="grid lg:grid-cols-2">
            <div className="p-8 sm:p-10">
              <Badge tone="success" className="mb-4">
                <ShieldCheck className="h-3.5 w-3.5" /> Fair hiring controls
              </Badge>
              <h2 className="text-2xl font-semibold tracking-tight text-ink">
                Focus on demonstrated ability, not pedigree
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Turn on fairness mode to de-emphasise college brand, marks and location, and let
                shipped projects and verified skills lead. Ranking only ever uses the role criteria
                you choose.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-ink-soft">
                {[
                  "Scoring is based only on recruiter-selected role criteria.",
                  "Sensitive personal attributes are never used in ranking.",
                  "Recruiters review score breakdowns before shortlisting.",
                  "Every recommendation includes evidence.",
                ].map((t) => (
                  <li key={t} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-line bg-subtle p-8 sm:p-10 lg:border-l lg:border-t-0">
              <p className="text-sm font-semibold text-ink">De-emphasised in fairness mode</p>
              <div className="mt-4 space-y-3">
                {[
                  ["College / university tier", true],
                  ["10th / 12th marks", true],
                  ["Location preference", true],
                  ["Demonstrated skills", false],
                  ["Project quality", false],
                  ["Verified experience", false],
                ].map(([name, soft]) => (
                  <div key={name as string} className="flex items-center justify-between rounded-lg border border-line bg-surface px-4 py-2.5 text-sm">
                    <span className="text-ink">{name}</span>
                    {soft ? (
                      <Badge tone="warning">Weight halved</Badge>
                    ) : (
                      <Badge tone="success">Full weight</Badge>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading center eyebrow="From hiring teams" title="What recruiters say about scoring-first hiring" />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { q: "We stopped arguing about gut feel. The weighted model made our backend shortlist defensible to the hiring manager in one call.", n: "Riya Kapoor", r: "Talent Lead, Northwind" },
              { q: "The evidence layer is the difference. I can see the deployed project and the transcript before I ever pick up the phone.", n: "Daniel Mendes", r: "Founder, Hatchworks" },
              { q: "Fairness mode let us interview two strong builders from tier-3 colleges we'd have filtered out by reflex.", n: "Aisha Rahman", r: "HR Manager, Lumina Labs" },
            ].map((t) => (
              <figure key={t.n} className="flex flex-col rounded-xl border border-line bg-bg p-6">
                <Quote className="h-6 w-6 text-line-strong" />
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{t.q}</blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="font-semibold text-ink">{t.n}</span>
                  <span className="block text-muted">{t.r}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading center eyebrow="Pricing" title="Plans that scale with your hiring" description="Start free on a single role. Upgrade when you hire across teams." />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            { name: "Starter", price: "Free", tag: "1 active role", features: ["1 scoring model", "Up to 200 candidates", "Score breakdowns", "Candidate compare"], cta: "Open the demo", highlight: false },
            { name: "Team", price: "₹7,500", per: "/mo", tag: "Growing teams", features: ["Unlimited roles & models", "Up to 10,000 candidates", "Pipeline analytics", "Scoring templates", "Fair-hiring controls"], cta: "Start free trial", highlight: true },
            { name: "Enterprise", price: "Custom", tag: "Org-wide hiring", features: ["SSO & roles", "Verified evidence integrations", "Audit logs", "Dedicated support"], cta: "Talk to us", highlight: false },
          ].map((p) => (
            <div
              key={p.name}
              className={`relative flex flex-col rounded-2xl border bg-surface p-6 ${p.highlight ? "border-accent shadow-lift" : "border-line shadow-card"}`}
            >
              {p.highlight && (
                <Badge tone="accent" className="absolute -top-3 left-6">
                  Most popular
                </Badge>
              )}
              <p className="text-sm font-semibold text-ink">{p.name}</p>
              <p className="mt-1 text-xs text-muted">{p.tag}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-semibold tracking-tight text-ink">{p.price}</span>
                {p.per && <span className="text-sm text-muted">{p.per}</span>}
              </div>
              <ul className="mt-5 flex-1 space-y-2.5">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2 text-sm text-ink-soft">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {f}
                  </li>
                ))}
              </ul>
              <LinkButton href="/dashboard" variant={p.highlight ? "primary" : "outline"} className="mt-6 w-full">
                {p.cta}
              </LinkButton>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl bg-ink px-8 py-14 text-center sm:px-12">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-white">
            Move from profile browsing to evidence-based shortlisting.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/70">
            Build a role-specific scoring model in minutes and see why every candidate ranks where
            they do.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <LinkButton href="/dashboard" size="lg" className="bg-white text-ink hover:bg-white/90">
              Open the live demo <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="/roles/new" size="lg" variant="ghost" className="border border-white/20 text-white hover:bg-white/10 hover:text-white">
              Build a scoring model
            </LinkButton>
          </div>
          <p className="mt-6 inline-flex items-center gap-1.5 text-xs text-white/50">
            <Search className="h-3.5 w-3.5" /> No sign-up required — this is a fully interactive prototype.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <Logo />
            <p className="mt-2 max-w-xs text-sm text-muted">
              Evidence-based candidate ranking for hiring teams.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-ink-soft">
            <Link href="/dashboard" className="hover:text-ink">Dashboard</Link>
            <Link href="/candidates" className="hover:text-ink">Candidates</Link>
            <Link href="/analytics" className="hover:text-ink">Analytics</Link>
            <Link href="/settings" className="hover:text-ink">Settings</Link>
          </div>
        </div>
        <div className="border-t border-line py-5 text-center text-xs text-muted">
          © {new Date().getFullYear()} MeritGrid · A demo product. Ranking uses only recruiter-selected, role-relevant criteria.
        </div>
      </footer>
    </div>
  );
}

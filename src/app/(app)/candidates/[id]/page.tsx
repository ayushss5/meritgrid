import { notFound } from "next/navigation";
import { CANDIDATES } from "@/lib/candidates";
import { CandidateProfile } from "@/components/candidate/CandidateProfile";

export function generateStaticParams() {
  return CANDIDATES.map((c) => ({ id: c.id }));
}

export default async function CandidateProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const exists = CANDIDATES.some((c) => c.id === id);
  if (!exists) notFound();
  return <CandidateProfile id={id} />;
}

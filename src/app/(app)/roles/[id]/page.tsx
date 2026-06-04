import { PageHeader, PageBody } from "@/components/app/PageHeader";
import { RoleBuilder } from "@/components/role/RoleBuilder";
import { ROLES } from "@/lib/roles";

export function generateStaticParams() {
  return ROLES.map((r) => ({ id: r.id }));
}

export default async function EditRolePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <>
      <PageHeader
        title="Edit scoring model"
        description="Tune factors and weights. The shortlist preview re-ranks the pool as you edit; save to apply across the workspace."
        breadcrumb={<span>Roles / Scoring model</span>}
      />
      <PageBody>
        <RoleBuilder initialRoleId={id} />
      </PageBody>
    </>
  );
}

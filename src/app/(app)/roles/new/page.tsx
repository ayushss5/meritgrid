import { PageHeader, PageBody } from "@/components/app/PageHeader";
import { RoleBuilder } from "@/components/role/RoleBuilder";

export default function NewRolePage() {
  return (
    <>
      <PageHeader
        title="Create a role & scoring model"
        description="Define the role, then build the weighted model that ranks candidates. Watch the shortlist update live as you adjust weights."
      />
      <PageBody>
        <RoleBuilder />
      </PageBody>
    </>
  );
}

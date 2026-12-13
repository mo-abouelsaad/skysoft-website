import PageTitle from "@/components/admin/PageTitle";
import CaseStudyForm from "@/components/admin/CaseStudyForm";
import { requireAdmin } from "@/lib/auth";

export default async function NewCaseStudy() {
  await requireAdmin();
  return (<><PageTitle title="New case study" sub="Add the title and description in both languages." /><CaseStudyForm /></>);
}

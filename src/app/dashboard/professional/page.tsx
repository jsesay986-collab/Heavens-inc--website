import { redirect } from "next/navigation";

export default function ProfessionalDashboardPage() {
  redirect("/design-review/dashboards?role=professional");
}

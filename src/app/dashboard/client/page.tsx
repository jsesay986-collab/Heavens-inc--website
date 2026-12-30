import { redirect } from "next/navigation";

export default function ClientDashboardPage() {
  redirect("/design-review/dashboards?role=client");
}

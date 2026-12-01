import { VercelShell } from "@/components/vercel-shell";
import { getDashboardData } from "@/lib/dashboard";

export default async function HomePage() {
  return <VercelShell dashboard={await getDashboardData()} />;
}

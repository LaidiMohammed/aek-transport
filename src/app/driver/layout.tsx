import { requireDriver } from "@/lib/auth/session";
import { DriverShell } from "@/components/layout/driver-shell";

export default async function DriverLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDriver();
  return <DriverShell user={user}>{children}</DriverShell>;
}

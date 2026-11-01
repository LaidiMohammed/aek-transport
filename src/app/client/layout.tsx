import { requireClient } from "@/lib/auth/session";
import { ClientShell } from "@/components/layout/client-shell";

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const user = await requireClient();
  return <ClientShell user={user}>{children}</ClientShell>;
}

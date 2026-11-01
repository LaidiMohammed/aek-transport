import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

export function DocumentButtons({
  type,
  id,
  label,
}: {
  type: "contract" | "delivery-note" | "invoice" | "tracking";
  id: string;
  label: string;
}) {
  const href = `/api/documents/${type}/${id}`;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      <Button variant="secondary" size="sm">
        <FileText className="h-4 w-4" />
        {label}
      </Button>
    </a>
  );
}

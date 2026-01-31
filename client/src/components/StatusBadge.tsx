import { Badge } from "@/components/ui/badge";

const styles = {
  Reported: "bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200",
  Forwarded: "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200",
  "In Progress": "bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-200",
  Resolved: "bg-green-100 text-green-800 border-green-200 hover:bg-green-200",
};

export function StatusBadge({ status }: { status: string }) {
  const className = styles[status as keyof typeof styles] || styles.Reported;
  
  return (
    <Badge variant="outline" className={`${className} px-2.5 py-0.5 font-medium rounded-full border`}>
      {status}
    </Badge>
  );
}

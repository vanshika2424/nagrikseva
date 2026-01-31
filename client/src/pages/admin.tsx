import { Layout } from "@/components/Layout";
import { useReports, useUpdateReport } from "@/hooks/use-reports";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Loader2, Filter } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

export default function Admin() {
  const { data: reports, isLoading } = useReports();
  const updateReport = useUpdateReport();
  const [filter, setFilter] = useState<string>("All");

  const filteredReports = filter === "All" 
    ? reports 
    : reports?.filter(r => r.status === filter);

  const statusOptions = ["Reported", "Forwarded", "In Progress", "Resolved"];

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-96 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage and update civic issue reports</p>
        </div>
        
        <div className="flex items-center gap-2">
           <Filter className="w-4 h-4 text-slate-400" />
           <span className="text-sm font-medium text-slate-700">Filter Status:</span>
           <div className="flex gap-2">
             {["All", ...statusOptions].map(status => (
               <button
                 key={status}
                 onClick={() => setFilter(status)}
                 className={`
                   px-3 py-1.5 rounded-full text-xs font-medium transition-colors
                   ${filter === status 
                     ? "bg-emerald-600 text-white shadow-sm" 
                     : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"}
                 `}
               >
                 {status}
               </button>
             ))}
           </div>
        </div>
      </div>

      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-[100px]">ID</TableHead>
              <TableHead>Issue</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredReports?.map((report) => (
              <TableRow key={report.id}>
                <TableCell className="font-mono text-xs text-slate-500">#{report.id}</TableCell>
                <TableCell className="font-medium max-w-[200px] truncate" title={report.description}>
                  {report.description}
                </TableCell>
                <TableCell className="max-w-[150px] truncate" title={report.location}>
                  {report.location}
                </TableCell>
                <TableCell>{report.category}</TableCell>
                <TableCell className="text-slate-500 text-sm">
                  {format(new Date(report.createdAt!), "MMM d, yyyy")}
                </TableCell>
                <TableCell>
                  <StatusBadge status={report.status} />
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {statusOptions.map((status) => (
                        <DropdownMenuItem
                          key={status}
                          onClick={() => updateReport.mutate({ id: report.id, status })}
                          disabled={report.status === status}
                        >
                          Mark as {status}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </Layout>
  );
}

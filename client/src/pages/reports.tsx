import { Layout } from "@/components/Layout";
import { useReports } from "@/hooks/use-reports";
import { CreateReportDialog } from "@/components/CreateReportDialog";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, MapPin, Calendar, ExternalLink, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function Reports() {
  const { data: reports, isLoading, error } = useReports();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-96 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="text-center py-20 text-red-500">
          Failed to load reports. Please try again later.
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">My Reports</h1>
          <p className="text-slate-500 mt-1">Track the status of your submitted issues</p>
        </div>
        <CreateReportDialog 
          trigger={
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100 shadow-lg">
              <Plus className="w-4 h-4 mr-2" />
              New Report
            </Button>
          } 
        />
      </div>

      {reports?.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-medium text-slate-900">No reports yet</h3>
          <p className="text-slate-500 mb-6">Start making a difference by reporting an issue.</p>
          <CreateReportDialog 
            trigger={
              <Button variant="outline">Submit your first report</Button>
            } 
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports?.map((report) => (
            <Card key={report.id} className="group hover:shadow-lg transition-all duration-300 border-slate-200">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <StatusBadge status={report.status} />
                  <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded">
                    {report.category}
                  </span>
                </div>
                
                <h3 className="font-display font-bold text-lg text-slate-900 mb-2 line-clamp-1">
                  {report.description}
                </h3>
                
                <div className="space-y-2 text-sm text-slate-500 mb-6">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span className="truncate">{report.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{format(new Date(report.createdAt!), "MMM d, yyyy")}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-xs text-slate-400">ID: #{report.id}</span>
                  <Link href={`/reports/${report.id}`}>
                    <Button variant="ghost" size="sm" className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
                      View Details
                      <ExternalLink className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Layout>
  );
}

import { useRoute, Link } from "wouter";
import { Layout } from "@/components/Layout";
import { useReport, useDeleteReport } from "@/hooks/use-reports";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  Building2, 
  Trash2, 
  Loader2 
} from "lucide-react";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function ReportDetails() {
  const [, params] = useRoute("/reports/:id");
  const id = parseInt(params?.id || "0");
  const { data: report, isLoading, error } = useReport(id);
  const deleteReport = useDeleteReport();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-96 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      </Layout>
    );
  }

  if (error || !report) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-xl font-bold text-slate-900">Report not found</h2>
          <Link href="/reports" className="text-emerald-600 hover:underline mt-2 inline-block">
            Return to list
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Link href="/reports">
          <Button variant="ghost" className="pl-0 text-slate-500 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Reports
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-8 border-slate-200 shadow-sm">
            <div className="flex flex-wrap gap-4 items-center justify-between mb-6">
              <StatusBadge status={report.status} />
              <span className="text-sm text-slate-500">
                Reported on {format(new Date(report.createdAt!), "MMMM d, yyyy 'at' h:mm a")}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 mb-6">
              {report.description}
            </h1>

            <div className="prose prose-slate max-w-none">
              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">
                {report.description}
              </p>
            </div>

            {report.aiGuidance && (
              <div className="mt-8">
                <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">AI Assessment</h3>
                <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl text-emerald-800 text-sm">
                  {report.aiGuidance}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="p-6 border-slate-200">
            <h3 className="font-display font-bold text-lg mb-4">Details</h3>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-slate-400 mt-0.5" />
                <div>
                  <span className="block text-xs font-medium text-slate-500 uppercase">Location</span>
                  <span className="text-slate-700">{report.location}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2 className="w-5 h-5 text-slate-400 mt-0.5" />
                <div>
                  <span className="block text-xs font-medium text-slate-500 uppercase">Category</span>
                  <span className="text-slate-700">{report.category}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2 className="w-5 h-5 text-slate-400 mt-0.5" />
                <div>
                  <span className="block text-xs font-medium text-slate-500 uppercase">Authority</span>
                  <span className="text-slate-700">{report.authority || "Pending Assignment"}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="w-full text-red-600 border-red-100 hover:bg-red-50 hover:border-red-200">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Report
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete your report
                      and remove it from our servers.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={() => deleteReport.mutate(id)}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

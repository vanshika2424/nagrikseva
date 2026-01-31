import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";

export default function Login() {
  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      {/* Left Panel: Hero */}
      <div className="w-full md:w-1/2 bg-emerald-600 p-8 md:p-16 flex flex-col justify-between relative overflow-hidden">
        {/* Abstract Background shapes */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-emerald-900 blur-3xl" />
        </div>

        <div className="z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center text-white font-bold text-xl">
              N
            </div>
            <span className="text-white text-2xl font-display font-bold">NagrikSeva</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            Empowering Citizens, <br/>
            <span className="text-emerald-200">Building Better Cities</span>
          </h1>
          
          <p className="text-emerald-50 text-lg md:text-xl max-w-lg mb-8 leading-relaxed">
            Report civic issues in seconds with our AI-powered assistant. Track progress, visualize data, and make your voice heard.
          </p>
        </div>

        <div className="z-10 space-y-4">
          {[
            "AI-powered issue classification",
            "Real-time status tracking",
            "Direct channel to authorities"
          ].map((feature, i) => (
            <div key={i} className="flex items-center gap-3 text-white">
              <CheckCircle2 className="w-6 h-6 text-emerald-300" />
              <span className="text-lg font-medium">{feature}</span>
            </div>
          ))}
        </div>
        
        <div className="mt-12 text-emerald-200 text-sm">
          &copy; {new Date().getFullYear()} NagrikSeva Initiative
        </div>
      </div>

      {/* Right Panel: Login */}
      <div className="w-full md:w-1/2 bg-slate-50 flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold font-display text-slate-900 mb-2">Welcome Back</h2>
            <p className="text-slate-500">Sign in to start reporting issues</p>
          </div>

          <div className="space-y-4">
            <a href="/api/login">
              <Button size="lg" className="w-full h-14 text-lg bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all hover:scale-[1.02]">
                Sign in with Replit
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
            
            <p className="text-center text-sm text-slate-400 mt-6">
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

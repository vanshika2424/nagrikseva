import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  MapPin, 
  LayoutDashboard, 
  MessageSquare, 
  BarChart3, 
  LogOut, 
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Assistant", icon: MessageSquare },
    { href: "/reports", label: "My Reports", icon: LayoutDashboard },
    { href: "/insights", label: "Heatmap", icon: MapPin },
    // Only show Admin to... everyone for this demo since we don't have roles yet
    { href: "/admin", label: "Admin Panel", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link href="/" className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-xl">
                    N
                  </div>
                  <span className="font-display font-bold text-xl text-slate-900 tracking-tight">
                    NagrikSeva
                  </span>
                </Link>
              </div>
              
              {/* Desktop Nav */}
              <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`
                        inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200
                        ${isActive 
                          ? "border-emerald-500 text-slate-900" 
                          : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"}
                      `}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* User Menu */}
            <div className="hidden sm:ml-6 sm:flex sm:items-center gap-4">
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <div className="text-sm text-right">
                    <p className="font-medium text-slate-900">{user?.firstName || 'Citizen'}</p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => logout()}
                    className="text-slate-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-5 h-5" />
                  </Button>
                </div>
              ) : (
                <Link href="/login">
                  <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200 shadow-lg">
                    Login / Sign Up
                  </Button>
                </Link>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center sm:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500"
              >
                {isMobileMenuOpen ? (
                  <X className="block h-6 w-6" />
                ) : (
                  <Menu className="block h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="sm:hidden bg-white border-b border-slate-200">
            <div className="pt-2 pb-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`
                      flex items-center pl-3 pr-4 py-2 border-l-4 text-base font-medium
                      ${isActive
                        ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                        : "border-transparent text-slate-500 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700"}
                    `}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Icon className="w-5 h-5 mr-3" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="pt-4 pb-4 border-t border-slate-200">
              {isAuthenticated ? (
                <div className="px-4 flex items-center justify-between">
                  <div>
                    <div className="text-base font-medium text-slate-800">{user?.firstName || 'User'}</div>
                    <div className="text-sm font-medium text-slate-500">{user?.email}</div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => logout()}
                  >
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="px-4">
                  <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button className="w-full bg-emerald-600">Login</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}

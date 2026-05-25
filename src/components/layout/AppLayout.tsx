import { Link, Outlet, useLocation } from "react-router-dom"
import { LayoutDashboard, Settings, Activity, BarChart3, Lightbulb, Library } from "lucide-react"
import { ModeToggle } from "@/components/mode-toggle"

const NAV_ITEMS = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Campaign Setup", path: "/setup", icon: Settings },
  { name: "Live Simulation", path: "/simulation", icon: Activity },
  { name: "Analysis", path: "/analysis", icon: BarChart3 },
  { name: "Insights", path: "/insights", icon: Lightbulb },
  { name: "Library", path: "/library", icon: Library },
]

export function AppLayout() {
  const location = useLocation()

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border/40 bg-card/30 backdrop-blur-xl hidden md:flex flex-col z-20">
        <div className="h-16 flex items-center px-6 border-b border-border/40">
          <div className="font-bold text-xl tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-primary flex items-center justify-center shadow-md shadow-primary/20">
              <Activity className="h-4 w-4 text-primary-foreground" />
            </div>
            BanditForge
          </div>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path
            const Icon = item.icon
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 ${
                  isActive 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-sm">{item.name}</span>
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top Navbar */}
        <header className="h-16 border-b border-border/40 bg-background/80 backdrop-blur-xl flex items-center justify-between px-6 shrink-0 z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <div className="text-xs font-medium px-2.5 py-1 rounded-full bg-muted text-muted-foreground border border-border/50 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              Ready to Simulate
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <ModeToggle />
            
            <div className="flex items-center gap-3 pl-4 border-l border-border/40">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-sm font-medium leading-none">Demo User</span>
                <span className="text-[10px] text-muted-foreground mt-1">Free Tier</span>
              </div>
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-medium text-xs shadow-sm ring-2 ring-background">
                DU
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 relative">
          {/* Subtle gradient background decoration */}
          <div className="fixed top-0 right-0 w-[50vw] h-[50vh] bg-primary/5 rounded-full blur-[120px] pointer-events-none -z-10" />
          <div className="fixed bottom-0 left-64 w-[30vw] h-[30vh] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />
          
          <div className="max-w-6xl mx-auto w-full animate-in fade-in duration-500">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  )
}

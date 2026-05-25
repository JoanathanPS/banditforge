import { BrowserRouter, Routes, Route } from "react-router-dom"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppLayout } from "@/components/layout/AppLayout"

// Pages
import Dashboard from "@/pages/Dashboard"
import CampaignSetup from "@/pages/CampaignSetup"
import LiveSimulation from "@/pages/LiveSimulation"
import Analysis from "@/pages/Analysis"
import Insights from "@/pages/Insights"
import Library from "@/pages/Library"

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <TooltipProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/setup" element={<CampaignSetup />} />
              <Route path="/simulation" element={<LiveSimulation />} />
              <Route path="/analysis" element={<Analysis />} />
              <Route path="/insights" element={<Insights />} />
              <Route path="/library" element={<Library />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  )
}

export default App

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { BusinessDataProvider } from "@/contexts/BusinessDataContext";
import Login from "./pages/Login";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Financeiro from "./pages/Financeiro";
import Clientes from "./pages/Clientes";
import Calculadoras from "./pages/Calculadoras";
import Configuracoes from "./pages/Configuracoes";
import RunwayCalculator from "./pages/calculadoras/RunwayCalculator";
import LtvCacCalculator from "./pages/calculadoras/LtvCacCalculator";
import ValuationCalculator from "./pages/calculadoras/ValuationCalculator";
import BreakevenCalculator from "./pages/calculadoras/BreakevenCalculator";
import ProjecaoCalculator from "./pages/calculadoras/ProjecaoCalculator";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <BusinessDataProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/financeiro" element={<Financeiro />} />
              <Route path="/financeiro/margens" element={<Financeiro />} />
              <Route path="/clientes" element={<Clientes />} />
              <Route path="/calculadoras" element={<Calculadoras />} />
              <Route path="/calculadoras/runway" element={<RunwayCalculator />} />
              <Route path="/calculadoras/ltv-cac" element={<LtvCacCalculator />} />
              <Route path="/calculadoras/valuation" element={<ValuationCalculator />} />
              <Route path="/calculadoras/breakeven" element={<BreakevenCalculator />} />
              <Route path="/calculadoras/projecao" element={<ProjecaoCalculator />} />
              <Route path="/metas" element={<Dashboard />} />
              <Route path="/configuracoes" element={<Configuracoes />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </BusinessDataProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

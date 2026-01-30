import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, HashRouter, Routes, Route } from "react-router-dom";
import { useKeyboardLanguage, useLanguageDirection } from "@/hooks/useLanguageSupport";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import { AdminPortal } from "./pages/AdminPortal";
import NotFound from "./pages/NotFound";

// Choose router: BrowserRouter in dev, HashRouter in prod (Electron)
const isDev = import.meta.env.MODE === "development";
const Router: React.FC<{ children: React.ReactNode }> = ({ children }) =>
  isDev ? <BrowserRouter>{children}</BrowserRouter> : <HashRouter>{children}</HashRouter>;

const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  useKeyboardLanguage();
  useLanguageDirection();
  return <>{children}</>;
};

const App = () => (
  <LanguageProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Router>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<AdminPortal />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </TooltipProvider>
  </LanguageProvider>
);

export default App;

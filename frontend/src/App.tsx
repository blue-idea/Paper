import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppI18nProvider } from "./i18n/web";
import { ThemeProvider } from "./components/ThemeProvider";
import { AppShell } from "./components/AppShell";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <AppI18nProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route element={<AppShell />}>
                <Route path="/" element={<Index />} />
                <Route path="/library" element={<Index />} />
                <Route path="/studio/:workId" element={<Index />} />
                <Route path="/wizard" element={<Index />} />
                <Route path="/characters" element={<Index />} />
                <Route path="/materials" element={<Index />} />
                <Route path="/read" element={<Index />} />
                <Route path="/settings" element={<Index />} />
                <Route path="/export" element={<Index />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </AppI18nProvider>
);

export default App;

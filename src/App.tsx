
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Deeds from "./pages/Dashboard"; // Renamed from Tracker to Deeds
import Schedule from "./pages/Schedule"; 
import NotFound from "./pages/NotFound";
import Ideas from "./pages/Ideas";

import Stats from "@/components/Stats";
import PageLayout from "@/components/PageLayout";
import ScrollToTop from "@/components/ScrollToTop";
import { DeedFormProvider } from "@/contexts/DeedFormContext";

const queryClient = new QueryClient();

const Impact = () => (
  <PageLayout title="Your Impact" description="See how your kindness adds up.">
    <Stats />
  </PageLayout>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      {/* At the top, so messages never cover the phone menu */}
      <Sonner position="top-center" />
      <BrowserRouter>
        <ScrollToTop />
        <DeedFormProvider>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/deeds" element={<Deeds />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/impact" element={<Impact />} />
          <Route path="/ideas" element={<Ideas />} />
          {/* Old addresses, kept so existing links and bookmarks still work */}
          <Route path="/login" element={<Navigate to="/deeds" replace />} />
          <Route path="/register" element={<Navigate to="/deeds" replace />} />
          <Route path="/dashboard" element={<Navigate to="/deeds" replace />} />
          <Route path="/community" element={<Navigate to="/ideas" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </DeedFormProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;


import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Deeds from "./pages/Dashboard"; // Renamed from Tracker to Deeds
import Schedule from "./pages/Schedule"; 
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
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
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        {/* At the top, so messages never cover the phone menu */}
        <Sonner position="top-center" />
        <BrowserRouter>
          <ScrollToTop />
          <DeedFormProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/deeds" 
              element={
                <ProtectedRoute>
                  <Deeds />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/schedule" 
              element={
                <ProtectedRoute>
                  <Schedule />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/impact" 
              element={
                <ProtectedRoute>
                  <Impact />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/ideas" 
              element={
                <ProtectedRoute>
                  <Ideas />
                </ProtectedRoute>
              } 
            />
            {/* Old addresses, kept so existing links and bookmarks still work */}
            <Route path="/dashboard" element={<Navigate to="/deeds" replace />} />
            <Route path="/community" element={<Navigate to="/ideas" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </DeedFormProvider>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

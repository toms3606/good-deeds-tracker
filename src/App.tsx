import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/Navbar";
import SearchPage from "@/pages/Search";

function App() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <SearchPage />
      <Toaster />
    </div>
  );
}

export default App;

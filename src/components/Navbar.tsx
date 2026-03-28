import { Target } from "lucide-react";

export function Navbar() {
  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center px-4">
        <div className="flex items-center gap-2 font-semibold">
          <Target className="h-5 w-5 text-primary" />
          <span>WML Prospecting Tool</span>
        </div>
      </div>
    </header>
  );
}

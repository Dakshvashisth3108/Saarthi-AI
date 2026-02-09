import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 w-full">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center space-x-2 font-bold text-xl text-primary">
          <span>Saarthi AI</span>
        </Link>
        <div className="flex items-center gap-6 text-sm font-medium">
          <Link href="/chat" className="transition-colors hover:text-primary">
            AI Assistant
          </Link>
          <Link href="/tax" className="transition-colors hover:text-primary">
            File Taxes
          </Link>
          <Link href="/gov-form" className="transition-colors hover:text-primary">
            Gov Forms
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm">Log In</Button>
          <Button size="sm">Get Started</Button>
        </div>
      </div>
    </nav>
  );
}

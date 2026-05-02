import * as React from "react";
import Link from "next/link";
import { cn } from "src/lib/utils";
import { useLockBody } from "src/hooks/use-lock-body";

import { Button } from "./ui/button";
import { LogIn, LogOut, Stethoscope, HeartPulse, Home } from "lucide-react";

import { type Session } from "next-auth";
import { signIn, signOut } from "next-auth/react";

export function MobileNav({ session }: { session: Session | null }) {
  useLockBody();

  return (
    <div
      className={cn(
        "fixed inset-0 top-16 z-50 grid h-[calc(100vh-4rem)] grid-flow-row auto-rows-max overflow-auto p-6 pb-32 shadow-md animate-in slide-in-from-bottom-80 md:hidden"
      )}
    >
      <div className="relative z-20 grid gap-2 rounded-2xl border border-border/50 bg-white p-5 shadow-soft-lg">
        <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-lavender-50">
          <Home size={18} className="text-lavender-500" />
          <span className="text-sm font-medium">Home</span>
        </Link>
        <Link href="/query" className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-lavender-50">
          <Stethoscope size={18} className="text-lavender-500" />
          <span className="text-sm font-medium">Services</span>
        </Link>
        <Link href="/support" className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-lavender-50">
          <HeartPulse size={18} className="text-gold-500" />
          <span className="text-sm font-medium">Support</span>
        </Link>

        <div className="my-1 h-px w-full bg-border/50" />

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="flex-1 rounded-full border-foreground/20 text-sm font-medium"
            onClick={session ? () => signOut() : () => signIn("google")}
          >
            {session ? "Sign Out" : "Sign In"}
            {session ? (
              <LogOut className="ml-2" size={14} />
            ) : (
              <LogIn className="ml-2" size={14} />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

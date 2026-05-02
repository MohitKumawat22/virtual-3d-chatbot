import * as React from "react";
import Link from "next/link";
import { MobileNav } from "src/components/mobile-nav";
import Image from "next/image";

import { Button } from "./ui/button";
import { GrFormClose } from "react-icons/gr";
import { signIn, signOut, useSession } from "next-auth/react";
import { LogIn, LogOut, Menu } from "lucide-react";

export function MainNav() {
  const [showMobileMenu, setShowMobileMenu] = React.useState<boolean>(false);
  const { data: session } = useSession();
  return (
    <>
      <nav className="sticky top-0 z-40 flex items-center justify-between bg-white/80 px-6 py-4 backdrop-blur-lg md:px-12 lg:px-20">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <Image src="/zenwell-logo.svg" width={28} height={28} alt="Logo" />
          <span className="font-display text-lg font-bold tracking-tight text-foreground">
            Zenwell
          </span>
        </Link>

        {/* Mobile toggle */}
        <button
          className="flex items-center md:hidden"
          onClick={() => setShowMobileMenu(!showMobileMenu)}
        >
          {showMobileMenu ? <GrFormClose className="h-5 w-5" /> : <Menu />}
        </button>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 md:flex">
          <Link
            href="/"
            className="rounded-full px-4 py-2 text-sm font-medium text-lavender-600 transition-colors hover:bg-lavender-50"
          >
            Home
          </Link>
          <Link
            href="/query"
            className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-lavender-50 hover:text-lavender-600"
          >
            Services
          </Link>
          <Link
            href="/support"
            className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-lavender-50 hover:text-lavender-600 dark:hover:bg-lavender-900/20 dark:hover:text-lavender-400"
          >
            Support
          </Link>
        </div>

        {/* Right side */}
        <div className="hidden items-center gap-3 md:flex">

          <Button
            onClick={session ? () => signOut() : () => signIn("google")}
            variant="outline"
            className="rounded-full border-foreground/20 px-5 py-2 text-sm font-medium transition-all hover:bg-foreground hover:text-background"
          >
            {session ? "Sign Out" : "Contact Us"}
            {session ? (
              <LogOut className="ml-2" size={14} />
            ) : (
              <LogIn className="ml-2" size={14} />
            )}
          </Button>
        </div>
        {showMobileMenu && <MobileNav session={session} />}
      </nav>
    </>
  );
}

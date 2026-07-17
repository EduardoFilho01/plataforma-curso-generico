"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { BackupControls } from "@/components/backup-controls";
import { SearchBox, type SearchItem } from "@/components/search-box";
import { getAppName } from "@/lib/config";

export function AppShell({
  children,
  searchItems,
}: {
  children: React.ReactNode;
  searchItems: SearchItem[];
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 font-semibold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-accent-fg">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="hidden lg:block">{getAppName()}</span>
          </Link>

          <div className="flex flex-1 justify-center px-2">
            <div className="w-full max-w-md">
              <SearchBox items={searchItems} />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <BackupControls />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}

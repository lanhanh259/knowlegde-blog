"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

type HeaderProps = {
  title?: string;
  showAdminLink?: boolean;
};

export default function Header({
  title = "Kho Kiến Thức",
  showAdminLink = true,
}: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center gap-3 px-4">
        <Link href="/" className="text-base font-semibold text-foreground hover:text-primary">
          {title}
        </Link>

        <div className="flex-1" />

        {showAdminLink && (
          <>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin">Quản lý</Link>
            </Button>
            <Separator orientation="vertical" className="h-5" />
          </>
        )}

        {!mounted ? (
          <div className="h-9 w-9" />
        ) : (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle dark mode"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        )}
      </div>
    </header>
  );
}

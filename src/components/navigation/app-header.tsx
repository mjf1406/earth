import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { MenuIcon } from "lucide-react"

import { ThemeToggle } from "@/components/theme/theme-toggle"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { APP_NAME } from "@/lib/constants"
import { LESSON_LINKS, mainNav } from "@/lib/navigation/main-nav"
import { cn } from "@/lib/utils"

export function AppHeader() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-(--app-header-h) max-w-7xl items-center justify-between gap-3 px-4">
        <Link
          to="/"
          className="flex items-center gap-2 font-heading text-lg font-bold tracking-tight"
        >
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden
            draggable={false}
            className="size-8 select-none"
          />
          {APP_NAME}
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {mainNav.map((entry) =>
            entry.kind === "link" ? (
              <Link
                key={entry.to}
                to={entry.to}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{
                  className:
                    "rounded-lg px-3 py-1.5 text-sm font-medium text-foreground bg-muted",
                }}
              >
                {entry.label}
              </Link>
            ) : (
              <Popover key={entry.label}>
                <PopoverTrigger asChild>
                  <Button type="button" variant="ghost" size="sm">
                    {entry.label}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="center" className="w-64 p-2">
                  <div className="flex flex-col gap-1">
                    {entry.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="rounded-xl px-3 py-2 text-sm hover:bg-muted"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            )
          )}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Open menu"
              >
                <MenuIcon className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>{APP_NAME}</SheetTitle>
                <SheetDescription>Choose a page or lesson.</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4">
                <MobileLink to="/" onClick={() => setMenuOpen(false)}>
                  Home
                </MobileLink>
                {LESSON_LINKS.map((item) => (
                  <MobileLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </MobileLink>
                ))}
                <MobileLink to="/about" onClick={() => setMenuOpen(false)}>
                  About
                </MobileLink>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

function MobileLink({
  to,
  children,
  onClick,
}: {
  to:
    | "/"
    | "/about"
    | "/lessons/grid"
    | "/lessons/hemispheres"
    | "/lessons/oceans"
    | "/lessons/continents"
  children: string
  onClick: () => void
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        "rounded-xl px-3 py-2 text-base font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {children}
    </Link>
  )
}

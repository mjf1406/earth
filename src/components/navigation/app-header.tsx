import type { ReactNode } from "react"
import { useEffect, useState } from "react"
import { Link, useRouterState } from "@tanstack/react-router"
import { MenuIcon } from "lucide-react"

import { EarthyLogo } from "@/components/earth/earthy-logo"
import { useAppHeaderSlots } from "@/components/navigation/app-header-slots"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { UnitsToggle } from "@/components/units/units-toggle"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useIsMobile } from "@/hooks/use-mobile"
import { APP_NAME } from "@/lib/constants"
import { sequenceForPath } from "@/lib/earth/lessons/sequence"
import {
  mainNav,
  type MainNavChildLink,
  type MainNavGroup,
  type MainNavLink,
  type MainNavPath,
  type MainNavSection,
} from "@/lib/navigation/main-nav"
import { cn } from "@/lib/utils"

/** Full desktop nav needs more room than the 768px mobile breakpoint. */
const COMPACT_NAV_BREAKPOINT = 1024

function useIsCompactNav() {
  const [isCompact, setIsCompact] = useState(() => {
    if (typeof window === "undefined") return false
    return window.innerWidth < COMPACT_NAV_BREAKPOINT
  })

  useEffect(() => {
    const query = window.matchMedia(
      `(max-width: ${COMPACT_NAV_BREAKPOINT - 1}px)`
    )
    const onChange = () => {
      setIsCompact(window.innerWidth < COMPACT_NAV_BREAKPOINT)
    }
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])

  return isCompact
}

const navLinkClass =
  "relative rounded-xl px-3 py-2 font-heading tracking-wide transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"

const navLinkActive =
  "text-foreground ring-1 ring-primary/30 shadow-[0_0_0_1px_color-mix(in_oklch,var(--primary)_55%,transparent),0_10px_30px_-18px_color-mix(in_oklch,var(--primary)_75%,transparent)] bg-[radial-gradient(120%_120%_at_50%_20%,color-mix(in_oklch,var(--primary)_22%,transparent)_0%,color-mix(in_oklch,var(--primary)_10%,transparent)_28%,transparent_70%)]"

function ComingSoonNavRow({
  item,
  className,
}: {
  item: MainNavChildLink
  className: string
}) {
  return (
    <span
      aria-disabled="true"
      className={cn(
        className,
        "flex w-full cursor-default items-center justify-between gap-2"
      )}
    >
      <span className="flex min-w-0 items-baseline gap-2 opacity-40">
        <NavChildLabel item={item} />
      </span>
      {item.badge ? (
        <Badge variant="secondary" className="shrink-0">
          {item.badge}
        </Badge>
      ) : null}
    </span>
  )
}

function BrandLink() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2 font-heading text-lg font-bold tracking-tight"
    >
      <EarthyLogo className="size-8" />
      {APP_NAME}
    </Link>
  )
}

function NavItem({
  to,
  search,
  children,
}: {
  to: MainNavPath
  search?: MainNavLink["search"]
  children: ReactNode
}) {
  return (
    <Button asChild variant="ghost" className="px-0">
      <Link
        to={to}
        {...(search != null ? { search } : {})}
        className={cn(
          navLinkClass,
          "text-muted-foreground hover:text-foreground"
        )}
        activeProps={{
          className: cn(navLinkClass, navLinkActive),
          "aria-current": "page",
        }}
      >
        {children}
      </Link>
    </Button>
  )
}

function NavChildLabel({ item }: { item: MainNavChildLink }) {
  return (
    <>
      {item.number != null ? (
        <span className="w-4 shrink-0 text-right text-muted-foreground/70 tabular-nums">
          {item.number}
        </span>
      ) : null}
      <span>{item.label}</span>
    </>
  )
}

function NavChildLink({
  item,
  className,
  onClick,
}: {
  item: MainNavChildLink
  className: string
  onClick?: () => void
}) {
  if (item.disabled) {
    return <ComingSoonNavRow item={item} className={className} />
  }
  return (
    <Link
      to={item.to}
      {...(item.search != null ? { search: item.search } : {})}
      onClick={onClick}
      className={cn(
        className,
        "flex items-baseline gap-2 text-muted-foreground hover:text-foreground"
      )}
      activeProps={{
        className: cn(className, "flex items-baseline gap-2", navLinkActive),
        "aria-current": "page",
      }}
    >
      <NavChildLabel item={item} />
    </Link>
  )
}

function LessonSectionList({
  sections,
  pathname,
  linkClass,
  onNavigate,
}: {
  sections: MainNavSection[]
  pathname: string
  linkClass: string
  onNavigate?: () => void
}) {
  const openId = sequenceForPath(pathname)?.id ?? sections[0]?.id
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={openId}
      className="w-full rounded-none border-0"
    >
      {sections.map((section) => (
        <AccordionItem
          key={section.id}
          value={section.id}
          className="border-0 not-last:border-b-0"
        >
          <AccordionTrigger className="rounded-xl px-3 py-2 font-heading text-sm hover:no-underline">
            {section.label}
          </AccordionTrigger>
          <AccordionContent className="px-0 pb-2">
            <ul className="flex flex-col gap-0.5">
              {section.items.map((item) => (
                <li key={item.to}>
                  <NavChildLink
                    item={item}
                    onClick={onNavigate}
                    className={cn(linkClass, "py-2")}
                  />
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

function GroupItems({
  group,
  pathname,
  linkClass,
  onNavigate,
}: {
  group: MainNavGroup
  pathname: string
  linkClass: string
  onNavigate?: () => void
}) {
  if (group.sections) {
    return (
      <LessonSectionList
        sections={group.sections}
        pathname={pathname}
        linkClass={linkClass}
        onNavigate={onNavigate}
      />
    )
  }
  return (
    <ul className="flex flex-col gap-0.5">
      {group.items.map((item) => (
        <li key={item.to}>
          <NavChildLink
            item={item}
            onClick={onNavigate}
            className={linkClass}
          />
        </li>
      ))}
    </ul>
  )
}

function MobileMainNavSheet() {
  const [open, setOpen] = useState(false)
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })

  const mobileLinkClass =
    "relative flex w-full rounded-xl px-3 py-3 font-heading tracking-wide transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"

  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="shrink-0"
        aria-label="Open menu"
        onClick={() => setOpen(true)}
      >
        <MenuIcon className="size-5" />
      </Button>
      <SheetContent
        side="left"
        className="flex w-[min(20rem,calc(100vw-2rem))] flex-col gap-0 p-0 sm:max-w-sm"
      >
        <SheetHeader className="border-b px-6 py-4 text-left">
          <SheetTitle className="font-heading">Menu</SheetTitle>
          <SheetDescription className="sr-only">
            Site navigation links
          </SheetDescription>
        </SheetHeader>
        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3 py-4 pb-8 font-heading">
          {mainNav.map((entry) =>
            entry.kind === "link" ? (
              <Link
                key={entry.to}
                to={entry.to}
                {...(entry.search != null ? { search: entry.search } : {})}
                onClick={close}
                className={cn(
                  mobileLinkClass,
                  "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                )}
                activeProps={{
                  className: cn(mobileLinkClass, navLinkActive),
                  "aria-current": "page",
                }}
              >
                {entry.label}
              </Link>
            ) : (
              <Accordion
                key={entry.label}
                type="single"
                collapsible
                className="rounded-2xl border bg-muted/30"
              >
                <AccordionItem value={entry.label} className="border-0">
                  <AccordionTrigger className="rounded-2xl px-3 py-3 font-heading hover:no-underline">
                    {entry.label}
                  </AccordionTrigger>
                  <AccordionContent className="px-0 pb-3">
                    <div className="px-3">
                      <GroupItems
                        group={entry}
                        pathname={pathname}
                        onNavigate={close}
                        linkClass={cn(mobileLinkClass, "py-2")}
                      />
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )
          )}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

function headerSlotClass(occupied: boolean) {
  return cn(
    "flex min-h-9 items-center",
    occupied ? "min-w-9" : "pointer-events-none max-w-0 min-w-0 opacity-0"
  )
}

export function AppHeader() {
  const isCompactNav = useIsCompactNav()
  const isMobile = useIsMobile()
  const { setLeftMount, leftSlotOccupied } = useAppHeaderSlots()
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })

  const navTriggerClass = cn(
    navigationMenuTriggerStyle(),
    "font-heading tracking-wide text-muted-foreground hover:text-foreground data-open:text-foreground"
  )

  return (
    <header className="fixed inset-x-0 top-0 z-30 h-(--app-header-h) border-b bg-background/70 text-sm shadow-sm backdrop-blur">
      {isCompactNav ? (
        <div className="flex h-full items-center gap-2 px-2 sm:px-3">
          {isMobile ? null : (
            <div
              ref={setLeftMount}
              className={headerSlotClass(leftSlotOccupied)}
            />
          )}
          <MobileMainNavSheet />
          <BrandLink />
          <div className="min-w-0 flex-1" aria-hidden />
          <UnitsToggle variant="compact" />
          <ThemeToggle />
        </div>
      ) : (
        <div className="grid h-full grid-cols-[auto_auto_1fr_auto] items-center gap-2 px-2 sm:px-3">
          <div
            ref={setLeftMount}
            className={headerSlotClass(leftSlotOccupied)}
          />
          <BrandLink />
          <nav
            className="flex min-w-0 flex-wrap items-center justify-center gap-x-1 gap-y-0.5 sm:gap-2"
            aria-label="Main"
          >
            {mainNav.map((entry) =>
              entry.kind === "link" ? (
                <NavItem key={entry.to} to={entry.to} search={entry.search}>
                  {entry.label}
                </NavItem>
              ) : (
                <NavigationMenu key={entry.label} viewport={false}>
                  <NavigationMenuList className="gap-0">
                    <NavigationMenuItem>
                      <NavigationMenuTrigger className={navTriggerClass}>
                        {entry.label}
                      </NavigationMenuTrigger>
                      <NavigationMenuContent className="max-h-[min(32rem,calc(100svh-var(--app-header-h)-1.5rem))] overflow-y-auto font-heading">
                        <div className="grid w-[min(22rem,calc(100vw-2rem))] gap-0.5">
                          <GroupItems
                            group={entry}
                            pathname={pathname}
                            linkClass={navLinkClass}
                          />
                        </div>
                      </NavigationMenuContent>
                    </NavigationMenuItem>
                  </NavigationMenuList>
                </NavigationMenu>
              )
            )}
          </nav>
          <div className="flex min-h-9 items-center justify-end gap-1">
            <UnitsToggle variant="compact" />
            <ThemeToggle />
          </div>
        </div>
      )}
    </header>
  )
}

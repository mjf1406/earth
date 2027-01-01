import { PanelLeftIcon } from "lucide-react"
import { type CSSProperties, type ReactNode } from "react"

import {
  HeaderLeftSlotPortal,
  useAppHeaderSlots,
} from "@/components/navigation/app-header-slots"
import { GlossaryPopoverBody } from "@/components/reading/glossary-popover"
import { ReadingKeyword } from "@/components/reading/reading-keyword"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { useIsMobile } from "@/hooks/use-mobile"
import { type GlossaryWord } from "@/lib/earth/glossary"
import { cn } from "@/lib/utils"

const SIDEBAR_STORAGE_KEY = "earthy.sidebar.left"

const KEYWORD_POPOVER_CLASS =
  "border border-sidebar-border bg-sidebar/95 text-sidebar-foreground backdrop-blur-sm"

export function ConceptKeyword({ word }: { word: GlossaryWord }) {
  return (
    <ReadingKeyword
      variant="inline"
      popoverContent={<GlossaryPopoverBody word={word} />}
      popoverContentProps={{
        side: "bottom",
        align: "start",
        className: KEYWORD_POPOVER_CLASS,
      }}
    >
      {word}
    </ReadingKeyword>
  )
}

function ConceptSidebarHeaderTrigger() {
  const isMobile = useIsMobile()
  const { leftMount } = useAppHeaderSlots()
  if (isMobile) return null
  return (
    <HeaderLeftSlotPortal mount={leftMount}>
      <SidebarTrigger />
    </HeaderLeftSlotPortal>
  )
}

function ConceptMobileDock() {
  const isMobile = useIsMobile()
  const { toggleSidebar, openMobile } = useSidebar()
  if (!isMobile) return null

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-border/80 bg-background/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_24px_-8px_rgba(0,0,0,0.12)] backdrop-blur-md"
      role="toolbar"
      aria-label="Panel shortcuts"
    >
      <div className="flex min-h-10 flex-1 items-center justify-center px-1">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="h-10 w-full max-w-40 gap-2 rounded-xl font-heading shadow-sm"
          aria-label="Open left panel"
          aria-expanded={openMobile}
          onClick={() => toggleSidebar()}
        >
          <PanelLeftIcon className="size-4 shrink-0" aria-hidden />
          <span className="text-xs">About</span>
        </Button>
      </div>
    </div>
  )
}

export function ConceptExplorerLayout({
  title,
  sidebar,
  visual,
  sidebarStorageKey = SIDEBAR_STORAGE_KEY,
}: {
  title: string
  sidebar: ReactNode
  visual: ReactNode
  sidebarStorageKey?: string
}) {
  const isMobile = useIsMobile()

  return (
    <SidebarProvider
      storageKey={sidebarStorageKey}
      defaultOpen
      className="flex min-h-0 w-full flex-1"
      style={
        {
          "--sidebar-width": "24rem",
        } as CSSProperties
      }
    >
      <ConceptSidebarHeaderTrigger />
      <Sidebar side="left" collapsible="offcanvas" variant="sidebar">
        <SidebarHeader className="h-0 min-h-0 overflow-hidden border-0 p-0" />
        <SidebarContent className="min-h-0">
          <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 p-3">
            {sidebar}
          </div>
        </SidebarContent>
      </Sidebar>
      <SidebarInset
        className={cn(
          "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#07141f] p-0!",
          isMobile && "pb-[calc(3.75rem+env(safe-area-inset-bottom))]!"
        )}
      >
        <h1 className="sr-only">{title}</h1>
        <div className="relative min-h-0 flex-1">{visual}</div>
      </SidebarInset>
      <ConceptMobileDock />
    </SidebarProvider>
  )
}

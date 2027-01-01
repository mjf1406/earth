import { Link } from "@tanstack/react-router"

import { EarthyLogo } from "@/components/earth/earthy-logo"
import { Separator } from "@/components/ui/separator"
import { APP_NAME } from "@/lib/constants"
import { DISCOVERY_LINKS, LESSON_LINKS } from "@/lib/navigation/main-nav"
import { cn } from "@/lib/utils"

export function FooterSection({ className }: { className?: string }) {
  return (
    <footer
      id="footer"
      className={cn("container mx-auto w-full py-20 sm:py-28", className)}
    >
      <div className="rounded-2xl border border-secondary bg-card p-10">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between md:gap-12">
          <Link to="/" className="flex w-fit items-center font-bold">
            <EarthyLogo className="mr-2 size-9" />
            <h3 className="font-heading text-2xl">{APP_NAME}</h3>
          </Link>

          <div className="flex flex-col gap-8 sm:flex-row sm:gap-12">
            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-bold">Lessons</h3>
              {LESSON_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  search={item.search}
                  className="font-medium text-muted-foreground hover:text-primary/90"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-bold">Discoveries</h3>
              {DISCOVERY_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  search={item.search}
                  className="font-medium text-muted-foreground hover:text-primary/90"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-bold">Site</h3>
              <Link
                to="/"
                hash="pages"
                className="font-medium text-muted-foreground hover:text-primary/90"
              >
                Start learning
              </Link>
              <Link
                to="/about"
                className="font-medium text-muted-foreground hover:text-primary/90"
              >
                About
              </Link>
            </div>
          </div>
        </div>

        <Separator className="my-6" />
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {APP_NAME}. Land and country shapes
          from Natural Earth.{" "}
          <Link to="/about" className="underline underline-offset-2">
            Sources
          </Link>
          .
        </p>
      </div>
    </footer>
  )
}

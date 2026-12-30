import { useEffect } from "react"

import { useEarthyPlacement } from "@/hooks/use-earthy-placement"
import { earthyLogoSrc } from "@/lib/earth/earthy-country"

export function EarthyFavicon() {
  const placement = useEarthyPlacement()

  useEffect(() => {
    const href = earthyLogoSrc(placement)
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!link) {
      link = document.createElement("link")
      link.rel = "icon"
      document.head.appendChild(link)
    }
    link.type = "image/svg+xml"
    link.href = href
  }, [placement])

  return null
}

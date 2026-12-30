import { createFileRoute } from "@tanstack/react-router"

import { FAQSection } from "./-home-components/faq"
import { FeaturesSection } from "./-home-components/features"
import { FooterSection } from "./-home-components/footer"
import { HeroSection } from "./-home-components/hero"
import { MapsSection } from "./-home-components/maps"
import { PagesSection } from "./-home-components/pages"
import { PlacesSection } from "./-home-components/places"

export const Route = createFileRoute("/_web/")({
  component: Index,
})

function Index() {
  return (
    <div className="mx-auto flex w-full flex-col items-center justify-center">
      <HeroSection />
      <PlacesSection />
      <MapsSection />
      <PagesSection />
      <FeaturesSection />
      <FAQSection />
      <FooterSection className="px-4 lg:px-8" />
    </div>
  )
}

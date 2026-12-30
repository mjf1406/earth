import {
  BookOpen,
  Globe2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const featureList: Array<{
  icon: LucideIcon
  title: string
  description: string
}> = [
  {
    icon: Globe2,
    title: "A globe you can spin",
    description:
      "Equator, prime meridian, and hemispheres make more sense on a round Earth.",
  },
  {
    icon: Globe2,
    title: "A globe you can click",
    description:
      "Oceans and continents are easier to name when you can spin Earth and tap a place.",
  },
  {
    icon: Sparkles,
    title: "Step-by-step lessons",
    description:
      "Each page asks a question, gives a hint, and waits until you try.",
  },
  {
    icon: BookOpen,
    title: "Words you can tap",
    description:
      "Important geography words open a short glossary so the reading stays clear.",
  },
  {
    icon: ShieldCheck,
    title: "No accounts",
    description:
      "Students can start a lesson right away. Nothing to sign up for.",
  },
  {
    icon: GraduationCap,
    title: "Classroom-ready",
    description:
      "Teachers can project a lesson and have students follow the same steps.",
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="container px-4 py-20 sm:py-28 lg:px-8">
      <h2 className="mb-2 text-center text-lg tracking-wider text-primary">
        Features
      </h2>
      <h2 className="mb-4 text-center font-heading text-3xl font-bold md:text-4xl">
        Built for learning Earth
      </h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featureList.map(({ icon: Icon, title, description }) => (
          <Card
            key={title}
            className="h-full rounded-xl ring-border transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-primary/25"
          >
            <CardHeader className="flex flex-col items-center text-center">
              <div className="mb-2 inline-flex items-center justify-center rounded-full bg-primary/20 p-2 ring-8 ring-primary/10">
                <Icon className="size-6 text-primary" aria-hidden />
              </div>
              <CardTitle className="text-base font-semibold">{title}</CardTitle>
            </CardHeader>
            <CardContent className="text-center text-sm text-muted-foreground">
              {description}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}

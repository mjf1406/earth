import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { APP_NAME } from "@/lib/constants"

const faqs = [
  {
    value: "free",
    question: `Is ${APP_NAME} free?`,
    answer: "Yes. Students and teachers can use the lessons without paying.",
  },
  {
    value: "grades",
    question: "What grade levels is it for?",
    answer: `${APP_NAME} is aimed at elementary and middle school learners, roughly grades 3–8.`,
  },
  {
    value: "teachers",
    question: "Can teachers use it with a whole class?",
    answer:
      "Yes. Project a lesson and have students follow the same globe steps.",
  },
  {
    value: "accounts",
    question: "Do students need accounts?",
    answer: "No accounts are required to start a lesson.",
  },
]

export function FAQSection() {
  return (
    <section
      id="faq"
      className="container px-4 py-20 sm:py-28 md:w-[700px] lg:px-8"
    >
      <div className="mb-8 text-center">
        <h2 className="mb-2 text-center text-lg tracking-wider text-primary">
          FAQS
        </h2>
        <h2 className="text-center font-heading text-3xl font-bold md:text-4xl">
          Common Questions
        </h2>
      </div>

      <Accordion
        type="single"
        collapsible
        className="overflow-hidden rounded-xl border"
      >
        {faqs.map(({ value, question, answer }) => (
          <AccordionItem key={value} value={value} className="px-4">
            <AccordionTrigger className="py-4 text-sm font-medium">
              {question}
            </AccordionTrigger>
            <AccordionContent className="pb-4 text-sm text-muted-foreground">
              <p>{answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}

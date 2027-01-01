import { GLOSSARY, type GlossaryWord } from "@/lib/earth/glossary"
import { glossaryDiagram } from "@/lib/earth/glossary-diagrams"

export function GlossaryPopoverBody({ word }: { word: GlossaryWord }) {
  const diagram = glossaryDiagram(word)

  return (
    <div className="flex max-w-xs flex-col gap-2">
      {diagram ? (
        <div
          aria-hidden
          className="w-full text-current [&_svg]:h-auto [&_svg]:w-full"
          dangerouslySetInnerHTML={{ __html: diagram }}
        />
      ) : null}
      <p className="text-sm leading-snug">{GLOSSARY[word]}</p>
    </div>
  )
}

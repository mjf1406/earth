import { describe, expect, it } from "vite-plus/test"

import { GLOSSARY, type GlossaryWord } from "./glossary"
import {
  GLOSSARY_DIAGRAM_FILES,
  GLOSSARY_DIAGRAMS,
  glossaryDiagram,
} from "./glossary-diagrams"

const educationSvgs = import.meta.glob("../../../public/education/*.svg", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>

function educationFileName(path: string): string {
  return path.split("/").at(-1) ?? path
}

describe("glossary diagrams", () => {
  it("maps each diagrammed glossary word to an existing education svg", () => {
    for (const [word, file] of Object.entries(GLOSSARY_DIAGRAM_FILES)) {
      expect(word in GLOSSARY).toBe(true)
      const match = Object.entries(educationSvgs).find(
        ([path]) => educationFileName(path) === file
      )
      expect(match, `${file} should exist in public/education`).toBeDefined()
      expect(GLOSSARY_DIAGRAMS[word as keyof typeof GLOSSARY_DIAGRAMS]).toBe(
        match?.[1]
      )
      expect(glossaryDiagram(word as GlossaryWord)).toBe(match?.[1])
    }
  })

  it("leaves glossary words without a diagram text-only", () => {
    const mapped = new Set(Object.keys(GLOSSARY_DIAGRAM_FILES))
    for (const word of Object.keys(GLOSSARY) as GlossaryWord[]) {
      if (!mapped.has(word)) {
        expect(glossaryDiagram(word)).toBeUndefined()
      }
    }
  })
})

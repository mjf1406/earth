import type { PangaeaPieceId } from "./pieces"

export type FossilId =
  | "glossopteris"
  | "mesosaurus"
  | "lystrosaurus"
  | "cynognathus"

export type FossilClue = {
  id: FossilId
  label: string
  pieceId: PangaeaPieceId
  lon: number
  lat: number
}

export const FOSSIL_LABELS: Record<FossilId, string> = {
  glossopteris: "Glossopteris",
  mesosaurus: "Mesosaurus",
  lystrosaurus: "Lystrosaurus",
  cynognathus: "Cynognathus",
}

/**
 * Present-day clue sites matching the USGS "Rejoined continents" figure
 * in This Dynamic Earth: Glossopteris on the southern continents, Mesosaurus
 * and Cynognathus on South America and Africa, Lystrosaurus on Africa, India,
 * and Antarctica.
 * https://pubs.usgs.gov/gip/dynamic/continents.html
 */
export const FOSSIL_CLUES: FossilClue[] = [
  {
    id: "glossopteris",
    label: "Glossopteris",
    pieceId: "south-america",
    lon: -52,
    lat: -24,
  },
  {
    id: "glossopteris",
    label: "Glossopteris",
    pieceId: "africa",
    lon: 27,
    lat: -26,
  },
  {
    id: "glossopteris",
    label: "Glossopteris",
    pieceId: "india",
    lon: 79,
    lat: 22,
  },
  {
    id: "glossopteris",
    label: "Glossopteris",
    pieceId: "antarctica",
    lon: 160,
    lat: -78,
  },
  {
    id: "glossopteris",
    label: "Glossopteris",
    pieceId: "australia",
    lon: 147,
    lat: -32,
  },
  {
    id: "mesosaurus",
    label: "Mesosaurus",
    pieceId: "south-america",
    lon: -51,
    lat: -28,
  },
  {
    id: "mesosaurus",
    label: "Mesosaurus",
    pieceId: "africa",
    lon: 18,
    lat: -23,
  },
  {
    id: "lystrosaurus",
    label: "Lystrosaurus",
    pieceId: "africa",
    lon: 26,
    lat: -30,
  },
  {
    id: "lystrosaurus",
    label: "Lystrosaurus",
    pieceId: "india",
    lon: 78,
    lat: 20,
  },
  {
    id: "lystrosaurus",
    label: "Lystrosaurus",
    pieceId: "antarctica",
    lon: 40,
    lat: -72,
  },
  {
    id: "cynognathus",
    label: "Cynognathus",
    pieceId: "south-america",
    lon: -66,
    lat: -34,
  },
  {
    id: "cynognathus",
    label: "Cynognathus",
    pieceId: "africa",
    lon: 25,
    lat: -31,
  },
]

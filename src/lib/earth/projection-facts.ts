import {
  CLASSROOM_PROJECTIONS,
  type ClassroomProjection,
  type ProjectionId,
} from "@/lib/earth/projections"

export type ProjectionFact = {
  id: ProjectionId
  who: string
  when: string
  why: string
  keeps: string
  changes: string
  source: {
    label: string
    href: string
  }
}

export const PROJECTION_FACTS: Record<ProjectionId, ProjectionFact> = {
  gnomonic: {
    id: "gnomonic",
    who: "Thales of Miletus is often named. Historians are not sure he really made this map.",
    when: "About 580 BC.",
    why: "People used it to chart the stars. Later, sailors used it because the shortest path on Earth is a straight line on this map.",
    keeps: "The shortest path between two places is a straight line.",
    changes:
      "Shapes, sizes, and distances stretch quickly away from the center. This map can show only part of Earth.",
    source: {
      label: "Gnomonic projection",
      href: "https://en.wikipedia.org/wiki/Gnomonic_projection",
    },
  },
  stereographic: {
    id: "stereographic",
    who: "Hipparchus is usually named. He may have used an older idea.",
    when: "About 150 BC.",
    why: "He needed a flat drawing of the round sky. Later, the same idea helped make the astrolabe, a tool for finding stars.",
    keeps:
      "Small shapes stay true, and circles on Earth stay circles on the map.",
    changes:
      "Places far from the center grow very large. A full Earth map is usually split into two halves.",
    source: {
      label: "Stereographic projection",
      href: "https://en.wikipedia.org/wiki/Stereographic_projection",
    },
  },
  "ortelius-oval": {
    id: "ortelius-oval",
    who: "Battista Agnese first used this oval. Abraham Ortelius made it famous.",
    when: "About 1540. Ortelius printed it in his atlas in 1570.",
    why: "Mapmakers wanted the whole world in one oval picture. The oval also left room around the edge for drawings and notes.",
    keeps: "The middle of the map stays fairly balanced.",
    changes:
      "This map is a compromise. It does not keep sizes true, and it does not keep shapes true.",
    source: {
      label: "Ortelius oval projection",
      href: "https://en.wikipedia.org/wiki/Ortelius_oval_projection",
    },
  },
  mercator: {
    id: "mercator",
    who: "Gerardus Mercator.",
    when: "1569.",
    why: "Sailors needed a map where a compass direction stays a straight line. North is straight up, and east is straight right.",
    keeps: "Compass directions stay true. Small shapes stay true.",
    changes:
      "Places far from the equator look much too big. Greenland can look as large as Africa.",
    source: {
      label: "Mercator projection",
      href: "https://en.wikipedia.org/wiki/Mercator_projection",
    },
  },
  "gauss-kruger": {
    id: "gauss-kruger",
    who: "Carl Friedrich Gauss. Johann Heinrich Louis Krüger later published the working formulas, so the map carries both names. Johann Heinrich Lambert had described a related round-Earth version in 1772.",
    when: "About 1822.",
    why: "Gauss was surveying the Kingdom of Hanover. He needed a map that kept local shapes true along a north-south strip.",
    keeps:
      "Small shapes stay true near the center line. This idea later helped make the UTM grid used on many modern maps.",
    changes:
      "Places far east or west of the center line stretch. A world map on this projection is usually cut into strips.",
    source: {
      label: "Transverse Mercator projection",
      href: "https://en.wikipedia.org/wiki/Transverse_Mercator_projection",
    },
  },
  "peirce-quincuncial": {
    id: "peirce-quincuncial",
    who: "Charles Sanders Peirce, working for the United States Coast Survey.",
    when: "1879.",
    why: "Weather and magnetism maps needed to show the whole Earth at once, with neighboring places still touching.",
    keeps: "Small shapes stay true. The whole Earth fits in one square.",
    changes:
      "The South Pole is split into the four corners. Sizes grow toward the edges.",
    source: {
      label: "Peirce quincuncial projection",
      href: "https://en.wikipedia.org/wiki/Peirce_quincuncial_projection",
    },
  },
  "van-der-grinten": {
    id: "van-der-grinten",
    who: "Alphons J. van der Grinten.",
    when: "He invented it in 1898 and patented it in 1904.",
    why: "He wanted a middle way between Mercator, which keeps shapes, and Mollweide, which keeps sizes. National Geographic used this round world map from 1922 to 1988.",
    keeps:
      "The world sits in one circle, with shapes that still look familiar.",
    changes:
      "It is a compromise. Polar lands stretch, and sizes are not fully true.",
    source: {
      label: "Van der Grinten projection",
      href: "https://en.wikipedia.org/wiki/Van_der_Grinten_projection",
    },
  },
  "boggs-eumorphic": {
    id: "boggs-eumorphic",
    who: "Samuel Whittemore Boggs. Oscar S. Adams worked out the mathematics.",
    when: "1929.",
    why: "Boggs wanted a world map with true sizes and better shapes than Mercator, so crowded lands in Asia and Africa would not look too small.",
    keeps: "Sizes stay true. He named it eumorphic, meaning good shape.",
    changes: "Shapes squash near the edges, especially far from the equator.",
    source: {
      label: "Boggs eumorphic projection",
      href: "https://en.wikipedia.org/wiki/Boggs_eumorphic_projection",
    },
  },
  "gall-peters": {
    id: "gall-peters",
    who: "James Gall invented it. Arno Peters later made the same map famous.",
    when: "Gall made it in 1855. Peters promoted it in 1973.",
    why: "People wanted a world map where every country keeps its true size, so lands near the equator would not look too small.",
    keeps: "Sizes stay true.",
    changes:
      "Shapes stretch, especially near the poles. Continents look taller than they really are.",
    source: {
      label: "Gall–Peters projection",
      href: "https://en.wikipedia.org/wiki/Gall%E2%80%93Peters_projection",
    },
  },
  "equal-earth": {
    id: "equal-earth",
    who: "Bojan Šavrič, Tom Patterson, and Bernhard Jenny.",
    when: "2018.",
    why: "Boston schools switched classroom maps to Gall-Peters, which keeps sizes but stretches shapes. These three made an equal-size map that looks rounder and more familiar.",
    keeps:
      "Sizes stay true. Africa looks larger than Greenland, as it really is.",
    changes: "Shapes squash, especially near the poles.",
    source: {
      label: "Equal Earth projection",
      href: "https://en.wikipedia.org/wiki/Equal_Earth_projection",
    },
  },
  "gott-goldberg-vanderbei": {
    id: "gott-goldberg-vanderbei",
    who: "J. Richard Gott, David Goldberg, and Robert J. Vanderbei.",
    when: "2021.",
    why: "They wanted a flat map with less overall stretching than one-piece world maps. Their answer is two round sides, like a phonograph record.",
    keeps:
      "Distances from each pole stay true. The two sides together show all of Earth.",
    changes:
      "You must flip the map to see the other half. The edge of each circle is the equator.",
    source: {
      label: "Gott, Goldberg and Vanderbei map",
      href: "https://en.wikipedia.org/wiki/Gott%E2%80%93Goldberg%E2%80%93Vanderbei_projection",
    },
  },
}

export const PROJECTION_TIMELINE: ClassroomProjection[] = [
  ...CLASSROOM_PROJECTIONS,
].sort((left, right) => yearValue(left.year) - yearValue(right.year))

export function projectionFact(id: ProjectionId): ProjectionFact {
  return PROJECTION_FACTS[id]
}

function yearValue(year: string): number {
  if (year.endsWith(" BC")) {
    return -Number(year.slice(0, -3))
  }
  return Number(year)
}

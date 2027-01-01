import { describe, expect, it } from "vite-plus/test"

import { continentSizeOrder } from "../continents"
import {
  CONTINENT_SIZE_CLICK_ORDER,
  CONTINENT_STEPS,
  CONTINENTS_SCREEN,
  CONTINENTS_WIZARD_STEP_COUNT,
  WRONG_CONTINENT_PIN,
} from "./continents-wizard"
import {
  EQUATOR_PRIME_MERIDIAN_GLOBE,
  EQUATOR_PRIME_MERIDIAN_STEPS,
  EQUATOR_PRIME_MERIDIAN_WIZARD_STEP_COUNT,
} from "./equator-prime-meridian-wizard"
import {
  DIRECTION_PIN_A,
  HEMISPHERE_STEPS,
  HEMISPHERES_GLOBE,
  HEMISPHERES_WIZARD_STEP_COUNT,
  hemisphereClickTarget,
} from "./hemispheres-wizard"
import {
  foundAccentLines,
  gridPointClick,
  latitudeLineClick,
  LATITUDE_LONGITUDE_GLOBE,
  LATITUDE_LONGITUDE_STEPS,
  LATITUDE_LONGITUDE_WIZARD_STEP_COUNT,
  longitudeLineClick,
  matchesGridClick,
  matchesTypedCoordinates,
  snapToGrid,
  TREASURE_TARGETS,
  wrongClickPinLabel,
} from "./latitude-longitude-wizard"
import {
  mapsClickTarget,
  MAPS_SCREEN,
  MAPS_STEPS,
  MAPS_WIZARD_STEP_COUNT,
} from "./maps-wizard"
import {
  DRIFT_SCREEN,
  DRIFT_STEPS,
  DRIFTING_CONTINENTS_WIZARD_STEP_COUNT,
} from "./drifting-continents-wizard"
import {
  EARTH_LAYERS_SCREEN,
  EARTH_LAYERS_STEPS,
  EARTH_LAYERS_WIZARD_STEP_COUNT,
} from "./earth-layers-wizard"
import {
  EARTHQUAKE_SCREEN,
  EARTHQUAKE_STEPS,
  EARTHQUAKES_WIZARD_STEP_COUNT,
} from "./earthquakes-wizard"
import {
  MOUNTAIN_SCREEN,
  MOUNTAIN_STEPS,
  MOUNTAINS_OCEAN_FLOOR_WIZARD_STEP_COUNT,
} from "./mountains-ocean-floor-wizard"
import {
  SEAFLOOR_SCREEN,
  SEAFLOOR_SPREADING_WIZARD_STEP_COUNT,
  SEAFLOOR_STEPS,
} from "./seafloor-spreading-wizard"
import {
  PLATE_SCREEN,
  PLATE_STEPS,
  TECTONIC_PLATES_WIZARD_STEP_COUNT,
} from "./tectonic-plates-wizard"
import {
  VOLCANO_SCREEN,
  VOLCANO_STEPS,
  VOLCANOES_WIZARD_STEP_COUNT,
} from "./volcanoes-wizard"
import {
  REAL_EARTH_SCREEN,
  REAL_EARTH_STEPS,
  REAL_EARTH_WIZARD_STEP_COUNT,
} from "./real-earth-wizard"
import {
  nextOceanInOrder,
  oceanIdFromLabel,
  OCEAN_STEPS,
  OCEANS_GLOBE,
  OCEANS_WIZARD_STEP_COUNT,
  WRONG_OCEAN_PIN,
} from "./oceans-wizard"
import { textOf, type LessonStep } from "./types"

const ALL_LESSONS: LessonStep[][] = [
  EQUATOR_PRIME_MERIDIAN_STEPS,
  HEMISPHERE_STEPS,
  CONTINENT_STEPS,
  OCEAN_STEPS,
  LATITUDE_LONGITUDE_STEPS,
  MAPS_STEPS,
  REAL_EARTH_STEPS,
  DRIFT_STEPS,
  EARTH_LAYERS_STEPS,
  SEAFLOOR_STEPS,
  PLATE_STEPS,
  EARTHQUAKE_STEPS,
  VOLCANO_STEPS,
  MOUNTAIN_STEPS,
]

function isQuizStep(step: LessonStep) {
  return (
    step.task.type === "click" ||
    step.task.type === "click-all" ||
    step.task.type === "click-order" ||
    step.task.type === "choice" ||
    step.task.type === "type-coordinates" ||
    step.task.type === "spin"
  )
}

describe("lesson wizards", () => {
  it("keeps contiguous step ids", () => {
    expect(EQUATOR_PRIME_MERIDIAN_STEPS).toHaveLength(
      EQUATOR_PRIME_MERIDIAN_WIZARD_STEP_COUNT
    )
    expect(HEMISPHERE_STEPS).toHaveLength(HEMISPHERES_WIZARD_STEP_COUNT)
    expect(OCEAN_STEPS).toHaveLength(OCEANS_WIZARD_STEP_COUNT)
    expect(CONTINENT_STEPS).toHaveLength(CONTINENTS_WIZARD_STEP_COUNT)
    expect(LATITUDE_LONGITUDE_STEPS).toHaveLength(
      LATITUDE_LONGITUDE_WIZARD_STEP_COUNT
    )
    expect(MAPS_STEPS).toHaveLength(MAPS_WIZARD_STEP_COUNT)
    expect(REAL_EARTH_STEPS).toHaveLength(REAL_EARTH_WIZARD_STEP_COUNT)
    expect(DRIFT_STEPS).toHaveLength(DRIFTING_CONTINENTS_WIZARD_STEP_COUNT)
    expect(EARTH_LAYERS_STEPS).toHaveLength(EARTH_LAYERS_WIZARD_STEP_COUNT)
    expect(SEAFLOOR_STEPS).toHaveLength(SEAFLOOR_SPREADING_WIZARD_STEP_COUNT)
    expect(PLATE_STEPS).toHaveLength(TECTONIC_PLATES_WIZARD_STEP_COUNT)
    expect(EARTHQUAKE_STEPS).toHaveLength(EARTHQUAKES_WIZARD_STEP_COUNT)
    expect(VOLCANO_STEPS).toHaveLength(VOLCANOES_WIZARD_STEP_COUNT)
    expect(MOUNTAIN_STEPS).toHaveLength(MOUNTAINS_OCEAN_FLOOR_WIZARD_STEP_COUNT)
    expect(CONTINENT_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
      22, 23, 24, 25, 26,
    ])
    expect(Object.keys(CONTINENTS_SCREEN).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
      22, 23, 24, 25, 26,
    ])
    expect(OCEAN_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ])
    expect(Object.keys(OCEANS_GLOBE).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ])
    expect(EQUATOR_PRIME_MERIDIAN_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ])
    expect(HEMISPHERE_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
    ])
    expect(Object.keys(HEMISPHERES_GLOBE).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
    ])
    expect(LATITUDE_LONGITUDE_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
      22, 23, 24,
    ])
    expect(Object.keys(LATITUDE_LONGITUDE_GLOBE).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
      22, 23, 24,
    ])
    expect(MAPS_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ])
    expect(Object.keys(MAPS_SCREEN).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ])
    expect(REAL_EARTH_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ])
    expect(Object.keys(REAL_EARTH_SCREEN).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ])
    expect(DRIFT_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ])
    expect(Object.keys(DRIFT_SCREEN).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ])
    expect(EARTH_LAYERS_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6,
    ])
    expect(Object.keys(EARTH_LAYERS_SCREEN).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6,
    ])
    expect(SEAFLOOR_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ])
    expect(Object.keys(SEAFLOOR_SCREEN).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ])
    expect(PLATE_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9,
    ])
    expect(Object.keys(PLATE_SCREEN).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9,
    ])
    expect(EARTHQUAKE_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ])
    expect(Object.keys(EARTHQUAKE_SCREEN).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ])
    expect(VOLCANO_STEPS.map((step) => step.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ])
    expect(Object.keys(VOLCANO_SCREEN).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ])
    expect(MOUNTAIN_STEPS.map((step) => step.id)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(Object.keys(MOUNTAIN_SCREEN).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ])
  })

  it("teaches the equator and prime meridian without latitude or longitude", () => {
    const lessonText = EQUATOR_PRIME_MERIDIAN_STEPS.map(textOf).join(" ")
    expect(lessonText).toContain("equator")
    expect(lessonText).toContain("prime meridian")
    expect(lessonText.toLowerCase()).not.toContain("latitude")
    expect(lessonText.toLowerCase()).not.toContain("longitude")
    expect(Object.keys(EQUATOR_PRIME_MERIDIAN_GLOBE).map(Number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ])
  })

  it("keeps hemispheres and cardinal directions out of the two-lines lesson", () => {
    const lessonText = [
      ...EQUATOR_PRIME_MERIDIAN_STEPS.map(textOf),
      ...EQUATOR_PRIME_MERIDIAN_STEPS.flatMap((step) => step.hints ?? []),
      ...EQUATOR_PRIME_MERIDIAN_STEPS.flatMap((step) =>
        step.task.type === "choice" ? step.task.options : []
      ),
    ]
      .join(" ")
      .toLowerCase()
    expect(lessonText).toContain("top half")
    expect(lessonText).toContain("bottom half")
    expect(lessonText).toContain("left half")
    expect(lessonText).toContain("right half")
    expect(lessonText).not.toContain("americas")
    const stepNine = EQUATOR_PRIME_MERIDIAN_STEPS[8]
    expect(stepNine?.task.type).toBe("choice")
    if (stepNine?.task.type === "choice") {
      expect(stepNine.task.options[0]).not.toBe(stepNine.task.answer)
    }
    for (const word of [
      "hemisphere",
      "northern",
      "southern",
      "eastern",
      "western",
      "north",
      "south",
      "east",
      "west",
    ]) {
      expect(lessonText).not.toContain(word)
    }
  })

  it("teaches the four directions before any hemisphere name", () => {
    const directionText = HEMISPHERE_STEPS.slice(0, 6)
      .map(textOf)
      .join(" ")
      .toLowerCase()
    expect(directionText).toContain("north")
    expect(directionText).toContain("south")
    expect(directionText).toContain("east")
    expect(directionText).toContain("west")
    expect(directionText).not.toContain("hemisphere")
    expect(textOf(HEMISPHERE_STEPS[6]!).toLowerCase()).toContain(
      "northern hemisphere"
    )
  })

  it("keeps continent and country names out of the hemispheres lesson", () => {
    const lessonText = [
      ...HEMISPHERE_STEPS.map(textOf),
      ...HEMISPHERE_STEPS.flatMap((step) => step.hints ?? []),
      ...HEMISPHERE_STEPS.flatMap((step) =>
        step.task.type === "choice" ? step.task.options : []
      ),
    ]
      .join(" ")
      .toLowerCase()
    for (const name of [
      "africa",
      "europe",
      "asia",
      "australia",
      "antarctica",
      "north america",
      "south america",
      "united states",
      "americas",
      "greenwich",
      "england",
    ]) {
      expect(lessonText).not.toContain(name)
    }
    for (const step of HEMISPHERE_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("accepts hemisphere clicks with a margin and across the 180° line", () => {
    expect(
      hemisphereClickTarget("north-of-a", {
        lat: DIRECTION_PIN_A.lat + 6,
        lon: DIRECTION_PIN_A.lon,
      })
    ).toBe(true)
    expect(
      hemisphereClickTarget("north-of-a", {
        lat: DIRECTION_PIN_A.lat + 2,
        lon: DIRECTION_PIN_A.lon,
      })
    ).toBe(false)
    expect(
      hemisphereClickTarget("west-of-a", {
        lat: DIRECTION_PIN_A.lat,
        lon: DIRECTION_PIN_A.lon - 8,
      })
    ).toBe(true)
    expect(
      hemisphereClickTarget("west-of-a", {
        lat: DIRECTION_PIN_A.lat,
        lon: DIRECTION_PIN_A.lon - 2,
      })
    ).toBe(false)
    expect(
      hemisphereClickTarget(
        "west-of-a",
        { lat: 8, lon: 175 },
        { lat: 8, lon: -170 }
      )
    ).toBe(true)
    expect(
      hemisphereClickTarget(
        "west-of-a",
        { lat: 8, lon: -160 },
        { lat: 8, lon: -170 }
      )
    ).toBe(false)
    expect(hemisphereClickTarget("south", { lat: -12, lon: 20 })).toBe(true)
    expect(hemisphereClickTarget("south", { lat: 12, lon: 20 })).toBe(false)
    expect(hemisphereClickTarget("east", { lat: 10, lon: 40 })).toBe(true)
    expect(hemisphereClickTarget("east", { lat: 10, lon: -40 })).toBe(false)
    expect(
      hemisphereClickTarget("south-and-west", { lat: -15, lon: -30 })
    ).toBe(true)
    expect(hemisphereClickTarget("south-and-west", { lat: -15, lon: 30 })).toBe(
      false
    )
    expect(hemisphereClickTarget("south-and-west", { lat: 15, lon: -30 })).toBe(
      false
    )
    expect(hemisphereClickTarget("north", { lat: 12, lon: 20 })).toBe(true)
    expect(hemisphereClickTarget("north", { lat: -12, lon: 20 })).toBe(false)
    expect(hemisphereClickTarget("north-and-east", { lat: 15, lon: 30 })).toBe(
      true
    )
    expect(hemisphereClickTarget("north-and-east", { lat: 15, lon: -30 })).toBe(
      false
    )
    expect(hemisphereClickTarget("north-and-east", { lat: -15, lon: 30 })).toBe(
      false
    )
  })

  it("gives every quiz step a hint", () => {
    for (const steps of ALL_LESSONS) {
      for (const step of steps) {
        if (!isQuizStep(step)) continue
        expect(step.hints?.length ?? 0).toBeGreaterThan(0)
      }
    }
  })

  it("asks students to find all five oceans and seven continents", () => {
    expect(OCEAN_STEPS.at(-1)?.task).toEqual({
      type: "click-all",
      targets: ["pacific", "atlantic", "indian", "southern", "arctic"],
    })
    expect(textOf(OCEAN_STEPS.at(-1)!).toLowerCase()).toContain(
      "largest to smallest"
    )
    expect(OCEANS_GLOBE[15]?.distinctOceanColors).toBe(true)
    expect(
      nextOceanInOrder(
        ["pacific", "atlantic", "indian", "southern", "arctic"],
        []
      )
    ).toBe("pacific")
    expect(
      nextOceanInOrder(
        ["pacific", "atlantic", "indian", "southern", "arctic"],
        ["pacific"]
      )
    ).toBe("atlantic")
    expect(CONTINENT_STEPS.at(-1)?.task).toEqual({
      type: "click-order",
      targets: [
        "asia",
        "africa",
        "north-america",
        "south-america",
        "antarctica",
        "europe",
        "australia",
      ],
    })
    expect(CONTINENT_SIZE_CLICK_ORDER).toEqual(continentSizeOrder("seven"))
    expect(textOf(CONTINENT_STEPS.at(-1)!).toLowerCase()).toContain(
      "largest to smallest"
    )
  })

  it("introduces each continent as a shape before the globe quiz", () => {
    const taught = [
      [2, 3, "africa"],
      [4, 5, "europe"],
      [6, 7, "asia"],
      [8, 9, "north-america"],
      [10, 11, "south-america"],
      [12, 13, "australia"],
      [14, 15, "antarctica"],
    ] as const
    for (const [teachId, quizId, continent] of taught) {
      expect(CONTINENTS_SCREEN[teachId]).toEqual({
        kind: "shapes",
        continents: [continent],
        labels: true,
        referenceLines: true,
      })
      expect(CONTINENT_STEPS[quizId - 1]?.task).toEqual({
        type: "click",
        target: continent,
      })
      expect(CONTINENTS_SCREEN[quizId]).toEqual({ kind: "globe" })
    }
    expect(CONTINENTS_SCREEN[1]).toEqual(CONTINENTS_SCREEN[16])
    expect(CONTINENTS_SCREEN[16]).toMatchObject({
      kind: "shapes",
      labels: true,
    })
    const named = [
      [19, "africa", "Africa"],
      [20, "north-america", "North America"],
      [21, "europe", "Europe"],
      [22, "australia", "Australia"],
      [23, "south-america", "South America"],
      [24, "antarctica", "Antarctica"],
      [25, "asia", "Asia"],
    ] as const
    for (const [stepId, continent, name] of named) {
      expect(CONTINENTS_SCREEN[stepId]).toEqual({
        kind: "shapes",
        continents: [continent],
        labels: false,
        referenceLines: false,
      })
      const step = CONTINENT_STEPS[stepId - 1]
      expect(textOf(step!).toLowerCase()).toContain(
        "what is the name of this continent?"
      )
      expect(step?.task.type).toBe("choice")
      if (step?.task.type === "choice") {
        expect(step.task.answer).toBe(name)
        expect(step.task.options).toHaveLength(7)
        expect(new Set(step.task.options).size).toBe(7)
      }
    }
  })

  it("pins a wrong continent on the size quiz", () => {
    expect(WRONG_CONTINENT_PIN.toLowerCase()).toContain("wrong continent")
  })

  it("mentions Oceania on the Australia step", () => {
    expect(textOf(CONTINENT_STEPS[11]!)).toContain(
      "Some people call this continent Oceania, not Australia."
    )
  })

  it("never lists a continents choice answer first", () => {
    for (const step of CONTINENT_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("teaches each ocean before asking students to click it", () => {
    const taught = [
      [3, 4, "pacific"],
      [5, 6, "atlantic"],
      [7, 8, "indian"],
      [9, 10, "southern"],
      [11, 12, "arctic"],
    ] as const
    for (const [teachId, quizId, ocean] of taught) {
      expect(OCEANS_GLOBE[teachId]?.taughtOcean).toBe(ocean)
      expect(OCEAN_STEPS[quizId - 1]?.task).toEqual({
        type: "click",
        target: ocean,
      })
    }
    expect(textOf(OCEAN_STEPS[0]!).toLowerCase()).toContain("connected")
    expect(textOf(OCEAN_STEPS[1]!).toLowerCase()).toContain("ocean water")
    expect(OCEANS_GLOBE[13]?.revealOcean).toBe("pacific")
    expect(OCEANS_GLOBE[14]?.revealOcean).toBe("arctic")
    expect(oceanIdFromLabel("Atlantic Ocean")).toBe("atlantic")
    expect(oceanIdFromLabel("Southern Ocean")).toBe("southern")
    expect(WRONG_OCEAN_PIN.toLowerCase()).toContain("wrong ocean")
  })

  it("teaches latitude and longitude on a 10° grid", () => {
    const lessonText = LATITUDE_LONGITUDE_STEPS.map(textOf).join(" ")
    expect(lessonText.toLowerCase()).toContain("latitude")
    expect(lessonText.toLowerCase()).toContain("longitude")
    expect(lessonText).toContain("10°")
    expect(LATITUDE_LONGITUDE_STEPS[3]?.task).toEqual({
      type: "click",
      target: "lat-30n",
    })
    expect(LATITUDE_LONGITUDE_STEPS[8]?.task).toEqual({
      type: "click",
      target: "lon-60e",
    })
    expect(LATITUDE_LONGITUDE_STEPS[20]?.task).toEqual({
      type: "click-order",
      targets: [...TREASURE_TARGETS],
    })
    expect(textOf(LATITUDE_LONGITUDE_STEPS[1]!)).toContain("flatitude")
    expect(textOf(LATITUDE_LONGITUDE_STEPS[1]!)).toContain("ladder")
    expect(textOf(LATITUDE_LONGITUDE_STEPS[6]!)).toContain("ladder")
    expect(LATITUDE_LONGITUDE_STEPS[21]?.task).toEqual({
      type: "type-coordinates",
      lat: -30,
      lon: 10,
    })
    expect(LATITUDE_LONGITUDE_STEPS[22]?.task).toEqual({
      type: "type-coordinates",
      lat: 40,
      lon: -70,
    })
    expect(LATITUDE_LONGITUDE_STEPS[23]?.task).toEqual({
      type: "type-coordinates",
      lat: 10,
      lon: 100,
    })
    for (const step of LATITUDE_LONGITUDE_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("accepts typed latitude and longitude with a number and a letter", () => {
    const target = { lat: -30, lon: 10 }
    expect(matchesTypedCoordinates("30 S", "10 E", target)).toBe(true)
    expect(matchesTypedCoordinates("30s", "10e", target)).toBe(true)
    expect(matchesTypedCoordinates("30° S", "10° E", target)).toBe(true)
    expect(matchesTypedCoordinates("30", "10 E", target)).toBe(false)
    expect(matchesTypedCoordinates("30 S", "10", target)).toBe(false)
    expect(matchesTypedCoordinates("30 N", "10 E", target)).toBe(false)
    expect(matchesTypedCoordinates("20 S", "10 E", target)).toBe(false)
    expect(matchesTypedCoordinates("10 E", "30 S", target)).toBe(false)
    expect(matchesTypedCoordinates("40 N", "70 W", { lat: 40, lon: -70 })).toBe(
      true
    )
  })

  it("matches latitude and longitude clicks within the lesson tolerances", () => {
    expect(latitudeLineClick(30, 30)).toBe(true)
    expect(latitudeLineClick(25, 30)).toBe(true)
    expect(latitudeLineClick(24.9, 30)).toBe(false)
    expect(latitudeLineClick(-20, -20)).toBe(true)
    expect(longitudeLineClick(60, 60)).toBe(true)
    expect(longitudeLineClick(55, 60)).toBe(true)
    expect(longitudeLineClick(54.9, 60)).toBe(false)
    expect(longitudeLineClick(-100, -100)).toBe(true)
    expect(longitudeLineClick(175, 180)).toBe(true)
    expect(longitudeLineClick(-175, 180)).toBe(true)
    expect(longitudeLineClick(170, 180)).toBe(false)
    expect(matchesGridClick("lat-30n", { lat: 32, lon: 8 })).toBe(true)
    expect(matchesGridClick("lat-30n", { lat: 20, lon: 8 })).toBe(false)
    expect(matchesGridClick("lon-100w", { lat: 12, lon: -97 })).toBe(true)
    expect(matchesGridClick("origin", { lat: 4, lon: -3 })).toBe(true)
    expect(matchesGridClick("origin", { lat: 6, lon: 0 })).toBe(false)
    expect(gridPointClick({ lat: 48, lon: 12 }, { lat: 50, lon: 10 })).toBe(
      true
    )
    expect(gridPointClick({ lat: 44, lon: 10 }, { lat: 50, lon: 10 })).toBe(
      false
    )
    expect(snapToGrid({ lat: 27, lon: 176 })).toEqual({ lat: 30, lon: 180 })
    expect(snapToGrid({ lat: -14, lon: -176 })).toEqual({
      lat: -10,
      lon: -180,
    })
    expect(wrongClickPinLabel({ lat: -27, lon: 62 })).toBe("You: 30° S, 60° E")
    expect(
      foundAccentLines(["lat-30n"], { latitudes: [], longitudes: [] })
    ).toEqual({ latitudes: [30], longitudes: [] })
  })

  it("teaches Mercator and Equal Earth as two map projections", () => {
    const lessonText = MAPS_STEPS.map(textOf).join(" ")
    expect(lessonText.toLowerCase()).toContain("globe")
    expect(lessonText.toLowerCase()).toContain("map projection")
    expect(lessonText).toContain("Mercator")
    expect(lessonText).toContain("Equal Earth")
    expect(lessonText).toContain("1569")
    expect(lessonText).toContain("2018")
    expect(lessonText.toLowerCase()).toContain("paper")
    expect(MAPS_SCREEN[1]?.kind).toBe("globe")
    expect(MAPS_SCREEN[4]?.kind).toBe("mercator")
    expect(MAPS_SCREEN[9]?.kind).toBe("equal-earth")
    expect(MAPS_SCREEN[6]?.circles).toBe(true)
    expect(MAPS_SCREEN[12]?.circles).toBe(true)
    expect(MAPS_STEPS[6]?.task).toEqual({ type: "click", target: "greenland" })
    expect(MAPS_STEPS[10]?.task).toEqual({ type: "click", target: "africa" })
    expect(
      mapsClickTarget("greenland", {
        countryName: "Greenland",
        continent: "north-america",
      })
    ).toBe(true)
    expect(
      mapsClickTarget("africa", { countryName: "Egypt", continent: "africa" })
    ).toBe(true)
    expect(
      mapsClickTarget("africa", {
        countryName: "Greenland",
        continent: "north-america",
      })
    ).toBe(false)
    for (const step of MAPS_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("teaches that a globe is a map and that Earth is an oblate spheroid", () => {
    const lessonText = REAL_EARTH_STEPS.map(textOf).join(" ")
    expect(lessonText.toLowerCase()).toContain("3d map")
    expect(lessonText.toLowerCase()).toContain("oblate spheroid")
    expect(lessonText).toContain("43 kilometers")
    expect(lessonText).toContain("Chimborazo")
    expect(lessonText).toContain("Everest")
    expect(lessonText).toContain("NASA")
    expect(lessonText).toContain("Blue Marble")
    expect(lessonText).toContain("1972")
    expect(REAL_EARTH_SCREEN[2]).toMatchObject({
      visual: "classroom",
      hideLinesOnSuccess: true,
    })
    expect(REAL_EARTH_SCREEN[3]).toMatchObject({
      visual: "classroom",
      showContinentColors: false,
      showLines: false,
    })
    expect(REAL_EARTH_SCREEN[5]).toMatchObject({
      visual: "model",
      shape: "exaggerated",
      squishLabel: true,
    })
    expect(REAL_EARTH_SCREEN[7]).toMatchObject({
      visual: "model",
      shape: "true",
    })
    expect(REAL_EARTH_SCREEN[9]).toMatchObject({
      visual: "model",
      look: "real",
      view: "day",
    })
    expect(REAL_EARTH_SCREEN[10]).toMatchObject({
      visual: "model",
      look: "real",
      view: "night",
    })
    expect(REAL_EARTH_SCREEN[11]).toEqual({ visual: "photo" })
    expect(REAL_EARTH_STEPS[1]?.task).toMatchObject({
      type: "choice",
      answer: "No",
    })
    expect(REAL_EARTH_STEPS[5]?.task).toMatchObject({
      type: "choice",
      answer: "Around the equator",
    })
    for (const step of REAL_EARTH_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("teaches Pangaea, fossils, and why people doubted Wegener", () => {
    const lessonText = DRIFT_STEPS.map(textOf).join(" ")
    expect(lessonText).toContain("Pangaea")
    expect(lessonText).toContain("Alfred Wegener")
    expect(lessonText).toContain("Mesosaurus")
    expect(lessonText).toContain("Lystrosaurus")
    expect(lessonText).toContain("Atlantic Ocean")
    expect(lessonText.toLowerCase()).not.toContain("tectonic plate")
    expect(lessonText).not.toContain("Himalayas")
    expect(DRIFT_SCREEN[4]?.ageMa).toBe(250)
    expect(DRIFT_SCREEN[9]?.ageMa).toBe(150)
    expect(DRIFT_SCREEN[10]?.ageMa).toBe(100)
    expect(DRIFT_SCREEN[11]?.showSlider).toBe(true)
    expect(DRIFT_STEPS[1]?.task).toMatchObject({
      type: "click",
      target: "africa",
    })
    expect(DRIFT_STEPS[6]?.task).toMatchObject({
      type: "click-all",
      targets: ["africa", "india", "antarctica"],
    })
    expect(textOf(DRIFT_STEPS[11]!).toLowerCase()).toContain(
      "could not explain"
    )
    for (const step of DRIFT_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("teaches Earth's layers from crust to core", () => {
    const lessonText = EARTH_LAYERS_STEPS.map(textOf).join(" ")
    expect(lessonText.toLowerCase()).toContain("crust")
    expect(lessonText.toLowerCase()).toContain("mantle")
    expect(lessonText.toLowerCase()).toContain("core")
    expect(lessonText.toLowerCase()).toContain("inner core")
    expect(lessonText.toLowerCase()).not.toContain("tectonic plate")
    expect(EARTH_LAYERS_SCREEN[1]).toEqual({
      visual: "diagram",
      diagram: "layers",
    })
    for (const step of EARTH_LAYERS_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("teaches seafloor spreading as the evidence Wegener lacked", () => {
    const lessonText = SEAFLOOR_STEPS.map(textOf).join(" ")
    expect(lessonText.toLowerCase()).toContain("mid-ocean ridge")
    expect(lessonText).toContain("Wegener")
    expect(lessonText.toLowerCase()).toContain("young")
    expect(SEAFLOOR_SCREEN[1]).toEqual({ visual: "diagram", diagram: "apart" })
    expect(SEAFLOOR_SCREEN[4]).toMatchObject({
      visual: "globe",
      showSeafloorAge: true,
    })
    expect(SEAFLOOR_STEPS[2]?.task).toMatchObject({
      type: "click",
      target: "atlantic-ridge",
    })
    expect(SEAFLOOR_STEPS[4]?.task).toMatchObject({
      type: "click",
      target: "young-floor",
    })
    expect(SEAFLOOR_STEPS[5]?.task).toMatchObject({
      type: "click",
      target: "old-floor",
    })
    for (const step of SEAFLOOR_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("teaches named plates and the three ways they meet", () => {
    const lessonText = PLATE_STEPS.map(textOf).join(" ")
    expect(lessonText.toLowerCase()).toContain("tectonic plate")
    expect(lessonText).toContain("Pacific Plate")
    expect(lessonText.toLowerCase()).not.toContain("ring of fire")
    expect(lessonText).not.toContain("Himalayas")
    expect(PLATE_SCREEN[6]).toEqual({ visual: "diagram", diagram: "meet" })
    expect(PLATE_STEPS[2]?.task).toMatchObject({
      type: "click",
      target: "pacific",
    })
    expect(PLATE_STEPS[3]?.task).toMatchObject({
      type: "click-all",
      targets: ["south-america", "africa"],
    })
    expect(PLATE_STEPS[6]?.task).toMatchObject({
      type: "click-all",
      targets: ["apart", "together", "slide"],
    })
    for (const step of PLATE_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("teaches earthquakes, faults, and the Ring of Fire", () => {
    const lessonText = EARTHQUAKE_STEPS.map(textOf).join(" ")
    expect(lessonText.toLowerCase()).toContain("earthquake")
    expect(lessonText).toContain("San Andreas Fault")
    expect(lessonText).toContain("Ring of Fire")
    expect(EARTHQUAKE_SCREEN[1]).toMatchObject({
      visual: "globe",
      showEarthquakes: true,
    })
    expect(EARTHQUAKE_SCREEN[3]).toEqual({
      visual: "diagram",
      diagram: "slide",
    })
    expect(EARTHQUAKE_STEPS[6]?.task).toMatchObject({
      type: "click",
      target: "ring-of-fire",
    })
    for (const step of EARTHQUAKE_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("teaches volcanoes at diving plates, ridges, and hotspots", () => {
    const lessonText = VOLCANO_STEPS.map(textOf).join(" ")
    expect(lessonText.toLowerCase()).toContain("volcano")
    expect(lessonText).toContain("Hawaii")
    expect(lessonText.toLowerCase()).toContain("hotspot")
    expect(VOLCANO_SCREEN[2]).toEqual({ visual: "diagram", diagram: "dive" })
    expect(VOLCANO_SCREEN[5]).toEqual({
      visual: "diagram",
      diagram: "hotspot",
    })
    expect(VOLCANO_STEPS[5]?.task).toMatchObject({
      type: "click",
      target: "hawaii",
    })
    for (const step of VOLCANO_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("teaches mountains, trenches, and mid-ocean ridges", () => {
    const lessonText = MOUNTAIN_STEPS.map(textOf).join(" ")
    expect(lessonText).toContain("Himalayas")
    expect(lessonText.toLowerCase()).toContain("trench")
    expect(lessonText.toLowerCase()).toContain("mid-ocean ridge")
    expect(MOUNTAIN_SCREEN[2]).toEqual({
      visual: "diagram",
      diagram: "collide",
    })
    expect(MOUNTAIN_STEPS[3]?.task).toMatchObject({
      type: "click",
      target: "mariana-trench",
    })
    expect(MOUNTAIN_STEPS[5]?.task).toMatchObject({
      type: "click",
      target: "atlantic-ridge",
    })
    for (const step of MOUNTAIN_STEPS) {
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })

  it("hides taught oceans on quiz steps and never lists a choice answer first", () => {
    for (const step of OCEAN_STEPS) {
      if (!isQuizStep(step)) continue
      expect(OCEANS_GLOBE[step.id]?.taughtOcean).toBeNull()
      if (step.task.type !== "choice") continue
      expect(step.task.options[0]).not.toBe(step.task.answer)
    }
  })
})

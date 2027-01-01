export const GLOSSARY = {
  equator:
    "The imaginary line around the middle of Earth. It is 0° latitude and splits Earth into north and south.",
  "prime meridian":
    "The imaginary line from the North Pole to the South Pole that marks 0° longitude. It runs through Greenwich, England.",
  latitude:
    "How far north or south a place is from the equator, measured in degrees.",
  longitude:
    "How far east or west a place is from the prime meridian, measured in degrees.",
  degree:
    "A unit for measuring angles and distance around Earth. The ° sign means degrees.",
  coordinates:
    "A pair of numbers that names a place. Latitude comes first, then longitude.",
  "tropic of cancer":
    "The imaginary line at about 23.5° north of the equator. It is the northern edge of the tropics.",
  "tropic of capricorn":
    "The imaginary line at about 23.5° south of the equator. It is the southern edge of the tropics.",
  "arctic circle":
    "The imaginary line at about 66.5° north. North of it, the sun can stay up or stay down all day.",
  "antarctic circle":
    "The imaginary line at about 66.5° south. South of it, the sun can stay up or stay down all day.",
  "international date line":
    "The imaginary line near 180° longitude. Crossing it changes the calendar date.",
  "time zone":
    "A region that keeps the same clock time. Classroom time zones are 15° of longitude wide, one hour apart.",
  hemisphere:
    "Half of Earth. The equator makes north and south halves. The prime meridian and the 180° line make east and west halves.",
  continent:
    "A very large area of land. People group continents in different ways. This app starts with seven: Africa, Antarctica, Asia, Australia, Europe, North America, and South America.",
  ocean: "A huge body of salt water. Earth has five named oceans.",
  "imaginary line":
    "A line people agreed to draw on maps and globes. You cannot see it on real Earth.",
  trench:
    "A long, narrow, very deep valley on the ocean floor. The deepest places in the oceans are in trenches.",
  "map projection":
    "A flat map of the round Earth. Every map projection has to stretch or squash something.",
  "oblate spheroid":
    "A ball that is slightly squished at the poles and a little wider around the middle. Earth is an oblate spheroid.",
  Pangaea:
    "The huge land where the continents were joined about 250 million years ago.",
  fossil: "The remains or traces of a living thing, kept in rock.",
  "tectonic plate":
    "A large slab of Earth's outer shell. Plates move slowly, and continents ride on them.",
  crust:
    "The thin outer layer of Earth. Continents and ocean floor are part of the crust.",
  mantle:
    "The thick layer of hot rock under the crust. Heat in the mantle helps plates move.",
  core: "The center of Earth. The outer core is melted metal. The inner core is solid metal.",
  hotspot:
    "A hot place in the mantle that can melt rock and build volcanoes, even in the middle of a plate.",
  "mid-ocean ridge":
    "A long underwater mountain chain where plates pull apart and new ocean floor forms.",
  "plate boundary":
    "The edge where two tectonic plates meet. Plates can move apart, come together, or slide past each other there.",
  fault:
    "A crack in Earth's crust where rocks on each side can slip past each other.",
  earthquake:
    "A sudden shaking of the ground, often when rocks slip along a fault.",
  volcano:
    "An opening in Earth's crust where melted rock, ash, and gas can come out.",
  "Ring of Fire":
    "The belt of earthquakes and volcanoes around the Pacific Ocean.",
  "sea level":
    "The average height of the ocean surface. Mountain height is often measured from sea level.",
  pole: "The North Pole or the South Pole. Earth spins around an axis that meets the surface at the poles.",
  "180° line":
    "The imaginary line on the opposite side of Earth from the prime meridian. It is 180° longitude.",
  "compass direction":
    "North, east, south, or west. A compass shows these directions.",
  scale:
    "How a map shrinks real distances. A scale bar shows how map distance matches real distance.",
  satellite:
    "A spacecraft that orbits Earth. Satellites can take pictures of Earth from space.",
} as const

export type GlossaryWord = keyof typeof GLOSSARY

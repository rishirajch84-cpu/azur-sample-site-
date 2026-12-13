import type { Vehicle } from "@/types/vehicle";

// Single source of truth for cards, detail pages, enquiry validation and the API.
// Do NOT add performance/range/price figures until real, approved data exists.
export const vehicles: readonly Vehicle[] = [
  {
    slug: "aura-one",
    name: "AURA One",
    tagline: "The first expression of AURA.",
    description: "AURA One is the founding model of the AURA collection, shaped around restraint, precision and electric engineering.",
    image: "/media/images/aura-one-hero.png",
    modelUrl: null,
    specifications: [],
  },
  {
    slug: "aura-gt",
    name: "AURA GT",
    tagline: "Grand touring, electrified.",
    description: "AURA GT carries the AURA design language into a long-distance grand tourer built for effortless motion.",
    image: "/media/images/aura-gt-coupe.png",
    modelUrl: null,
    specifications: [],
  },
];

export const getVehicles = () => vehicles;
export const getVehicleBySlug = (slug: string) => vehicles.find((v) => v.slug === slug);
export const isValidVehicleSlug = (slug: string) => vehicles.some((v) => v.slug === slug);

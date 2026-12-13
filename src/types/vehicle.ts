export interface Vehicle {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  /** Path to a .glb in /public/models. null until a real model is supplied. */
  modelUrl: string | null;
  /** Only verified, supplied specs belong here. Empty until real data exists. */
  specifications: { label: string; value: string }[];
}

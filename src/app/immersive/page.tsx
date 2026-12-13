import type { Metadata } from "next";
import Immersive from "@/components/immersive/Immersive";

export const metadata: Metadata = {
  title: "AURA — The Future, In Motion",
  description: "AURA is a luxury electric automotive marque. Explore AURA One and AURA GT in an immersive 3D experience.",
};

export default function ImmersivePage() {
  return (
    <main>
      <Immersive />
    </main>
  );
}

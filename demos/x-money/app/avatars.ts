import benji from "./avatars/benji.jpg"
import lina from "./avatars/lina.jpg"
import maya from "./avatars/maya.jpg"
import me from "./avatars/me.jpg"
import nikita from "./avatars/nikita.jpg"
import theo from "./avatars/theo.jpg"

/** Profile photos by display name. Invented contacts have generated faces. */
export const PHOTOS: Record<string, string> = {
  "Andrew Antoshkin": me,
  "Benji Taylor": benji,
  "Lina Ortiz": lina,
  "Maya Chen": maya,
  "Nikita Bier": nikita,
  "Theo Park": theo,
}

/** Stroke icons for merchants on the card. */
export const MERCHANTS: Record<string, string> = {
  Nopa: "M7 3v7a2 2 0 0 0 4 0V3M9 3v18M17 21V3c-2.200 1.200-3.200 3.600-3.200 7.500V14H17",
  "Blue Bottle Coffee": "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.500a2.500 2.500 0 0 1 0 5H16M8.500 3v3M12.500 3v3",
  Netflix: "M8 5.500v13l11-6.500z",
  "Alaska Airlines": "M3 13.500 21 5l-5.500 15-3.500-6.500zM12 13.500 21 5",
  "Hotel Zephyr": "M3 19V6M3 15h18v4M21 15v-2a4 4 0 0 0-4-4h-6v6M7 12.500h.01",
  "Vintage lamp": "M8 4h8l3 8H5zM12 12v7M8 20h8",
  "Camera strap": "M4 8h3.500L9 6h6l1.500 2H20v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
  "Used keyboard": "M3 7h18v10H3zM7 10.500h.01M11 10.500h.01M15 10.500h.01M8 14h8",
  "Desk chair": "M7 4h10v8H7zM5 15h14M12 15v4M8 20h8",
  Uber: "M5 16v3m14-3v3M4 16v-4l2-5h12l2 5v4zM4 12h16M7.500 14h.01M16.500 14h.01",
}

/** Anyone we have no picture of. */
export const SILHOUETTE = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.500 21c.6-4 3.600-6 7.500-6s6.900 2 7.500 6"

import airbnb from "./logos/airbnb.png"
import alaska from "./logos/alaska.png"
import amazon from "./logos/amazon.png"
import apple from "./logos/apple.png"
import bluebottle from "./logos/bluebottle.png"
import lyft from "./logos/lyft.svg"
import netflix from "./logos/netflix.svg"
import nopa from "./logos/nopa.png"
import shell from "./logos/shell.svg"
import spotify from "./logos/spotify.svg"
import starbucks from "./logos/starbucks.png"
import target from "./logos/target.svg"
import uber from "./logos/uber.png"
import wholefoods from "./logos/wholefoods.png"
import youtube from "./logos/youtube.svg"

export type Logo = { src: string; bg: string; fit: "cover" | "contain" }

/** Official brand marks, kept as downloaded files rather than redrawn glyphs. */
export const LOGOS: Record<string, Logo> = {
  Starbucks: { src: starbucks, bg: "#00704a", fit: "cover" },
  Spotify: { src: spotify, bg: "#000", fit: "cover" },
  Apple: { src: apple, bg: "#f5f5f7", fit: "cover" },
  Netflix: { src: netflix, bg: "#000", fit: "contain" },
  YouTube: { src: youtube, bg: "#fff", fit: "contain" },
  Airbnb: { src: airbnb, bg: "#ff5a5f", fit: "cover" },
  Shell: { src: shell, bg: "#fff", fit: "contain" },
  "Whole Foods": { src: wholefoods, bg: "#000", fit: "cover" },
  Uber: { src: uber, bg: "#000", fit: "cover" },
  Lyft: { src: lyft, bg: "#fff", fit: "contain" },
  Amazon: { src: amazon, bg: "#fff", fit: "contain" },
  Target: { src: target, bg: "#fff", fit: "contain" },
  "Alaska Airlines": { src: alaska, bg: "#01426a", fit: "cover" },
  Nopa: { src: nopa, bg: "#111", fit: "contain" },
  "Blue Bottle Coffee": { src: bluebottle, bg: "#000", fit: "contain" },
}

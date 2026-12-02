// Free font library (SIL OFL 1.1 or Apache 2.0: free for commercial use). Files live in public/fonts.
// A plan can name a font by id ("anton"), by name ("Bebas Neue") or by file ("Anton.ttf").
// Brand fonts (.pixelpop/assets/fonts) are copied into public/fonts by render.mjs and used by file name.
// Ported from tipografia-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
export type CatalogFont = { id: string; name: string; file: string; group: string; use: string };

export const CATALOG: CatalogFont[] = [
  // Impact: headlines, hooks, strong captions
  { id: "anton", name: "Anton", file: "Anton.ttf", group: "Impact", use: "Tall condensed headlines" },
  { id: "bebas-neue", name: "Bebas Neue", file: "BebasNeue.ttf", group: "Impact", use: "Clean all-caps, very legible" },
  { id: "montserrat", name: "Montserrat Black", file: "Montserrat-Black.ttf", group: "Impact", use: "Modern and heavy, all-rounder" },
  { id: "montserrat-extrabold", name: "Montserrat ExtraBold", file: "Montserrat-ExtraBold.ttf", group: "Impact", use: "Montserrat a bit lighter, for body text" },
  { id: "archivo-black", name: "Archivo Black", file: "ArchivoBlack.ttf", group: "Impact", use: "Heavy and wide, lots of presence" },
  { id: "oswald", name: "Oswald", file: "Oswald.ttf", group: "Impact", use: "Condensed, poster style" },
  { id: "league-gothic", name: "League Gothic", file: "LeagueGothic.ttf", group: "Impact", use: "Very tall and narrow, editorial" },
  { id: "barlow-condensed", name: "Barlow Condensed", file: "BarlowCondensed.ttf", group: "Impact", use: "Sporty condensed" },
  // Modern: comfortable captions, brands and tech
  { id: "inter", name: "Inter", file: "Inter.ttf", group: "Modern", use: "Neutral and very legible" },
  { id: "inter-medium", name: "Inter Medium", file: "InterMedium.ttf", group: "Modern", use: "Thinner Inter, for minimal styles" },
  { id: "poppins", name: "Poppins", file: "Poppins.ttf", group: "Modern", use: "Round and friendly" },
  { id: "poppins-medium", name: "Poppins Medium", file: "PoppinsMedium.ttf", group: "Modern", use: "Thinner Poppins" },
  { id: "dm-sans", name: "DM Sans", file: "DMSans.ttf", group: "Modern", use: "Geometric and compact" },
  { id: "manrope", name: "Manrope", file: "Manrope.ttf", group: "Modern", use: "Modern, startup feel" },
  { id: "space-grotesk", name: "Space Grotesk", file: "SpaceGrotesk.ttf", group: "Modern", use: "Techy with character" },
  { id: "outfit", name: "Outfit", file: "Outfit.ttf", group: "Modern", use: "Clean geometric" },
  { id: "sora", name: "Sora", file: "Sora.ttf", group: "Modern", use: "Wide and modern" },
  // Elegant: beauty, fashion, food, luxury
  { id: "playfair", name: "Playfair Display", file: "PlayfairDisplay.ttf", group: "Elegant", use: "Magazine serif" },
  { id: "playfair-italic", name: "Playfair Italic", file: "PlayfairDisplayItalic.ttf", group: "Elegant", use: "Elegant italic for highlights" },
  { id: "dm-serif", name: "DM Serif Display", file: "DMSerifDisplay.ttf", group: "Elegant", use: "High-contrast serif" },
  { id: "cormorant", name: "Cormorant Garamond", file: "CormorantGaramond.ttf", group: "Elegant", use: "Classic and delicate" },
  { id: "fraunces", name: "Fraunces", file: "Fraunces.ttf", group: "Elegant", use: "Soft, warm serif" },
  { id: "bodoni", name: "Bodoni Moda", file: "BodoniModa.ttf", group: "Elegant", use: "Fashion and luxury" },
  { id: "cinzel", name: "Cinzel", file: "Cinzel.ttf", group: "Elegant", use: "Roman capitals, premium" },
  { id: "italiana", name: "Italiana", file: "Italiana.ttf", group: "Elegant", use: "Thin and sophisticated" },
  // Handwritten: notes, closeness, beauty, food
  { id: "caveat", name: "Caveat", file: "Caveat.ttf", group: "Handwritten", use: "Natural handwriting" },
  { id: "pacifico", name: "Pacifico", file: "Pacifico.ttf", group: "Handwritten", use: "Retro surf script" },
  { id: "dancing-script", name: "Dancing Script", file: "DancingScript.ttf", group: "Handwritten", use: "Cheerful cursive" },
  { id: "permanent-marker", name: "Permanent Marker", file: "PermanentMarker.ttf", group: "Handwritten", use: "Thick marker" },
  { id: "great-vibes", name: "Great Vibes", file: "GreatVibes.ttf", group: "Handwritten", use: "Fine calligraphy, weddings and beauty" },
  { id: "kalam", name: "Kalam", file: "Kalam.ttf", group: "Handwritten", use: "Notebook notes" },
  { id: "shadows-into-light", name: "Shadows Into Light", file: "ShadowsIntoLight.ttf", group: "Handwritten", use: "Light pencil" },
  // Fun: kids, food, games, humor
  { id: "bangers", name: "Bangers", file: "Bangers.ttf", group: "Fun", use: "Comic book" },
  { id: "luckiest-guy", name: "Luckiest Guy", file: "LuckiestGuy.ttf", group: "Fun", use: "Thick and cartoony" },
  { id: "fredoka", name: "Fredoka", file: "Fredoka.ttf", group: "Fun", use: "Round and cute" },
  { id: "lilita-one", name: "Lilita One", file: "LilitaOne.ttf", group: "Fun", use: "Heavy and friendly" },
  { id: "chewy", name: "Chewy", file: "Chewy.ttf", group: "Fun", use: "Soft, candy-like" },
  { id: "bowlby-one", name: "Bowlby One", file: "BowlbyOne.ttf", group: "Fun", use: "Extra heavy, great for 3D" },
  // Retro and tech
  { id: "press-start", name: "Press Start 2P", file: "PressStart2P.ttf", group: "Retro & tech", use: "Video game pixels" },
  { id: "vt323", name: "VT323", file: "VT323.ttf", group: "Retro & tech", use: "Terminal and typewriter" },
  { id: "righteous", name: "Righteous", file: "Righteous.ttf", group: "Retro & tech", use: "70s retro" },
  { id: "monoton", name: "Monoton", file: "Monoton.ttf", group: "Retro & tech", use: "Neon signs (titles only)" },
  { id: "orbitron", name: "Orbitron", file: "Orbitron.ttf", group: "Retro & tech", use: "Futuristic" },
  { id: "rubik-mono", name: "Rubik Mono One", file: "RubikMonoOne.ttf", group: "Retro & tech", use: "Heavy monospace" },
];

const norm = (s: string) => s.toLowerCase().replace(/\.(ttf|otf|woff2?)$/, "").replace(/[^a-z0-9]/g, "");
// Turns an id, a name or a file into the file name inside public/fonts.
export const fontFile = (v: string): string => {
  const n = norm(v);
  const c = CATALOG.find((x) => norm(x.id) === n || norm(x.name) === n || norm(x.file) === n);
  if (c) return c.file;
  return /\.(ttf|otf|woff2?)$/i.test(v) ? v : "Montserrat-Black.ttf";
};

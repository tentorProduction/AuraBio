/** Ready-made profile pictures, drawn for AuraBio. Files are in public/pfp. */
export const PFPS = [
  { title: "Animals", ids: ["cat", "fox", "wolf", "bunny", "owl", "bear", "panda", "dragon"] },
  { title: "Characters", ids: ["hood", "ghost", "astronaut", "robot", "skull", "oni", "ninja", "witch"] },
  { title: "Scenes", ids: ["eclipse", "saturn", "peaks", "lake", "wave", "blossom", "neon-city", "storm"] },
];

export const pfpUrl = (id: string) => `/pfp/${id}.webp`;

const URLS = new Set(PFPS.flatMap((group) => group.ids.map(pfpUrl)));

export const isPfpUrl = (url: string | null | undefined) => Boolean(url && URLS.has(url));

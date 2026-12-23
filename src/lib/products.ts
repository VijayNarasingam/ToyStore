export type CategoryId =
  | "educational"
  | "outdoor"
  | "puzzles"
  | "plush"
  | "rc"
  | "board-games";

export type ProductArtKind =
  | "blocks"
  | "lab"
  | "microscope"
  | "racer"
  | "copter"
  | "bunny"
  | "dino"
  | "puzzle"
  | "maze"
  | "hopper"
  | "kite"
  | "watering"
  | "cards"
  | "llama"
  | "doodle";

export type CategoryIcon =
  | "flask"
  | "sun"
  | "puzzle"
  | "heart"
  | "gamepad"
  | "dice";

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  tint: string;
  accent: string;
  icon: CategoryIcon;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: CategoryId;
  ageRange: string;
  rating: number;
  reviewCount: number;
  description: string;
  stock: number;
  badge?: string;
  art: ProductArtKind;
  image: string;
  tint: string;
}

export const CATEGORIES: readonly Category[] = [
  {
    id: "educational",
    name: "Educational",
    tagline: "Curious minds, messy hands.",
    tint: "#FFE7A3",
    accent: "#FFB800",
    icon: "flask",
  },
  {
    id: "outdoor",
    name: "Outdoor",
    tagline: "Big energy, fresh air.",
    tint: "#C7F1DF",
    accent: "#18B58A",
    icon: "sun",
  },
  {
    id: "puzzles",
    name: "Puzzles",
    tagline: "One more piece. Then bed.",
    tint: "#FFD9E4",
    accent: "#FF6B9A",
    icon: "puzzle",
  },
  {
    id: "plush",
    name: "Plush",
    tagline: "Soft enough to snooze on.",
    tint: "#FFD5C7",
    accent: "#FF6B3D",
    icon: "heart",
  },
  {
    id: "rc",
    name: "RC & ride-ons",
    tagline: "Tiny motors, huge zoom.",
    tint: "#C9D3FF",
    accent: "#3155F5",
    icon: "gamepad",
  },
  {
    id: "board-games",
    name: "Board games",
    tagline: "Pass the snacks and the dice.",
    tint: "#E9DDFF",
    accent: "#8B6CF6",
    icon: "dice",
  },
];

export const PRODUCTS: readonly Product[] = [
  {
    id: "starlight-story-blocks",
    name: "Starlight Story Blocks",
    price: 899,
    category: "educational",
    ageRange: "3–6 yrs",
    rating: 4.8,
    reviewCount: 214,
    description:
      "Glow-in-the-dark alphabet blocks that stack into silly stories. Includes 26 letters, 8 picture tiles and a cotton drawstring bag.",
    stock: 24,
    badge: "Bestseller",
    art: "blocks",
    image: "/products/starlight-story-blocks.webp",
    tint: "#FFE7A3",
  },
  {
    id: "tiny-scientist-lab-kit",
    name: "Tiny Scientist Lab Kit",
    price: 1299,
    category: "educational",
    ageRange: "6–10 yrs",
    rating: 4.7,
    reviewCount: 96,
    description:
      "Twelve safe, fizzing experiments with a fold-out lab mat, goggles and an illustrated step-by-step guide.",
    stock: 14,
    badge: "STEM pick",
    art: "lab",
    image: "/products/tiny-scientist-lab-kit.webp",
    tint: "#BFE9FF",
  },
  {
    id: "bumble-mini-microscope",
    name: "Bumble Mini Microscope",
    price: 1149,
    category: "educational",
    ageRange: "7–12 yrs",
    rating: 4.6,
    reviewCount: 61,
    description:
      "A pocket-sized microscope with 30× zoom, a clip-on LED light and a tray for leaves, fabric and tiny treasures.",
    stock: 9,
    art: "microscope",
    image: "/products/bumble-mini-microscope.webp",
    tint: "#D8F3C4",
  },
  {
    id: "comet-crunch-racer",
    name: "Comet Crunch Racer",
    price: 1999,
    category: "rc",
    ageRange: "6+ yrs",
    rating: 4.9,
    reviewCount: 188,
    description:
      "A palm-sized remote-control car with turbo mode, soft rubber tyres and a 25-minute run time per charge. Controller included.",
    stock: 18,
    badge: "Bestseller",
    art: "racer",
    image: "/products/comet-crunch-racer.webp",
    tint: "#C9D3FF",
  },
  {
    id: "skyhop-stunt-copter",
    name: "Skyhop Stunt Copter",
    price: 2299,
    category: "rc",
    ageRange: "8+ yrs",
    rating: 4.5,
    reviewCount: 54,
    description:
      "An auto-hover mini helicopter with one-button take-off, LED lights and a protective propeller guard.",
    stock: 7,
    art: "copter",
    image: "/products/skyhop-stunt-copter.webp",
    tint: "#FFD5C7",
  },
  {
    id: "cloudhop-bunny",
    name: "Cloudhop Bunny",
    price: 749,
    category: "plush",
    ageRange: "0+ yrs",
    rating: 4.9,
    reviewCount: 241,
    description:
      "A marshmallow-soft bunny with floppy ears, a lavender bow and stitched eyes. Machine washable and made for daily cuddles.",
    stock: 31,
    badge: "Bestseller",
    art: "bunny",
    image: "/products/cloudhop-bunny.webp",
    tint: "#FFD9E4",
  },
  {
    id: "dino-daydream-pillow",
    name: "Dino Daydream Pillow",
    price: 999,
    category: "plush",
    ageRange: "3+ yrs",
    rating: 4.8,
    reviewCount: 132,
    description:
      "A huggable brontosaurus pillow with a velvety belly. Perfect for story time, sofa forts and long car rides.",
    stock: 16,
    badge: "New",
    art: "dino",
    image: "/products/dino-daydream-pillow.webp",
    tint: "#C7F1DF",
  },
  {
    id: "wildwood-treetop-trail",
    name: "Wildwood Treetop Trail",
    price: 649,
    category: "puzzles",
    ageRange: "5+ yrs",
    rating: 4.7,
    reviewCount: 87,
    description:
      "A shaped 48-piece forest puzzle packed with hidden friends, from a sleepy owl to a skateboarding squirrel.",
    stock: 27,
    art: "puzzle",
    image: "/products/wildwood-treetop-trail.webp",
    tint: "#FFE7A3",
  },
  {
    id: "moonlight-map-maze",
    name: "Moonlight Map Maze",
    price: 549,
    category: "puzzles",
    ageRange: "7+ yrs",
    rating: 4.4,
    reviewCount: 43,
    description:
      "A magnetic marble maze with 40 challenges, from easy warm-ups to properly puzzling dead ends.",
    stock: 12,
    art: "maze",
    image: "/products/moonlight-map-maze.webp",
    tint: "#C9D3FF",
  },
  {
    id: "bounce-buddy-hopper",
    name: "Bounce Buddy Hopper",
    price: 1099,
    category: "outdoor",
    ageRange: "5+ yrs",
    rating: 4.6,
    reviewCount: 73,
    description:
      "A bouncy hopper ball with an easy-grip handle and a puncture-resistant shell. Pump included.",
    stock: 22,
    art: "hopper",
    image: "/products/bounce-buddy-hopper.webp",
    tint: "#C7F1DF",
  },
  {
    id: "sunburst-delta-kite",
    name: "Sunburst Delta Kite",
    price: 499,
    category: "outdoor",
    ageRange: "6+ yrs",
    rating: 4.5,
    reviewCount: 65,
    description:
      "A bright delta kite that lifts off in a light breeze. Comes with 80 metres of line and a winding handle.",
    stock: 35,
    badge: "Under ₹500",
    art: "kite",
    image: "/products/sunburst-delta-kite.webp",
    tint: "#FFE7A3",
  },
  {
    id: "garden-sprouts-watering-set",
    name: "Garden Sprouts Watering Set",
    price: 699,
    category: "outdoor",
    ageRange: "3+ yrs",
    rating: 4.7,
    reviewCount: 58,
    description:
      "A chunky metal watering can with three easy-grow seed pots, soil discs and a vegetable marker set.",
    stock: 19,
    badge: "New",
    art: "watering",
    image: "/products/garden-sprouts-watering-set.webp",
    tint: "#C7F1DF",
  },
  {
    id: "picnic-panic",
    name: "Picnic Panic",
    price: 799,
    category: "board-games",
    ageRange: "8+ yrs",
    rating: 4.8,
    reviewCount: 156,
    description:
      "A fast card game about saving your sandwich from hungry ants. Match, swap and shout “Picnic panic!” to win. 2–6 players.",
    stock: 15,
    badge: "Bestseller",
    art: "cards",
    image: "/products/picnic-panic.webp",
    tint: "#FFD5C7",
  },
  {
    id: "laughing-llama",
    name: "Laughing Llama",
    price: 899,
    category: "board-games",
    ageRange: "6+ yrs",
    rating: 4.7,
    reviewCount: 109,
    description:
      "The wobbly stacking game where one wrong block brings the llama tumbling down. 2–4 players, about 15 minutes.",
    stock: 11,
    art: "llama",
    image: "/products/laughing-llama.webp",
    tint: "#FFD9E4",
  },
  {
    id: "doodle-dash",
    name: "Doodle Dash",
    price: 599,
    category: "board-games",
    ageRange: "7+ yrs",
    rating: 4.6,
    reviewCount: 84,
    description:
      "Draw it, guess it, blame the timer. A 20-minute party game with 200 ridiculous prompts. 3–8 players.",
    stock: 20,
    art: "doodle",
    image: "/products/doodle-dash.webp",
    tint: "#D8F3C4",
  },
];

export const FEATURED_IDS: readonly string[] = [
  "cloudhop-bunny",
  "comet-crunch-racer",
  "wildwood-treetop-trail",
  "garden-sprouts-watering-set",
];

export const BESTSELLER_IDS: readonly string[] = [
  "cloudhop-bunny",
  "starlight-story-blocks",
  "comet-crunch-racer",
  "picnic-panic",
];

export function formatINR(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  const digits = Math.abs(rounded).toString();
  return `${sign}₹${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((category) => category.id === id) ?? CATEGORIES[0];
}

export function getCategoryCount(categoryId: CategoryId): number {
  return PRODUCTS.filter((product) => product.category === categoryId).length;
}

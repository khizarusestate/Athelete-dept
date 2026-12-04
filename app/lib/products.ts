export type StoreProduct = {
  slug: string;
  tag: string;
  name: string;
  category: "Cricket" | "Football" | "Hockey";
  detail: string;
  price: number;
  oldPrice?: number;
  image: string;
  description: string;
  specs: { label: string; value: string }[];
  inStock: boolean;
};

const unsplash = (id: string, width = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=88`;

export const products: StoreProduct[] = [
  {
    slug: "pro-series-bat",
    tag: "Best seller",
    name: "Pro Series Bat",
    category: "Cricket",
    detail: "English willow · Premium grade",
    price: 28500,
    oldPrice: 32000,
    image: unsplash("1624880357913-a8539238245b"),
    description: "A balanced cricket bat built for confident stroke play, with a comfortable handle and a clean pick-up feel.",
    specs: [{ label: "Category", value: "Cricket" }, { label: "Material", value: "English willow" }, { label: "Use", value: "Club and practice" }],
    inStock: true,
  },
  {
    slug: "elite-match-ball",
    tag: "New arrival",
    name: "Elite Match Ball",
    category: "Football",
    detail: "Size 5 · Match play",
    price: 8900,
    image: unsplash("1614632537423-1e6c2e7e0cc3"),
    description: "A match-inspired football designed for reliable touch and control across training sessions and competitive play.",
    specs: [{ label: "Category", value: "Football" }, { label: "Size", value: "5" }, { label: "Use", value: "Training and match play" }],
    inStock: true,
  },
  {
    slug: "carbon-edge-stick",
    tag: "Athlete pick",
    name: "Carbon Edge Stick",
    category: "Hockey",
    detail: "90% carbon · Performance stick",
    price: 19500,
    image: "https://www.fih.hockey/static-assets/waf-images/64/79/75/1-1/TPqhUFHVv9.jpg?v=5.29&w=1024",
    description: "A performance-focused hockey stick for players looking for a responsive feel and confident control.",
    specs: [{ label: "Category", value: "Hockey" }, { label: "Construction", value: "90% carbon" }, { label: "Use", value: "Training and competition" }],
    inStock: true,
  },
  {
    slug: "pro-grip-gloves",
    tag: "Limited drop",
    name: "Pro Grip Gloves",
    category: "Cricket",
    detail: "Batting · Secure grip",
    price: 4200,
    oldPrice: 4800,
    image: unsplash("1517466787929-bc90951d0974"),
    description: "Comfortable batting gloves with a secure grip and protective feel for long sessions at the crease.",
    specs: [{ label: "Category", value: "Cricket" }, { label: "Type", value: "Batting gloves" }, { label: "Use", value: "Practice and matches" }],
    inStock: true,
  },
];

export const formatPrice = (price: number) =>
  `Rs. ${price.toLocaleString("en-PK")}`;

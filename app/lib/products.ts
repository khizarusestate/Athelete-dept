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

export const products: StoreProduct[] = [];

export const formatPrice = (price: number) =>
  `Rs. ${price.toLocaleString("en-PK")}`;

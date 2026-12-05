export interface StoreCategory {
  id: string;
  name: string;
  nameBn?: string;
  slug: string;
  image?: string;
  bannerImage?: string;
  headline?: string;
  headlineBn?: string;
  tagline?: string;
  taglineBn?: string;
  parentId?: string;
  itemCount?: number;
}

export const DEFAULT_CATEGORIES: StoreCategory[] = [
  {
    id: "cat-toys",
    name: "Learning Toys & Books",
    slug: "learning-toys",
    image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-clothing",
    name: "Baby Clothing & Swaddles",
    slug: "baby-clothing",
    image: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-feeding",
    name: "Feeding & Mother Care",
    slug: "feeding-nursing",
    image: "https://arialkha.com/assets/images/product/thumbnail/2026/Oct/17922430179696.webp",
  },
  {
    id: "cat-bath",
    name: "Bath, Skincare & Grooming",
    slug: "bath-skincare",
    image: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-sleep",
    name: "Bedding, Kantha & Kids Home",
    slug: "sleep-bedding",
    image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=600&q=80",
  },
];

export function parseCategories(stored?: string | null): StoreCategory[] {
  if (stored === undefined || stored === null) return [];
  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (e) {
    // fallback
  }
  return [];
}

export type ProductCategory = "gaming-gear" | "top-up";

export interface ShopProduct {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface StoreSummary {
  totalProducts: number;
  gamingGearCount: number;
  topUpCount: number;
  totalStock: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
}

export interface ShopOrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
  product?: {
    name: string;
    image_url: string | null;
  } | null;
}

export interface ShopOrder {
  id: string;
  customer_name: string;
  status: string;
  total_amount: number;
  created_at: string;
  items: ShopOrderItem[];
}

export interface CartEntry {
  product: ShopProduct;
  quantity: number;
}

export function inferProductCategory(
  product: Pick<ShopProduct, "slug" | "name">
): ProductCategory {
  const haystack = `${product.slug} ${product.name}`.toLowerCase();
  if (
    haystack.startsWith("topup-") ||
    haystack.includes("top up") ||
    haystack.includes("topup") ||
    haystack.includes("valorant") ||
    haystack.includes("diamond") ||
    haystack.includes("steam wallet") ||
    haystack.includes("voucher") ||
    haystack.includes("robux") ||
    haystack.includes("genesis")
  ) {
    return "top-up";
  }
  return "gaming-gear";
}

export const CATEGORY_LABEL: Record<ProductCategory, string> = {
  "gaming-gear": "Alat Gaming",
  "top-up": "Top Up Game",
};

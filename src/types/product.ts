export interface ProductVariant {
  id: number;
  product_id: number;
  title: string;
  price: string;
  inventory_quantity?: number;
}

export interface ProductImage {
  id: number;
  product_id: number;
  src: string;
}

export interface Product {
  id: number;
  title: string;
  variants: ProductVariant[];
  image: ProductImage | null;
}

export interface SelectedVariant {
  id: number;
  productId: number;
  title: string;
  price: string;
  discount?: number;
  discountType: 'flat' | 'percentage';
}

export interface SelectedProduct {
  id: string; // unique identifier for the list item
  productId: number;
  title: string;
  image: string | null;
  variants: SelectedVariant[];
  showVariants: boolean;
  discount?: number;
  discountType: 'flat' | 'percentage';
}

export interface ApiResponse {
  page: number;
  limit: number;
  total: number;
  products: Product[];
}

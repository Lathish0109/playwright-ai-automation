import { expect, type APIRequestContext } from '@playwright/test';
import { requestWithRetry } from '../utils/rateLimit';

export interface Variant {
  id: number;
  title: string;
  price: string;
  available: boolean;
  option1: string | null;
  option2: string | null;
}

export interface Product {
  id: number;
  title: string;
  handle: string;
  variants: Variant[];
  options: { name: string; values?: string[] }[];
}

export interface CartItem {
  variant_id: number;
  title: string;
  quantity: number;
  price: number; // in pence
  line_price: number;
}

export interface Cart {
  item_count: number;
  total_price: number; // in pence
  items: CartItem[];
}

/**
 * Thin client over Shopify's public storefront JSON endpoints.
 * When built from `page.request`, it shares cookies with the browser page,
 * so a cart filled through the API is the same cart the UI shows.
 */
export class StorefrontApi {
  constructor(private readonly request: APIRequestContext) {}

  async getProducts(): Promise<Product[]> {
    const res = await requestWithRetry(() => this.request.get('/products.json'));
    expect(res.status(), 'GET /products.json').toBe(200);
    return (await res.json()).products;
  }

  async getProduct(handle: string): Promise<Product> {
    const res = await requestWithRetry(() => this.request.get(`/products/${handle}.json`));
    expect(res.status(), `GET /products/${handle}.json`).toBe(200);
    return (await res.json()).product;
  }

  /** Finds a variant id, optionally matching option values such as ['M', 'Red']. */
  async variantId(handle: string, options: string[] = []): Promise<number> {
    const product = await this.getProduct(handle);
    const variant = product.variants.find((v) =>
      options.every((o, i) => (i === 0 ? v.option1 : v.option2) === o),
    );
    if (!variant) throw new Error(`No variant of ${handle} matching ${options.join(' / ')}`);
    return variant.id;
  }

  async addToCart(handle: string, quantity = 1, options: string[] = []): Promise<void> {
    const id = await this.variantId(handle, options);
    const res = await requestWithRetry(() => this.request.post('/cart/add.js', { form: { id, quantity } }));
    expect(res.status(), `POST /cart/add.js (${handle})`).toBe(200);
  }

  async getCart(): Promise<Cart> {
    const res = await requestWithRetry(() => this.request.get('/cart.js'));
    expect(res.status(), 'GET /cart.js').toBe(200);
    return res.json();
  }

  async clearCart(): Promise<void> {
    const res = await requestWithRetry(() => this.request.post('/cart/clear.js'));
    expect(res.status(), 'POST /cart/clear.js').toBe(200);
  }
}

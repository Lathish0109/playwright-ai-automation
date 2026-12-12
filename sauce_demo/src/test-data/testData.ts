import productsJson from './products.json';

export interface ProductData {
  handle: string;
  title: string;
  price: number;
  available: boolean;
  variants?: Record<string, string[]>;
  /** Shopify variant ids, keyed by options ("M / Red") or "default". */
  variantIds: Record<string, number | undefined>;
}

export const products = productsJson.catalog as ProductData[];
export const homepageFeatured = productsJson.homepageFeatured;

export const productByTitle = (title: string): ProductData => {
  const product = products.find((p) => p.title === title);
  if (!product) throw new Error(`Unknown product in test data: ${title}`);
  return product;
};

/** Variant id from test data, so cart setup needs no product lookup (the store throttles those). */
export const variantIdOf = (handle: string, options: string[] = []): number => {
  const key = options.length ? options.join(' / ') : 'default';
  const id = products.find((p) => p.handle === handle)?.variantIds[key];
  if (!id) throw new Error(`No variant id in test data for ${handle} (${key})`);
  return id;
};

export const availableProducts = products.filter((p) => p.available);
export const soldOutProducts = products.filter((p) => !p.available);

/** Card numbers understood by Shopify's Test Payment Gateway (shown on the checkout page). */
export const testCards = {
  approved: '1',
  declined: '2',
  gatewayFailure: '3',
  expiry: '12 / 30',
  cvv: '123',
} as const;

export const searchTerms = {
  multipleResults: { term: 'jacket', expected: ['Grey jacket', 'Noir jacket'] },
  singleResult: { term: 'striped', expected: ['Striped top'] },
  caseInsensitive: { term: 'JACKET', expected: ['Grey jacket', 'Noir jacket'] },
  noResults: 'zzqxnotaproduct',
  specialCharacters: '<script>alert(1)</script>',
} as const;

export const shippingCost = 10;

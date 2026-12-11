import { faker } from '@faker-js/faker';

export interface ShippingDetails {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postcode: string;
  countryCode: string;
}

/**
 * Generates a unique, non-deliverable email (example.com is reserved for testing),
 * so automated runs never send mail to real people.
 */
export function uniqueEmail(prefix = 'qa.auto'): string {
  return `${prefix}.${Date.now()}.${faker.string.alphanumeric(5).toLowerCase()}@example.com`;
}

/** Random but valid UK shipping details for guest checkout. */
export function ukShippingDetails(overrides: Partial<ShippingDetails> = {}): ShippingDetails {
  return {
    email: uniqueEmail('qa.checkout'),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    address: '10 Downing Street',
    city: 'London',
    postcode: 'SW1A 2AA',
    countryCode: 'GB',
    ...overrides,
  };
}

export function newCustomer() {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: uniqueEmail('qa.register'),
    password: `Qa!${faker.string.alphanumeric(10)}`,
  };
}

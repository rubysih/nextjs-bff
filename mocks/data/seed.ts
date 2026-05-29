import { faker } from "@faker-js/faker";
import type {
  RawOrder,
  RawProduct,
  RawReview,
  RawUser,
} from "@/types/api";

const SEED = 42;
const PRODUCT_COUNT = 200;
const USER_COUNT = 50;
const ORDER_COUNT = 500;
const REVIEW_COUNT = 2000;

const CATEGORIES = [
  { id: "cat-electronics", name: "電子產品", path: ["home", "electronics"] },
  { id: "cat-fashion", name: "服飾", path: ["home", "fashion"] },
  { id: "cat-home", name: "居家", path: ["home", "home-living"] },
  { id: "cat-sports", name: "運動", path: ["home", "sports"] },
  { id: "cat-books", name: "書籍", path: ["home", "books"] },
];

const WAREHOUSES = [
  { id: "wh-tw-taipei", location: "Taipei" },
  { id: "wh-tw-taichung", location: "Taichung" },
  { id: "wh-tw-kaohsiung", location: "Kaohsiung" },
];

interface SeedData {
  products: RawProduct[];
  users: RawUser[];
  orders: RawOrder[];
  reviews: RawReview[];
  productsBySlug: Map<string, RawProduct>;
  productsById: Map<string, RawProduct>;
  reviewsByProductId: Map<string, RawReview[]>;
}

let cachedSeed: SeedData | null = null;

function buildProducts(): RawProduct[] {
  const products: RawProduct[] = [];
  for (let i = 0; i < PRODUCT_COUNT; i++) {
    const name = faker.commerce.productName();
    const slug = `${faker.helpers.slugify(name).toLowerCase()}-${i}`;
    const category = faker.helpers.arrayElement(CATEGORIES);
    const listPrice = Number(faker.commerce.price({ min: 100, max: 50000 }));
    const hasSale = faker.datatype.boolean(0.3);
    const salePrice = hasSale
      ? Math.round(listPrice * faker.number.float({ min: 0.6, max: 0.9 }))
      : null;
    const cost = Math.round(listPrice * faker.number.float({ min: 0.3, max: 0.6 }));
    const createdAt = faker.date.past({ years: 2 });
    const updatedAt = faker.date.between({ from: createdAt, to: new Date() });
    products.push({
      product_id: `prod-${faker.string.uuid()}`,
      sku: faker.string.alphanumeric({ length: 10, casing: "upper" }),
      slug,
      name,
      description: faker.commerce.productDescription(),
      category: { ...category },
      pricing: {
        list_price: { amount: listPrice, currency: "TWD" },
        sale_price: salePrice
          ? { amount: salePrice, currency: "TWD" }
          : null,
        tiers: [
          { min_qty: 1, unit_price: salePrice ?? listPrice },
          {
            min_qty: 10,
            unit_price: Math.round((salePrice ?? listPrice) * 0.95),
          },
          {
            min_qty: 50,
            unit_price: Math.round((salePrice ?? listPrice) * 0.9),
          },
        ],
      },
      images: Array.from({ length: 3 }, (_, idx) => ({
        url: `https://picsum.photos/seed/${slug}-${idx}/640/640`,
        alt: `${name} 圖片 ${idx + 1}`,
        is_primary: idx === 0,
      })),
      inventory: {
        warehouses: WAREHOUSES.map((wh) => ({
          warehouse_id: wh.id,
          location: wh.location,
          stock: faker.number.int({ min: 0, max: 150 }),
          reserved: faker.number.int({ min: 0, max: 10 }),
        })),
        backorder_allowed: faker.datatype.boolean(0.2),
      },
      rating: {
        average: faker.number.float({ min: 3, max: 5, fractionDigits: 1 }),
        count: faker.number.int({ min: 0, max: 500 }),
      },
      tags: faker.helpers.arrayElements(
        ["new", "hot", "limited", "eco", "premium", "sale"],
        { min: 0, max: 3 },
      ),
      is_featured: faker.datatype.boolean(0.2),
      created_at: createdAt.toISOString(),
      updated_at: updatedAt.toISOString(),
      // 敏感欄位（client 不應看到）
      cost: { amount: cost, currency: "TWD" },
      margin: Number(
        faker.number.float({ min: 0.1, max: 0.5, fractionDigits: 2 }),
      ),
      supplier_id: `sup-${faker.string.alphanumeric(8)}`,
      internal_notes: faker.lorem.sentence(),
    });
  }
  return products;
}

function buildUsers(): RawUser[] {
  return Array.from({ length: USER_COUNT }, () => ({
    user_id: `user-${faker.string.uuid()}`,
    email: faker.internet.email().toLowerCase(),
    display_name: faker.person.fullName(),
    password_hash: faker.string.alphanumeric(60),
    created_at: faker.date.past({ years: 3 }).toISOString(),
    internal_role: faker.helpers.arrayElement(["customer", "vip", "wholesale"]),
    ssn_last4: faker.string.numeric(4),
  }));
}

function buildOrders(users: RawUser[], products: RawProduct[]): RawOrder[] {
  return Array.from({ length: ORDER_COUNT }, () => {
    const user = faker.helpers.arrayElement(users);
    const items = Array.from(
      { length: faker.number.int({ min: 1, max: 4 }) },
      () => {
        const product = faker.helpers.arrayElement(products);
        return {
          product_id: product.product_id,
          quantity: faker.number.int({ min: 1, max: 3 }),
          unit_price: product.pricing.list_price,
        };
      },
    );
    const total = items.reduce(
      (sum, item) => sum + item.unit_price.amount * item.quantity,
      0,
    );
    const createdAt = faker.date.past({ years: 1 });
    return {
      order_id: `ord-${faker.string.uuid()}`,
      user_id: user.user_id,
      status: faker.helpers.arrayElement([
        "pending",
        "paid",
        "shipped",
        "delivered",
        "cancelled",
      ] as const),
      total: { amount: total, currency: "TWD" },
      line_items: items,
      shipping_address: {
        line1: faker.location.streetAddress(),
        line2: null,
        city: faker.location.city(),
        region: faker.location.state(),
        postal_code: faker.location.zipCode(),
        country: "TW",
      },
      created_at: createdAt.toISOString(),
      updated_at: faker.date
        .between({ from: createdAt, to: new Date() })
        .toISOString(),
    };
  });
}

function buildReviews(
  users: RawUser[],
  products: RawProduct[],
): RawReview[] {
  return Array.from({ length: REVIEW_COUNT }, () => {
    const user = faker.helpers.arrayElement(users);
    const product = faker.helpers.arrayElement(products);
    return {
      review_id: `rev-${faker.string.uuid()}`,
      product_id: product.product_id,
      user_id: user.user_id,
      user_display_name: user.display_name,
      rating: faker.number.int({ min: 1, max: 5 }),
      title: faker.lorem.sentence({ min: 3, max: 6 }),
      body: faker.lorem.paragraph(),
      helpful_count: faker.number.int({ min: 0, max: 100 }),
      created_at: faker.date.past({ years: 1 }).toISOString(),
      is_verified_purchase: faker.datatype.boolean(0.7),
    };
  });
}

export function getSeed(): SeedData {
  if (cachedSeed) return cachedSeed;

  faker.seed(SEED);
  const products = buildProducts();
  const users = buildUsers();
  const orders = buildOrders(users, products);
  const reviews = buildReviews(users, products);

  const productsBySlug = new Map<string, RawProduct>();
  const productsById = new Map<string, RawProduct>();
  for (const product of products) {
    productsBySlug.set(product.slug, product);
    productsById.set(product.product_id, product);
  }

  const reviewsByProductId = new Map<string, RawReview[]>();
  for (const review of reviews) {
    const list = reviewsByProductId.get(review.product_id) ?? [];
    list.push(review);
    reviewsByProductId.set(review.product_id, list);
  }

  cachedSeed = {
    products,
    users,
    orders,
    reviews,
    productsBySlug,
    productsById,
    reviewsByProductId,
  };
  return cachedSeed;
}

export function maybeFailRandomly(): boolean {
  const rate = Number(process.env.NEXT_PUBLIC_MOCK_ERROR_RATE ?? "0");
  if (!Number.isFinite(rate) || rate <= 0) return false;
  return Math.random() < rate;
}

/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin_content from "../admin/content.js";
import type * as admin_customers from "../admin/customers.js";
import type * as admin_dashboard from "../admin/dashboard.js";
import type * as admin_delivery from "../admin/delivery.js";
import type * as admin_importer from "../admin/importer.js";
import type * as admin_inventory from "../admin/inventory.js";
import type * as admin_media from "../admin/media.js";
import type * as admin_orders from "../admin/orders.js";
import type * as admin_products from "../admin/products.js";
import type * as admin_promotions from "../admin/promotions.js";
import type * as admin_system from "../admin/system.js";
import type * as admin_taxonomy from "../admin/taxonomy.js";
import type * as catalog from "../catalog.js";
import type * as catalogImport from "../catalogImport.js";
import type * as darnaOrders from "../darnaOrders.js";
import type * as http from "../http.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_pricing from "../lib/pricing.js";
import type * as lib_productSchema from "../lib/productSchema.js";
import type * as lib_products from "../lib/products.js";
import type * as lib_settings from "../lib/settings.js";
import type * as lib_validators from "../lib/validators.js";
import type * as orders from "../orders.js";
import type * as seed from "../seed.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "admin/content": typeof admin_content;
  "admin/customers": typeof admin_customers;
  "admin/dashboard": typeof admin_dashboard;
  "admin/delivery": typeof admin_delivery;
  "admin/importer": typeof admin_importer;
  "admin/inventory": typeof admin_inventory;
  "admin/media": typeof admin_media;
  "admin/orders": typeof admin_orders;
  "admin/products": typeof admin_products;
  "admin/promotions": typeof admin_promotions;
  "admin/system": typeof admin_system;
  "admin/taxonomy": typeof admin_taxonomy;
  catalog: typeof catalog;
  catalogImport: typeof catalogImport;
  darnaOrders: typeof darnaOrders;
  http: typeof http;
  "lib/auth": typeof lib_auth;
  "lib/pricing": typeof lib_pricing;
  "lib/productSchema": typeof lib_productSchema;
  "lib/products": typeof lib_products;
  "lib/settings": typeof lib_settings;
  "lib/validators": typeof lib_validators;
  orders: typeof orders;
  seed: typeof seed;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("../betterAuth/_generated/component.js").ComponentApi<"betterAuth">;
};

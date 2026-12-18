// Shared by the client cart and the checkout server action.

/** Separates product and variant ids in a cart line key. */
export const VARIANT_SEP = "~";

/** Cart line key: the product id, or `productId~variantId` for a variant. */
export function lineKey(productId: string, variantId?: string | null) {
  return variantId ? `${productId}${VARIANT_SEP}${variantId}` : productId;
}

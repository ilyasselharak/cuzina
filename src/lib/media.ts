/**
 * Demo renders fill their beige 4:5 frame. Real product photos are square packshots on white:
 * they are shown whole, on a white frame, so nothing of the appliance is cropped.
 */
export const isRenderedImage = (src: string | undefined) => Boolean(src?.startsWith("/images/products/"));
export const mediaFrame = (src: string | undefined) => (isRenderedImage(src) ? "bg-[#eee8dc]" : "bg-white");
export const mediaFit = (src: string | undefined) => (isRenderedImage(src) ? "object-cover" : "object-contain");

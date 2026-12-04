import { describe, expect, it } from "vitest";
import { normalize, searchDocs, type SearchDoc } from "./search";
import { normalizeMoroccanPhone } from "./phone";
import { genuineDiscount } from "./money";

const doc = (id: string, text: string): SearchDoc => ({
  id,
  slug: id,
  name: { fr: id, ar: id },
  brand: "x",
  category: "refrigerateurs",
  price: 1,
  image: "",
  sku: id,
  inStock: true,
  text: normalize(text),
});

const docs = [
  doc("frigo", "Réfrigérateur multiportes frigo tlaja ثلاجة الثلاجات"),
  doc("lave", "Lave-linge hublot machina ghassala غسالة"),
  doc("clim", "Climatiseur inverter klima مكيف كليما"),
];

describe("search", () => {
  it("normalizes French accents and Arabic variants", () => {
    expect(normalize("Réfrigérateur")).toBe("refrigerateur");
    expect(normalize("إِبْرِيق")).toBe("ابريق");
    expect(normalize("ثلاجة")).toBe("ثلاجه");
  });
  it("finds Darija in Latin script", () => {
    expect(searchDocs(docs, "tlaja")[0].id).toBe("frigo");
    expect(searchDocs(docs, "klima")[0].id).toBe("clim");
  });
  it("finds Arabic with or without the article", () => {
    expect(searchDocs(docs, "الثلاجة")[0].id).toBe("frigo");
    expect(searchDocs(docs, "غسالة")[0].id).toBe("lave");
  });
  it("tolerates typos", () => {
    expect(searchDocs(docs, "refrigerateru")[0].id).toBe("frigo");
  });
  it("returns nothing for unrelated words", () => {
    expect(searchDocs(docs, "voiture")).toHaveLength(0);
  });
});

describe("phone", () => {
  it("accepts Moroccan formats", () => {
    expect(normalizeMoroccanPhone("06 12 34 56 78")).toBe("+212612345678");
    expect(normalizeMoroccanPhone("+212 7 12 34 56 78")).toBe("+212712345678");
    expect(normalizeMoroccanPhone("0522-12-34-56")).toBe("+212522123456");
  });
  it("rejects invalid numbers", () => {
    expect(normalizeMoroccanPhone("0812345678")).toBeNull();
    expect(normalizeMoroccanPhone("12345")).toBeNull();
  });
});

describe("discounts", () => {
  it("only shows genuine discounts", () => {
    expect(genuineDiscount(100, 120)?.pct).toBe(17);
    expect(genuineDiscount(100, 100)).toBeNull();
    expect(genuineDiscount(100, null)).toBeNull();
  });
});

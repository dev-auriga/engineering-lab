import { describe, expect, it } from "vitest";
import { ItemSchema, ItemsQuerySchema, ItemsResponseSchema } from ".";


describe("ItemSchema",()=>{
    it("should validate a valid item",()=>{
        expect(ItemSchema.safeParse({id: 1, name: "Test Item"}).success).toBe(true);
    });
    it("rejects a text id",()=>{
        expect(ItemSchema.safeParse({id: "1", name: "Test Item"}).success).toBe(false);
    });
    it("rejects a missing title", () => {
        expect(ItemSchema.safeParse({ id: 1 }).success).toBe(false);
  });
});

describe("ItemsResponseSchema", () => {
  it("rejects a response containing a bad item", () => {
    const bad = { items: [{ id: 1 }], version: 0, generatedAt: new Date().toISOString() };
    expect(ItemsResponseSchema.safeParse(bad).success).toBe(false);
  });
});

describe("ItemsQuerySchema", () => {
  it("turns text numbers into numbers", () => {
    expect(ItemsQuerySchema.parse({ count: "50" }).count).toBe(50);
  });
  it("fills in defaults", () => {
    expect(ItemsQuerySchema.parse({})).toEqual({ count: 50, delay: 0 });
  });
  it("rejects a huge count", () => {
    expect(ItemsQuerySchema.safeParse({ count: "99999" }).success).toBe(false);
  });
});
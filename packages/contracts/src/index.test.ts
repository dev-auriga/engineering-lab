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
  it("scratch: what happens with 1.5?", () => {
  const result = ItemSchema.safeParse({ id: 1.5, name: "x" });
  if (!result.success) {
    expect(result.error.issues).toMatchInlineSnapshot(`
      [
        {
          "code": "invalid_type",
          "expected": "int",
          "format": "safeint",
          "message": "Invalid input: expected int, received number",
          "path": [
            "id",
          ],
        },
        {
          "code": "invalid_type",
          "expected": "string",
          "message": "Invalid input: expected string, received undefined",
          "path": [
            "name",
          ],
        },
      ]
    `);
  }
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
  it("scratch: empty delay and count", () => {
    expect(ItemsQuerySchema.safeParse({ delay: "" })).toMatchInlineSnapshot(`
      {
        "data": {
          "count": 50,
          "delay": 0,
        },
        "success": true,
      }
    `);
    expect(ItemsQuerySchema.safeParse({ count: "" })).toMatchInlineSnapshot(`
      {
        "error": [ZodError: [
        {
          "origin": "number",
          "code": "too_small",
          "minimum": 1,
          "inclusive": true,
          "path": [
            "count"
          ],
          "message": "Too small: expected number to be >=1"
        }
      ]],
        "success": false,
      }
    `);
  });
});
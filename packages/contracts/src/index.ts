import { z } from "zod";

export const x: number = "a";

// Schema of One item (row) in the list 
export const ItemSchema = z.object({
   id: z.number().int().positive(),
  name: z.string().min(1, {message: "Name must be at least 1 character long"}).max(100, {message: "Name must be at most 100 characters long"}),
});

export type Item = z.infer<typeof ItemSchema>;

// Schema of what GET /items returns
export const ItemsResponseSchema = z.object({
    items: z.array(ItemSchema),
    version: z.number().int().nonnegative(),
    generatedAt: z.iso.datetime(),
})

export type ItemsResponse = z.infer<typeof ItemsResponseSchema>;

// Schema of query parameters for GET /items (they arrive as text, so we convert)
export const ItemsQuerySchema = z.object({
  count: z.coerce.number().int().min(1).max(5000).default(50),
  delay: z.coerce.number().int().min(0).max(10000).default(0),
});
export type ItemsQuery = z.infer<typeof ItemsQuerySchema>;

// Schema of what POST /bump returns
export const BumpResponseSchema = z.object({
  version: z.number().int().nonnegative(),
  generatedAt: z.iso.datetime(),
});
export type BumpResponse = z.infer<typeof BumpResponseSchema>;
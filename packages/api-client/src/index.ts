import { ItemsResponseSchema, type ItemsResponse } from "@lab/contracts";

export class ApiError extends Error {
  readonly kind: "http" | "invalid" | "network";
    constructor(
        kind: "http" | "invalid" | "network",
        message: string,
    ) {
        super(message);
        this.name = "ApiError";
        this.kind = kind;
    }
}

type GetItemsOptions = {
    baseUrl: string;
    count?: number;
    delay?: number;
    signal?: AbortSignal;
}

export async function getItems({baseUrl, count = 50, delay = 0, signal}: GetItemsOptions): Promise<ItemsResponse> {
    let response: Response;
    try {
        response = await fetch(`${baseUrl}/items?count=${count}&delay=${delay}`, {signal});
    } catch (error) {
        throw new ApiError("network", (error as Error).message);
    }
    if (!response.ok) {
        throw new ApiError("network", `HTTP error! status: ${response.status}`);
    }
    const parsed = ItemsResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
        throw new ApiError("invalid", "Invalid data format");
    }
    return parsed.data;
}
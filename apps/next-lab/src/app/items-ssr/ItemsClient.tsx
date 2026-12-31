"use client";

import type { ComponentProps } from "react";
import { ItemsPage } from "@lab/feature-items";

export function ItemsClient(props: ComponentProps<typeof ItemsPage>) {
  return <ItemsPage {...props} />;
}
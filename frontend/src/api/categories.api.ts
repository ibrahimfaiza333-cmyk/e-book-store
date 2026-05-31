import api, { unwrapData } from "./client"
import type { Category } from "../types"

export async function getCategories(): Promise<Category[]> {
    return unwrapData(api.get("/categories"))
}

export async function createCategory(data: {
  name: string
  description?: string
  image?: string
}) {
  return unwrapData(api.post("/categories", data))
}
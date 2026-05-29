import api, { unwrapData } from "./client"
import type { Category } from "../types"

export async function getCategories(): Promise<Category[]> {
    return unwrapData(api.get("/categories"))
}

import api, { unwrapData } from "./client"
import type { Book, Review } from "../types"

export interface BooksListParams {
    search?: string
    category?: string
    language?: string
    sortBy: string
    sortOrder: string
    page: number
    limit: number
}

export interface BooksListResult {
    books: Book[]
    pagination?: {
        total: number
        totalPages: number
    }
}

export interface ReviewsResult {
    reviews: Review[]
}

// Yeh interface ab aapke frontend form validation ya kisi aur jagah kaam aa sakta hai,
// par API functions ab sidha FormData accept karenge.
export interface BookFormPayload {
    title: string
    description: string
    author: string
    publisher: string
    category: string
    price: number
    discountPrice: number
    stock: number
    pages: number
    language: string
    isbn: string
    isFeatured: boolean
    isBestseller: boolean
     coverImage?: File          // ← NEW
    images?: File[]   
}

export async function getBooks(params: BooksListParams): Promise<BooksListResult> {
    const searchParams = new URLSearchParams()
    if (params.search) searchParams.set("search", params.search)
    if (params.category) searchParams.set("category", params.category)
    if (params.language) searchParams.set("language", params.language)
    searchParams.set("sortBy", params.sortBy)
    searchParams.set("sortOrder", params.sortOrder)
    searchParams.set("page", String(params.page))
    searchParams.set("limit", String(params.limit))
    return unwrapData(api.get(`/books?${searchParams}`))
}

export async function getBookById(id: string): Promise<Book> {
    return unwrapData(api.get(`/books/${id}`))
}

export async function getFeaturedBooks(): Promise<Book[]> {
    return unwrapData(api.get("/books/featured"))
}

export async function getBestsellerBooks(): Promise<Book[]> {
    return unwrapData(api.get("/books/bestsellers"))
}

export async function getReviewsByBookId(bookId: string): Promise<ReviewsResult> {
    return unwrapData(api.get(`/reviews/${bookId}`))
}

// ── CHANGED: Accepted payload type is now FormData ───────────────────
export async function createBook(payload: FormData): Promise<void> {
    await unwrapData(api.post("/books", payload, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    }))
}



export async function deleteBook(id: string): Promise<void> {
    await unwrapData(api.delete(`/books/${id}`))
}


export async function updateBook(id: string, payload: FormData): Promise<void> {
    await unwrapData(
        api.patch(`/books/${id}`, payload, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        })
    )
}
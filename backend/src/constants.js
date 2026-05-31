export const DB_NAME = "bookstore"

export const COOKIE_OPTIONS = {
    httpOnly: true,
    secure:   process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge:   7 * 24 * 60 * 60 * 1000,
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const BOOK_LANGUAGES = ["English", "Urdu", "Other"]

export const FREE_DELIVERY_THRESHOLD = 3000
export const DELIVERY_CHARGES = 200

export const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

export const getBookPrice = (book) =>
    book.discountPrice > 0 ? book.discountPrice : book.price

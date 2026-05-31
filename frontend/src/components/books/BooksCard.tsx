// src/components/books/BookCard.tsx
import { Link } from "react-router-dom"
import { Heart, ShoppingCart } from "lucide-react"
import type { Book } from "../../types"
import { useCart } from "../../hooks/useCart"
import { useWishlist } from "../../hooks/useWishlist"
import { getDiscountPercent } from "../../lib/book"
import { toastApiError } from "../../lib/api-error"
import toast from "react-hot-toast"
import { useAppSelector } from "../../store/hooks"
interface Props {
    book: Book
}

const BookCard = ({ book }: Props) => {
    const { isLoggedIn } = useAppSelector(state => state.auth)
    const { addToCart }     = useCart()
    const { addToWishlist } = useWishlist()
    const salePrice = book.discountPrice > 0 ? book.discountPrice : book.price
    const discountPercent = getDiscountPercent(book.price, salePrice)

    const handleAddToCart = async (e: React.MouseEvent) => {
        e.preventDefault()
        if (!isLoggedIn) {
            toast.error("Please login first!")
            return
        }
        try {
            await addToCart({ bookId: book._id, quantity: 1 })
            toast.success("Added to cart!")
        } catch (error: unknown) {
            toastApiError(error, "Failed!")
        }
    }

    const handleWishlist = async (e: React.MouseEvent) => {
        e.preventDefault()
        if (!isLoggedIn) {
            toast.error("Please login first!")
            return
        }
        try {
            await addToWishlist(book._id)
            toast.success("Added to wishlist!")
        } catch (error: unknown) {
            toastApiError(error, "Failed!")
        }
    }

    return (
        <Link
            to={`/books/${book._id}`}
            className="group bg-white rounded-2xl border border-gray-100 hover:shadow-lg transition-shadow overflow-hidden"
        >
            {/* Image */}
            <div className="relative w-full aspect-3/4 overflow-hidden bg-gray-50">
                <img
                    src={book.coverImage}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                        (e.target as HTMLImageElement).src =
                            "https://via.placeholder.com/300x400?text=No+Image"
                    }}
                />

                {/* Discount Badge */}
                {discountPercent > 0 && (
                    <span className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        {discountPercent}% OFF
                    </span>
                )}

                {/* Wishlist Button */}
                <button
                    onClick={handleWishlist}
                    className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm hover:text-red-500 transition-colors"
                >
                    <Heart size={16} />
                </button>
            </div>

            {/* Info */}
            <div className="p-4 flex flex-col gap-2">
                <h3 className="font-semibold text-gray-800 text-sm line-clamp-2">
                    {book.title}
                </h3>
                <p className="text-xs text-gray-500">
                    {book.author}
                </p>

                {/* Price + Cart */}
                <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center gap-2">
                        <span className="text-orange-500 font-bold text-sm">
                            Rs. {salePrice.toLocaleString()}
                        </span>
                        {discountPercent > 0 && (
                            <span className="text-gray-400 text-xs line-through">
                                Rs. {book.price.toLocaleString()}
                            </span>
                        )}
                    </div>

                    <button
                        onClick={handleAddToCart}
                        className="flex items-center gap-1 bg-orange-500 text-white text-xs px-3 py-1.5 rounded-full hover:bg-orange-600 transition-colors"
                    >
                        <ShoppingCart size={12} />
                        Add
                    </button>
                </div>

                {/* Stock */}
                {book.stock <= 5 && book.stock > 0 && (
                    <p className="text-xs text-red-500">
                        Only {book.stock} left!
                    </p>
                )}
                {book.stock === 0 && (
                    <p className="text-xs text-red-500 font-medium">
                        Out of Stock
                    </p>
                )}
            </div>
        </Link>
    )
}

export default BookCard
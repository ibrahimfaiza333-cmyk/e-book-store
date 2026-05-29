// src/pages/BookDetail.tsx
import { useState } from "react"
import { useParams, Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Helmet } from "react-helmet-async"
import {
    ShoppingCart, Heart, Star,
    Minus, Plus, ArrowLeft, Loader2
} from "lucide-react"
import api from "../api/axios"
import { useAppSelector, useAppDispatch } from "../store/hooks"
import { setCart } from "../store/slices/cartSlice"
import toast from "react-hot-toast"
import type{ Book, Review } from "../types"
import { APP_NAME } from "../utils/constants"
import axios from "axios"
const BookDetail = () => {
    const { id }       = useParams()
    const dispatch     = useAppDispatch()
    const { isLoggedIn } = useAppSelector(state => state.auth)
    const [quantity,   setQuantity]   = useState(1)
    const [activeImg,  setActiveImg]  = useState(0)
    const [loading,    setLoading]    = useState(false)

    // Book query
    const { data: book, isLoading } = useQuery({
        queryKey: ["book", id],
        queryFn: async () => {
            const res = await api.get(`/books/${id}`)
            return res.data.data as Book
        }
    })

    // Reviews query
    const { data: reviewData } = useQuery({
        queryKey: ["reviews", id],
        queryFn: async () => {
            const res = await api.get(`/reviews/${id}`)
            return res.data.data
        }
    })

    const reviews: Review[] = reviewData?.reviews || []

    const discountPercent = book
        ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
        : 0

    const handleAddToCart = async () => {
        if (!isLoggedIn) {
            toast.error("Please login first!")
            return
        }
        try {
            setLoading(true)
            const res = await api.post("/cart/add", {
                bookId: id,
                quantity
            })
            dispatch(setCart(res.data.data))
            toast.success("Added to cart!")
        } catch (error: unknown) {
if (axios.isAxiosError(error)) {
    toast.error(error.response?.data?.message || "Failed!")
} else {
    toast.error("Something went wrong!")
}             } finally {
            setLoading(false)
        }
    }

    const handleWishlist = async () => {
        if (!isLoggedIn) {
            toast.error("Please login first!")
            return
        }
        try {
            await api.post(`/wishlist/${id}`)
            toast.success("Added to wishlist!")
        } catch (error: unknown) {
if (axios.isAxiosError(error)) {
    toast.error(error.response?.data?.message || "Failed!")
} else {
    toast.error("Something went wrong!")
}             }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#FFFBF5] flex items-center justify-center">
                <Loader2 size={32} className="animate-spin text-orange-500" />
            </div>
        )
    }

    if (!book) {
        return (
            <div className="min-h-screen bg-[#FFFBF5] flex flex-col items-center justify-center gap-4">
                <p className="text-4xl">📚</p>
                <p className="text-gray-500">Book not found!</p>
                <Link to="/books" className="text-orange-500 hover:text-orange-600">
                    Back to Books
                </Link>
            </div>
        )
    }

    const images = [book.thumbnail, ...(book.images || [])]

    return (
        <>
            <Helmet>
                <title>{book.title} - {APP_NAME}</title>
                <meta name="description" content={book.description} />
            </Helmet>

            <div className="w-full min-h-screen bg-[#FFFBF5]">
                <div className="w-full max-w-7xl mx-auto px-6 py-8">

                    {/* Back */}
                    <Link
                        to="/books"
                        className="flex items-center gap-2 text-gray-500 hover:text-orange-500 text-sm mb-6 w-fit"
                    >
                        <ArrowLeft size={16} />
                        Back to Books
                    </Link>

                    {/* Main Content */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

                        {/* Images */}
                        <div className="flex flex-col gap-4">
                            {/* Main Image */}
                            <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 aspect-3/4 max-h-125h">
                                <img
                                    src={images[activeImg]}
                                    alt={book.title}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src =
                                            "https://via.placeholder.com/400x500?text=No+Image"
                                    }}
                                />
                            </div>

                            {/* Thumbnails */}
                            {images.length > 1 && (
                                <div className="flex gap-2 overflow-x-auto">
                                    {images.map((img, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setActiveImg(i)}
                                            className={`w-16 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-colors
                                                ${activeImg === i
                                                    ? "border-orange-500"
                                                    : "border-gray-100"
                                                }`}
                                        >
                                            <img
                                                src={img}
                                                alt=""
                                                className="w-full h-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Details */}
                        <div className="flex flex-col gap-5">

                            {/* Category */}
                            <span className="text-xs font-medium text-orange-500 bg-orange-50 px-3 py-1 rounded-full w-fit">
                                {typeof book.category === "object"
                                    ? book.category.name
                                    : "Book"
                                }
                            </span>

                            {/* Title */}
                            <h1 className="text-2xl font-bold text-gray-800 leading-tight">
                                {book.title}
                            </h1>

                            {/* Author */}
                            <p className="text-gray-500 text-sm">
                                By <span className="text-gray-700 font-medium">{book.author}</span>
                                {book.publisher && (
                                    <> | {book.publisher}</>
                                )}
                            </p>

                            {/* Rating */}
                            {book.ratingsCount > 0 && (
                                <div className="flex items-center gap-2">
                                    <div className="flex">
                                        {[...Array(5)].map((_, i) => (
                                            <Star
                                                key={i}
                                                size={16}
                                                className={i < Math.round(book.ratingsAverage)
                                                    ? "text-yellow-400 fill-yellow-400"
                                                    : "text-gray-200 fill-gray-200"
                                                }
                                            />
                                        ))}
                                    </div>
                                    <span className="text-sm text-gray-500">
                                        ({book.ratingsCount} reviews)
                                    </span>
                                </div>
                            )}

                            {/* Price */}
                            <div className="flex items-center gap-3">
                                <span className="text-3xl font-bold text-orange-500">
                                    Rs. {book.price.toLocaleString()}
                                </span>
                                {discountPercent > 0 && (
                                    <>
                                        <span className="text-gray-400 line-through text-lg">
                                            Rs. {book.originalPrice.toLocaleString()}
                                        </span>
                                        <span className="bg-orange-100 text-orange-600 text-xs font-bold px-2 py-1 rounded-full">
                                            {discountPercent}% OFF
                                        </span>
                                    </>
                                )}
                            </div>

                            {/* Book Info */}
                            <div className="grid grid-cols-2 gap-3 bg-white rounded-xl p-4 border border-gray-100">
                                <div>
                                    <p className="text-xs text-gray-400">Language</p>
                                    <p className="text-sm font-medium text-gray-700">{book.language}</p>
                                </div>
                                {book.pages && (
                                    <div>
                                        <p className="text-xs text-gray-400">Pages</p>
                                        <p className="text-sm font-medium text-gray-700">{book.pages}</p>
                                    </div>
                                )}
                                {book.isbn && (
                                    <div>
                                        <p className="text-xs text-gray-400">ISBN</p>
                                        <p className="text-sm font-medium text-gray-700">{book.isbn}</p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-xs text-gray-400">Stock</p>
                                    <p className={`text-sm font-medium ${book.stock > 0 ? "text-green-600" : "text-red-500"}`}>
                                        {book.stock > 0 ? `${book.stock} available` : "Out of Stock"}
                                    </p>
                                </div>
                            </div>

                            {/* Quantity */}
                            {book.stock > 0 && (
                                <div className="flex items-center gap-4">
                                    <p className="text-sm font-medium text-gray-700">Quantity:</p>
                                    <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                                        <button
                                            onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                            className="px-3 py-2 hover:bg-gray-50 transition-colors"
                                        >
                                            <Minus size={16} />
                                        </button>
                                        <span className="px-4 py-2 text-sm font-medium border-x border-gray-200">
                                            {quantity}
                                        </span>
                                        <button
                                            onClick={() => setQuantity(q => Math.min(book.stock, q + 1))}
                                            className="px-3 py-2 hover:bg-gray-50 transition-colors"
                                        >
                                            <Plus size={16} />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Buttons */}
                            <div className="flex gap-3">
                                <button
                                    onClick={handleAddToCart}
                                    disabled={loading || book.stock === 0}
                                    className="flex-1 flex items-center justify-center gap-2 bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {loading
                                        ? <Loader2 size={18} className="animate-spin" />
                                        : <ShoppingCart size={18} />
                                    }
                                    {book.stock === 0 ? "Out of Stock" : "Add to Cart"}
                                </button>

                                <button
                                    onClick={handleWishlist}
                                    className="w-12 h-12 flex items-center justify-center border border-gray-200 rounded-xl hover:border-red-400 hover:text-red-500 transition-colors"
                                >
                                    <Heart size={20} />
                                </button>
                            </div>

                            {/* Description */}
                            <div className="border-t border-gray-100 pt-4">
                                <h3 className="font-semibold text-gray-800 mb-2">Description</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">
                                    {book.description}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Reviews */}
                    {reviews.length > 0 && (
                        <div className="mt-12">
                            <h2 className="text-xl font-bold text-gray-800 mb-6">
                                Customer Reviews ({reviews.length})
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {reviews.map(review => (
                                    <div
                                        key={review._id}
                                        className="bg-white rounded-2xl p-5 border border-gray-100"
                                    >
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-9 h-9 bg-orange-100 rounded-full flex items-center justify-center text-orange-500 font-semibold text-sm">
                                                {review.user?.fullName?.charAt(0) || "U"}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-800">
                                                    {review.user?.fullName || "User"}
                                                </p>
                                                <div className="flex">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            size={12}
                                                            className={i < review.rating
                                                                ? "text-yellow-400 fill-yellow-400"
                                                                : "text-gray-200 fill-gray-200"
                                                            }
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                            {review.isVerifiedPurchase && (
                                                <span className="ml-auto text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                                    Verified
                                                </span>
                                            )}
                                        </div>
                                        {review.comment && (
                                            <p className="text-sm text-gray-600">
                                                {review.comment}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

export default BookDetail
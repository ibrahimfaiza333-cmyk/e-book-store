// src/pages/Wishlist.tsx
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Helmet } from "react-helmet-async"
import { Heart, Trash2, ShoppingCart } from "lucide-react"
import { Link } from "react-router-dom"
import api from "../api/axios"
import { useAppDispatch } from "../store/hooks"
import { setCart } from "../store/slices/cartSlice"
import toast from "react-hot-toast"
import type{ Book } from "../types"
import { APP_NAME } from "../utils/constants"
import axios from "axios"
const Wishlist = () => {
    const dispatch     = useAppDispatch()
    const queryClient  = useQueryClient()

    const { data: wishlist, isLoading } = useQuery({
        queryKey: ["wishlist"],
        queryFn:  async () => {
            const res = await api.get("/wishlist")
            return res.data.data as Book[]
        }
    })

    const handleRemove = async (bookId: string) => {
        try {
            await api.delete(`/wishlist/${bookId}`)
            queryClient.invalidateQueries({ queryKey: ["wishlist"] })
            toast.success("Removed from wishlist!")
        } catch {
            toast.error("Failed!")
        }
    }

    const handleAddToCart = async (bookId: string) => {
        try {
            const res = await api.post("/cart/add", { bookId, quantity: 1 })
            dispatch(setCart(res.data.data))
            toast.success("Added to cart!")
        } catch (error: unknown) {
if(axios.isAxiosError(error)){
  toast.error(error.response?.data?.message)
}else{
  toast.error("something went wrong")
}
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--background)" }}>
                <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    return (
        <>
            <Helmet>
                <title>My Wishlist - {APP_NAME}</title>
            </Helmet>

            <div className="min-h-screen w-full" style={{ background: "var(--background)" }}>
                <div className="w-full max-w-6xl mx-auto px-6 py-8">

                    <h1 className="text-2xl font-bold text-gray-800 mb-8 flex items-center gap-3">
                        <Heart size={24} className="text-orange-500" />
                        My Wishlist ({wishlist?.length || 0})
                    </h1>

                    {!wishlist?.length ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Heart size={64} className="text-gray-200" />
                            <p className="text-gray-500 text-lg">Your wishlist is empty!</p>
                            <Link
                                to="/books"
                                className="bg-orange-500 text-white px-6 py-3 rounded-xl font-medium hover:bg-orange-600"
                            >
                                Browse Books
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {wishlist.map(book => (
                                <div
                                    key={book._id}
                                    className="bg-white rounded-2xl border overflow-hidden hover:shadow-md transition-shadow"
                                    style={{ borderColor: "var(--border)" }}
                                >
                                    {/* Image */}
                                    <Link to={`/books/${book._id}`}>
                                        <div className="aspect-3/4 overflow-hidden bg-gray-50">
                                            <img
                                                src={book.thumbnail}
                                                alt={book.title}
                                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src =
                                                        "https://via.placeholder.com/200x270?text=Book"
                                                }}
                                            />
                                        </div>
                                    </Link>

                                    {/* Info */}
                                    <div className="p-4 flex flex-col gap-2">
                                        <Link to={`/books/${book._id}`}>
                                            <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 hover:text-orange-500">
                                                {book.title}
                                            </h3>
                                        </Link>
                                        <p className="text-xs text-gray-500">{book.author}</p>
                                        <p className="text-orange-500 font-bold">
                                            Rs. {book.price.toLocaleString()}
                                        </p>

                                        {/* Buttons */}
                                        <div className="flex gap-2 mt-1">
                                            <button
                                                onClick={() => handleAddToCart(book._id)}
                                                className="flex-1 flex items-center justify-center gap-1 bg-orange-500 text-white text-xs py-2 rounded-xl hover:bg-orange-600 transition-colors"
                                            >
                                                <ShoppingCart size={13} />
                                                Add to Cart
                                            </button>
                                            <button
                                                onClick={() => handleRemove(book._id)}
                                                className="w-9 h-9 flex items-center justify-center border rounded-xl text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                                                style={{ borderColor: "var(--border)" }}
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

export default Wishlist
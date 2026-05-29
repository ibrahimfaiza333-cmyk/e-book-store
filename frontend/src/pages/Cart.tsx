// src/pages/Cart.tsx
import { useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Helmet } from "react-helmet-async"
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react"
import api from "../api/axios"
import { useAppDispatch } from "../store/hooks"
import { setCart, clearCart } from "../store/slices/cartSlice"
import toast from "react-hot-toast"
import { APP_NAME } from "../utils/constants"
import type{ Cart as CartType } from "../types"
import axios from "axios"
const Cart = () => {
    const dispatch  = useAppDispatch()
    const navigate  = useNavigate()

    const { data: cart, isLoading, refetch } = useQuery({
        queryKey: ["cart"],
        queryFn:  async () => {
            const res = await api.get("/cart")
            return res.data.data as CartType
        }
    })

    useEffect(() => {
        if (cart) dispatch(setCart(cart))
    }, [cart, dispatch])

    const handleQuantity = async (bookId: string, quantity: number) => {
        try {
            const res = await api.patch("/cart/update", { bookId, quantity })
            dispatch(setCart(res.data.data))
            refetch()
        } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to send reset email"
                )
            } else {
                toast.error("cant update")
            }
        }
    }

    const handleRemove = async (bookId: string) => {
        try {
            const res = await api.delete(`/cart/remove/${bookId}`)
            dispatch(setCart(res.data.data))
            refetch()
            toast.success("Item removed!")
        } catch (error: unknown) {
if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to send reset email"
                )
            } else {
                toast.error("failed to remove")
            }
        }
    }

    const handleClear = async () => {
        try {
            await api.delete("/cart/clear")
            dispatch(clearCart())
            refetch()
            toast.success("Cart cleared!")
        } catch {
            toast.error("Failed!")
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--background)" }}>
                <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    const items = cart?.items || []

    return (
        <>
            <Helmet>
                <title>My Cart - {APP_NAME}</title>
            </Helmet>

            <div className="min-h-screen w-full" style={{ background: "var(--background)" }}>
                <div className="w-full max-w-7xl mx-auto px-6 py-8">

                    <h1 className="text-2xl font-bold text-gray-800 mb-8">
                        My Cart ({items.length} items)
                    </h1>

                    {items.length === 0 ? (
                        /* Empty Cart */
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <ShoppingBag size={64} className="text-gray-200" />
                            <p className="text-gray-500 text-lg">Your cart is empty!</p>
                            <Link
                                to="/books"
                                className="bg-orange-500 text-white px-6 py-3 rounded-xl font-medium hover:bg-orange-600 transition-colors"
                            >
                                Browse Books
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                            {/* Cart Items */}
                            <div className="lg:col-span-2 flex flex-col gap-4">

                                {/* Clear Button */}
                                <div className="flex justify-end">
                                    <button
                                        onClick={handleClear}
                                        className="text-sm text-red-500 hover:text-red-600"
                                    >
                                        Clear All
                                    </button>
                                </div>

                                {items.map(item => (
                                    <div
                                        key={item.book._id}
                                        className="bg-white rounded-2xl border p-4 flex gap-4"
                                        style={{ borderColor: "var(--border)" }}
                                    >
                                        {/* Book Image */}
                                        <Link to={`/books/${item.book._id}`}>
                                            <img
                                                src={item.book.thumbnail}
                                                alt={item.book.title}
                                                className="w-20 h-28 object-cover rounded-xl"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src =
                                                        "https://via.placeholder.com/80x110?text=Book"
                                                }}
                                            />
                                        </Link>

                                        {/* Details */}
                                        <div className="flex-1 flex flex-col gap-2">
                                            <Link
                                                to={`/books/${item.book._id}`}
                                                className="font-semibold text-gray-800 hover:text-orange-500 line-clamp-2 text-sm"
                                            >
                                                {item.book.title}
                                            </Link>
                                            <p className="text-xs text-gray-500">
                                                {item.book.author}
                                            </p>
                                            <p className="text-orange-500 font-bold">
                                                Rs. {item.price.toLocaleString()}
                                            </p>

                                            {/* Quantity + Remove */}
                                            <div className="flex items-center justify-between mt-auto">
                                                <div className="flex items-center border rounded-xl overflow-hidden" style={{ borderColor: "var(--border)" }}>
                                                    <button
                                                        onClick={() => handleQuantity(item.book._id, item.quantity - 1)}
                                                        disabled={item.quantity <= 1}
                                                        className="px-3 py-1.5 hover:bg-gray-50 disabled:opacity-50"
                                                    >
                                                        <Minus size={14} />
                                                    </button>
                                                    <span className="px-3 py-1.5 text-sm font-medium border-x" style={{ borderColor: "var(--border)" }}>
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => handleQuantity(item.book._id, item.quantity + 1)}
                                                        disabled={item.quantity >= item.book.stock}
                                                        className="px-3 py-1.5 hover:bg-gray-50 disabled:opacity-50"
                                                    >
                                                        <Plus size={14} />
                                                    </button>
                                                </div>

                                                <button
                                                    onClick={() => handleRemove(item.book._id)}
                                                    className="text-red-400 hover:text-red-600 transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Subtotal */}
                                        <div className="text-right shrink-0">
                                            <p className="text-sm text-gray-500">Subtotal</p>
                                            <p className="font-bold text-gray-800">
                                                Rs. {(item.price * item.quantity).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Order Summary */}
                            <div className="lg:col-span-1">
                                <div className="bg-white rounded-2xl border p-6 sticky top-24" style={{ borderColor: "var(--border)" }}>
                                    <h2 className="font-bold text-gray-800 text-lg mb-4">
                                        Order Summary
                                    </h2>

                                    <div className="flex flex-col gap-3 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Subtotal</span>
                                            <span className="font-medium">
                                                Rs. {cart?.totalAmount?.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Delivery</span>
                                            <span className={cart?.isFreeDelivery ? "text-green-500 font-medium" : "font-medium"}>
                                                {cart?.isFreeDelivery
                                                    ? "FREE"
                                                    : `Rs. ${cart?.deliveryCharges}`
                                                }
                                            </span>
                                        </div>

                                        {!cart?.isFreeDelivery && (
                                            <p className="text-xs text-gray-400">
                                                Add Rs. {((cart?.freeDeliveryOn || 3000) - (cart?.totalAmount || 0)).toLocaleString()} more for free delivery
                                            </p>
                                        )}

                                        <div className="border-t pt-3 mt-1" style={{ borderColor: "var(--border)" }}>
                                            <div className="flex justify-between font-bold text-base">
                                                <span>Total</span>
                                                <span className="text-orange-500">
                                                    Rs. {cart?.finalAmount?.toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => navigate("/checkout")}
                                        className="w-full flex items-center justify-center gap-2 bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 transition-colors mt-6"
                                    >
                                        Proceed to Checkout
                                        <ArrowRight size={18} />
                                    </button>

                                    <Link
                                        to="/books"
                                        className="block text-center text-sm text-gray-500 hover:text-orange-500 mt-3"
                                    >
                                        Continue Shopping
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

export default Cart
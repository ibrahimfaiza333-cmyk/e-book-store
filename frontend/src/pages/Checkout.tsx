// src/pages/Checkout.tsx
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Helmet } from "react-helmet-async"
import { useForm, useWatch } from "react-hook-form"
import { MapPin, Loader2 } from "lucide-react"
import api from "../api/client"
import { useAppDispatch, useAppSelector } from "../store/hooks"
import { clearCart } from "../store/slices/cartSlice"
import { useQuery } from "@tanstack/react-query"
import toast from "react-hot-toast"
import axios from "axios"
import { APP_NAME } from "../utils/constants"
import type { Address, Cart, PaymentMethod } from "../types"
import PaymentMethodSelector from "../components/checkouts/Paymentselector"

interface CheckoutForm {
    note:       string
    couponCode: string
}

const Checkout = () => {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const { user } = useAppSelector(state => state.auth)

    const [selectedAddress,  setSelectedAddress]  = useState<string>("")
    const [paymentMethod,    setPaymentMethod]    = useState<PaymentMethod>("cod")
    const [loading,          setLoading]          = useState(false)
    const [discount,         setDiscount]         = useState(0)
    const [couponApplied,    setCouponApplied]    = useState(false)

    const { register, handleSubmit, control } = useForm<CheckoutForm>()
    const couponCode = useWatch({ control, name: "couponCode" })

    // Cart
    const { data: cart } = useQuery({
        queryKey: ["cart"],
        queryFn:  async () => {
            const res = await api.get("/cart")
            return res.data.data as Cart
        }
    })

    const addresses: Address[] = user?.addresses || []

    // Set default address
    useState(() => {
        const def = addresses.find(a => a.isDefault)
        if (def) setSelectedAddress(def._id)
    })

    const handleApplyCoupon = async () => {
        if (!couponCode?.trim()) return
        try {
            const res = await api.post("/coupons/validate", {
                code:        couponCode,
                orderAmount: cart?.totalAmount
            })
            setDiscount(res.data.data.discount)
            setCouponApplied(true)
            toast.success("Coupon applied!")
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.message || "Invalid coupon!")
            } else {
                toast.error("Something went wrong!")
            }
        }
    }

    const onSubmit = async (data: CheckoutForm) => {
        if (!selectedAddress) {
            toast.error("Please select a delivery address!")
            return
        }

        const address = addresses.find(a => a._id === selectedAddress)
        if (!address) return

        // Bank deposit note
        if (paymentMethod === "bank_deposit") {
            toast("Please share payment screenshot on WhatsApp after ordering!", {
                icon: "📱",
                duration: 5000
            })
        }

        try {
            setLoading(true)
            const res = await api.post("/orders", {
                shippingAddress: {
                    fullName:   address.fullName,
                    phone:      address.phone,
                    street:     address.street,
                    city:       address.city,
                    province:   address.province,
                    postalCode: address.postalCode,
                    country:    address.country
                },
                paymentMethod: paymentMethod,
                couponCode:    couponApplied ? couponCode : undefined,
                note:          data.note
            })
            dispatch(clearCart())
            toast.success("Order placed successfully! 🎉")
            navigate(`/orders/${res.data.data._id}`)
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.message || "Order failed!")
            } else {
                toast.error("Something went wrong!")
            }
        } finally {
            setLoading(false)
        }
    }

    const finalAmount = Math.max(
        0,
        (cart?.totalAmount ?? 0) +
        (cart?.deliveryCharges ?? 0) -
        discount
    )

    return (
        <>
            <Helmet>
                <title>Checkout - {APP_NAME}</title>
            </Helmet>

            <div className="min-h-screen w-full"
                style={{ background: "var(--background)" }}
            >
                <div className="w-full max-w-6xl mx-auto px-6 py-8">

                    <h1 className="text-2xl font-bold text-gray-800 mb-8">
                        Checkout
                    </h1>

                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                            {/* ── Left Column ── */}
                            <div className="lg:col-span-2 flex flex-col gap-6">

                                {/* Delivery Address */}
                                <div className="bg-white rounded-2xl border p-6"
                                    style={{ borderColor: "var(--border)" }}
                                >
                                    <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                        <MapPin size={18} className="text-orange-500" />
                                        Delivery Address
                                    </h2>

                                    {addresses.length === 0 ? (
                                        <p className="text-sm text-gray-500">
                                            No addresses found. Please add one in your profile.
                                        </p>
                                    ) : (
                                        <div className="flex flex-col gap-3">
                                            {addresses.map(addr => (
                                                <label
                                                    key={addr._id}
                                                    className={`
                                                        flex gap-3 p-4 rounded-xl border-2
                                                        cursor-pointer transition-colors
                                                        ${selectedAddress === addr._id
                                                            ? "border-orange-500 bg-orange-50"
                                                            : "border-gray-100 hover:border-orange-200"
                                                        }
                                                    `}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="address"
                                                        value={addr._id}
                                                        checked={selectedAddress === addr._id}
                                                        onChange={() => setSelectedAddress(addr._id)}
                                                        className="mt-1 accent-orange-500"
                                                    />
                                                    <div>
                                                        <p className="font-medium text-sm text-gray-800">
                                                            {addr.fullName}
                                                            {addr.isDefault && (
                                                                <span className="ml-2 text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
                                                                    Default
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            {addr.street}, {addr.city}, {addr.province}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            {addr.phone}
                                                        </p>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* ✅ Payment Method Selector */}
                                <PaymentMethodSelector
                                    selected={paymentMethod}
                                    onChange={setPaymentMethod}
                                />

                                {/* Order Note */}
                                <div className="bg-white rounded-2xl border p-6"
                                    style={{ borderColor: "var(--border)" }}
                                >
                                    <h2 className="font-bold text-gray-800 mb-4">
                                        Order Note
                                        <span className="text-gray-400 font-normal text-sm ml-1">
                                            (Optional)
                                        </span>
                                    </h2>
                                    <textarea
                                        {...register("note")}
                                        placeholder="Any special instructions..."
                                        rows={3}
                                        className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-400 resize-none"
                                        style={{ borderColor: "var(--border)" }}
                                    />
                                </div>
                            </div>

                            {/* ── Right Column - Summary ── */}
                            <div className="lg:col-span-1">
                                <div className="bg-white rounded-2xl border p-6 sticky top-24 flex flex-col gap-4"
                                    style={{ borderColor: "var(--border)" }}
                                >
                                    <h2 className="font-bold text-gray-800 text-lg">
                                        Order Summary
                                    </h2>

                                    {/* Cart Items */}
                                    <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                                        {cart?.items.map(item => {
                                            const book = item.book as { _id: string; title: string; coverImage?: string }

                                            return (
                                                <div key={book._id} className="flex gap-2 text-sm">
                                                    <img
                                                        src={book.coverImage || "https://via.placeholder.com/40x56?text=Book"}
                                                        alt={book.title}
                                                        className="w-10 h-14 object-cover rounded-lg shrink-0"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src =
                                                                "https://via.placeholder.com/40x56?text=Book"
                                                        }}
                                                    />
                                                    <div className="flex-1">
                                                        <p className="text-gray-700 line-clamp-2 text-xs">
                                                            {book.title}
                                                        </p>
                                                        <p className="text-gray-500 text-xs">
                                                            x{item.quantity}
                                                        </p>
                                                        <p className="text-orange-500 font-medium text-xs">
                                                            Rs. {(item.price * item.quantity).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>

                                    {/* Coupon */}
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            {...register("couponCode")}
                                            placeholder="Coupon code"
                                            disabled={couponApplied}
                                            className="flex-1 border rounded-xl px-3 py-2 text-sm outline-none focus:border-orange-400 disabled:bg-gray-50 uppercase"
                                            style={{ borderColor: "var(--border)" }}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleApplyCoupon}
                                            disabled={couponApplied}
                                            className="bg-orange-500 text-white px-3 py-2 rounded-xl text-sm hover:bg-orange-600 disabled:opacity-50 transition-colors"
                                        >
                                            {couponApplied ? "✓" : "Apply"}
                                        </button>
                                    </div>

                                    {/* Coupon Applied Badge */}
                                    {couponApplied && (
                                        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2">
                                            <span className="text-green-600 text-xs font-medium">
                                                ✓ Coupon applied! You save Rs. {discount.toLocaleString()}
                                            </span>
                                        </div>
                                    )}

                                    {/* Pricing Breakdown */}
                                    <div className="flex flex-col gap-2 text-sm border-t pt-4"
                                        style={{ borderColor: "var(--border)" }}
                                    >
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Subtotal</span>
                                            <span>
                                                Rs. {cart?.totalAmount?.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Delivery</span>
                                            <span className={cart?.isFreeDelivery
                                                ? "text-green-500 font-medium"
                                                : ""
                                            }>
                                                {cart?.isFreeDelivery
                                                    ? "FREE"
                                                    : `Rs. ${cart?.deliveryCharges}`
                                                }
                                            </span>
                                        </div>
                                        {discount > 0 && (
                                            <div className="flex justify-between text-green-600">
                                                <span>Coupon Discount</span>
                                                <span>- Rs. {discount.toLocaleString()}</span>
                                            </div>
                                        )}

                                        {/* Total */}
                                        <div className="flex justify-between font-bold text-base border-t pt-2"
                                            style={{ borderColor: "var(--border)" }}
                                        >
                                            <span>Total</span>
                                            <span className="text-orange-500">
                                                Rs. {finalAmount.toLocaleString()}
                                            </span>
                                        </div>

                                        {/* Payment Method Badge */}
                                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                                            <span>Payment</span>
                                            <span className="font-medium text-gray-600 capitalize">
                                                {paymentMethod === "cod"
                                                    ? "Cash on Delivery"
                                                    : "Bank Deposit"
                                                }
                                            </span>
                                        </div>
                                    </div>

                                    {/* Place Order Button */}
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full flex items-center justify-center gap-2 bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 transition-colors disabled:opacity-60"
                                    >
                                        {loading && (
                                            <Loader2 size={18} className="animate-spin" />
                                        )}
                                        {loading ? "Placing Order..." : "Place Order"}
                                    </button>

                                    {/* Bank Deposit Reminder */}
                                    {paymentMethod === "bank_deposit" && (
                                        <p className="text-xs text-center text-gray-400">
                                            📱 Share payment screenshot on WhatsApp after placing order
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </>
    )
}

export default Checkout
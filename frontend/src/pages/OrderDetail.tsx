// src/pages/OrderDetail.tsx
import { useState } from "react"
import { useParams, Link } from "react-router-dom"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Helmet } from "react-helmet-async"
import { ArrowLeft, MapPin, Loader2 } from "lucide-react"
import api from "../api/axios"
import toast from "react-hot-toast"
import type { Order } from "../types"
import { APP_NAME } from "../utils/constants"
import axios from "axios"
const statusColors: Record<string, string> = {
    pending:    "bg-yellow-100 text-yellow-700",
    confirmed:  "bg-blue-100 text-blue-700",
    processing: "bg-purple-100 text-purple-700",
    shipped:    "bg-indigo-100 text-indigo-700",
    delivered:  "bg-green-100 text-green-700",
    cancelled:  "bg-red-100 text-red-700"
}

const trackingSteps = [
    { step: "pending",    label: "Order Placed"  },
    { step: "confirmed",  label: "Confirmed"     },
    { step: "processing", label: "Processing"    },
    { step: "shipped",    label: "Shipped"       },
    { step: "delivered",  label: "Delivered"     },
]

const OrderDetail = () => {
    const { id }       = useParams()
    const queryClient  = useQueryClient()
    const [cancelling, setCancelling] = useState(false)

    const { data: order, isLoading } = useQuery({
        queryKey: ["order", id],
        queryFn:  async () => {
            const res = await api.get(`/orders/${id}`)
            return res.data.data as Order
        }
    })

    const handleCancel = async () => {
        if (!confirm("Are you sure you want to cancel this order?")) return
        try {
            setCancelling(true)
            await api.patch(`/orders/${id}/cancel`, {
                cancelReason: "Cancelled by user"
            })
            queryClient.invalidateQueries({ queryKey: ["order", id] })
            toast.success("Order cancelled!")
        } catch (error: unknown) {
          if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to send reset email"
                )
            } else {
                toast.error("Something went wrong")
            }
        } finally {
            setCancelling(false)
        }
    }

    const currentStepIndex = trackingSteps.findIndex(
        s => s.step === order?.orderStatus
    )

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--background)" }}>
                <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    if (!order) return null

    return (
        <>
            <Helmet>
                <title>Order #{order.orderNumber} - {APP_NAME}</title>
            </Helmet>

            <div className="min-h-screen w-full" style={{ background: "var(--background)" }}>
                <div className="w-full max-w-4xl mx-auto px-6 py-8">

                    {/* Header */}
                    <div className="flex items-center gap-4 mb-8">
                        <Link
                            to="/orders"
                            className="flex items-center gap-2 text-gray-500 hover:text-orange-500 text-sm"
                        >
                            <ArrowLeft size={16} />
                            My Orders
                        </Link>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-3">
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">
                                Order #{order.orderNumber}
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                Placed on {new Date(order.createdAt).toLocaleDateString("en-PK", {
                                    day: "numeric", month: "long", year: "numeric"
                                })}
                            </p>
                        </div>
                        <span className={`text-sm font-medium px-4 py-1.5 rounded-full capitalize ${statusColors[order.orderStatus]}`}>
                            {order.orderStatus}
                        </span>
                    </div>

                    {/* Tracking */}
                    {order.orderStatus !== "cancelled" && (
                        <div className="bg-white rounded-2xl border p-6 mb-6" style={{ borderColor: "var(--border)" }}>
                            <h2 className="font-bold text-gray-800 mb-6">Order Tracking</h2>
                            <div className="flex items-center justify-between relative">
                                {/* Line */}
                                <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 z-0" />
                                <div
                                    className="absolute top-4 left-0 h-0.5 bg-orange-500 z-0 transition-all"
                                    style={{
                                        width: currentStepIndex < 0
                                            ? "0%"
                                            : `${(currentStepIndex / (trackingSteps.length - 1)) * 100}%`
                                    }}
                                />

                                {trackingSteps.map((step, i) => (
                                    <div key={step.step} className="flex flex-col items-center gap-2 z-10">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors
                                            ${i <= currentStepIndex
                                                ? "bg-orange-500 text-white"
                                                : "bg-gray-200 text-gray-400"
                                            }`}
                                        >
                                            {i <= currentStepIndex ? "✓" : i + 1}
                                        </div>
                                        <p className={`text-xs text-center ${i <= currentStepIndex ? "text-orange-500 font-medium" : "text-gray-400"}`}>
                                            {step.label}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        {/* Order Items */}
                        <div className="md:col-span-2 bg-white rounded-2xl border p-6" style={{ borderColor: "var(--border)" }}>
                            <h2 className="font-bold text-gray-800 mb-4">Order Items</h2>
                            <div className="flex flex-col gap-4">
                                {order.items.map((item, i) => (
                                    <div key={i} className="flex gap-4 py-3 border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                                        <img
                                            src={item.coverImage}
                                            alt={item.title}
                                            className="w-16 h-20 object-cover rounded-xl"
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).src =
                                                    "https://via.placeholder.com/64x80?text=Book"
                                            }}
                                        />
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-800 text-sm">
                                                {item.title}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Qty: {item.quantity}
                                            </p>
                                            <p className="text-orange-500 font-bold text-sm mt-1">
                                                Rs. {item.price.toLocaleString()} each
                                            </p>
                                        </div>
                                        <p className="font-bold text-gray-800 text-sm">
                                            Rs. {(item.price * item.quantity).toLocaleString()}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Shipping Address */}
                        <div className="bg-white rounded-2xl border p-6" style={{ borderColor: "var(--border)" }}>
                            <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <MapPin size={16} className="text-orange-500" />
                                Delivery Address
                            </h2>
                            <div className="text-sm text-gray-600 flex flex-col gap-1">
                                <p className="font-medium text-gray-800">{order.shippingAddress.fullName}</p>
                                <p>{order.shippingAddress.street}</p>
                                <p>{order.shippingAddress.city}, {order.shippingAddress.province}</p>
                                <p>{order.shippingAddress.country}</p>
                                <p className="mt-1 text-orange-500">{order.shippingAddress.phone}</p>
                            </div>
                        </div>

                        {/* Payment Summary */}
                        <div className="bg-white rounded-2xl border p-6" style={{ borderColor: "var(--border)" }}>
                            <h2 className="font-bold text-gray-800 mb-4">Payment Summary</h2>
                            <div className="flex flex-col gap-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Subtotal</span>
                                    <span>Rs. {order.totalAmount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Delivery</span>
                                    <span>{order.deliveryCharges === 0 ? "FREE" : `Rs. ${order.deliveryCharges}`}</span>
                                </div>
                                {order.discount > 0 && (
                                    <div className="flex justify-between text-green-600">
                                        <span>Discount</span>
                                        <span>- Rs. {order.discount.toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-base border-t pt-2" style={{ borderColor: "var(--border)" }}>
                                    <span>Total</span>
                                    <span className="text-orange-500">
                                        Rs. {order.finalAmount.toLocaleString()}
                                    </span>
                                </div>
                                <div className="flex justify-between mt-1">
                                    <span className="text-gray-500">Payment</span>
                                    <span className="font-medium uppercase">{order.paymentMethod}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Status</span>
                                    <span className={`font-medium capitalize ${order.paymentStatus === "paid" ? "text-green-600" : "text-yellow-600"}`}>
                                        {order.paymentStatus}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Cancel Button */}
                    {["pending", "confirmed"].includes(order.orderStatus) && (
                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={handleCancel}
                                disabled={cancelling}
                                className="flex items-center gap-2 border-2 border-red-400 text-red-500 px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-60"
                            >
                                {cancelling && <Loader2 size={16} className="animate-spin" />}
                                {cancelling ? "Cancelling..." : "Cancel Order"}
                            </button>
                        </div>
                    )}

                    {/* Cancel Reason */}
                    {order.orderStatus === "cancelled" && order.cancelReason && (
                        <div className="mt-6 bg-red-50 rounded-xl p-4 border border-red-100">
                            <p className="text-sm text-red-600">
                                <span className="font-medium">Cancel Reason: </span>
                                {order.cancelReason}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

export default OrderDetail
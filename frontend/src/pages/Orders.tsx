// src/pages/Orders.tsx
import { useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Helmet } from "react-helmet-async"
import { Package, ChevronRight } from "lucide-react"
import api from "../api/axios"
import type { Order } from "../types"
import { APP_NAME } from "../utils/constants"

const statusColors: Record<string, string> = {
    pending:    "bg-yellow-100 text-yellow-700",
    confirmed:  "bg-blue-100 text-blue-700",
    processing: "bg-purple-100 text-purple-700",
    shipped:    "bg-indigo-100 text-indigo-700",
    delivered:  "bg-green-100 text-green-700",
    cancelled:  "bg-red-100 text-red-700"
}

const Orders = () => {
    const [page, setPage] = useState(1)

    const { data, isLoading } = useQuery({
        queryKey: ["orders", page],
        queryFn:  async () => {
            const res = await api.get(`/orders?page=${page}&limit=10`)
            return res.data.data
        }
    })

    const orders: Order[] = data?.orders    || []
    const totalPages      = data?.totalPages || 1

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
                <title>My Orders - {APP_NAME}</title>
            </Helmet>

            <div className="min-h-screen w-full" style={{ background: "var(--background)" }}>
                <div className="w-full max-w-4xl mx-auto px-6 py-8">

                    <h1 className="text-2xl font-bold text-gray-800 mb-8">
                        My Orders
                    </h1>

                    {orders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Package size={64} className="text-gray-200" />
                            <p className="text-gray-500 text-lg">No orders yet!</p>
                            <Link
                                to="/books"
                                className="bg-orange-500 text-white px-6 py-3 rounded-xl font-medium hover:bg-orange-600"
                            >
                                Start Shopping
                            </Link>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {orders.map(order => (
                                <Link
                                    key={order._id}
                                    to={`/orders/${order._id}`}
                                    className="bg-white rounded-2xl border p-5 hover:shadow-md transition-shadow group"
                                    style={{ borderColor: "var(--border)" }}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <div>
                                            <p className="font-bold text-gray-800 text-sm">
                                                #{order.orderNumber}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {new Date(order.createdAt).toLocaleDateString("en-PK", {
                                                    day:   "numeric",
                                                    month: "long",
                                                    year:  "numeric"
                                                })}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`text-xs font-medium px-3 py-1 rounded-full capitalize ${statusColors[order.orderStatus]}`}>
                                                {order.orderStatus}
                                            </span>
                                            <ChevronRight
                                                size={18}
                                                className="text-gray-400 group-hover:text-orange-500 transition-colors"
                                            />
                                        </div>
                                    </div>

                                    {/* Items Preview */}
                                    <div className="flex gap-2 mb-3">
                                        {order.items.slice(0, 3).map((item, i) => (
                                            <div
                                                key={i}
                                                className="w-12 h-16 bg-gray-100 rounded-lg overflow-hidden"
                                            >
                                                <img
                                                    src={item.coverImage}
                                                    alt={item.title}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src =
                                                            "https://via.placeholder.com/50x65?text=Book"
                                                    }}
                                                />
                                            </div>
                                        ))}
                                        {order.items.length > 3 && (
                                            <div className="w-12 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-500">
                                                +{order.items.length - 3}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500">
                                            {order.items.length} item{order.items.length > 1 ? "s" : ""}
                                        </span>
                                        <span className="font-bold text-orange-500">
                                            Rs. {order.finalAmount.toLocaleString()}
                                        </span>
                                    </div>
                                </Link>
                            ))}

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex justify-center gap-2 mt-4">
                                    <button
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        className="px-4 py-2 rounded-xl border text-sm disabled:opacity-50"
                                        style={{ borderColor: "var(--border)" }}
                                    >
                                        Previous
                                    </button>
                                    <button
                                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                        disabled={page === totalPages}
                                        className="px-4 py-2 rounded-xl border text-sm disabled:opacity-50"
                                        style={{ borderColor: "var(--border)" }}
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

export default Orders
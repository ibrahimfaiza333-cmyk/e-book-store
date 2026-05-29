// src/pages/admin/ManageOrders.tsx

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Helmet } from "react-helmet-async"
import { Eye, Loader2 } from "lucide-react"
import axios from "axios"

import api from "../../api/axios"
import AdminLayout from "../../components/admin/AdminLayout"
import toast from "react-hot-toast"

import type { Order } from "../../types"
import { APP_NAME } from "../../utils/constants"

const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-blue-100 text-blue-700",
    processing: "bg-purple-100 text-purple-700",
    shipped: "bg-indigo-100 text-indigo-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
}

const statuses = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
]

const ManageOrders = () => {
    const queryClient = useQueryClient()

    const [page, setPage] = useState(1)
    const [filterStatus, setFilterStatus] = useState("")
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
    const [newStatus, setNewStatus] = useState("")
    const [updating, setUpdating] = useState(false)

    const { data, isLoading } = useQuery({
        queryKey: ["adminOrders", page, filterStatus],

        queryFn: async () => {
            const params = new URLSearchParams({
                page: String(page),
                limit: "10",
                ...(filterStatus && { orderStatus: filterStatus }),
            })

            const res = await api.get(`/admin/orders?${params}`)

            return res.data.data
        },
    })

    const orders: Order[] = data?.orders || []
    const totalPages: number = data?.totalPages || 1

    const handleUpdateStatus = async () => {
        if (!selectedOrder || !newStatus) return

        try {
            setUpdating(true)

            await api.patch(
                `/admin/orders/${selectedOrder._id}/status`,
                {
                    orderStatus: newStatus,
                }
            )

            queryClient.invalidateQueries({
                queryKey: ["adminOrders"],
            })

            toast.success("Status updated!")

            setSelectedOrder(null)
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to update order status"
                )
            } else {
                toast.error("Something went wrong")
            }
        } finally {
            setUpdating(false)
        }
    }

    return (
        <>
            <Helmet>
                <title>
                    Manage Orders - {APP_NAME} Admin
                </title>
            </Helmet>

            <AdminLayout title="Manage Orders">
                <div className="flex flex-col gap-6">

                    {/* Filters */}
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => {
                                setFilterStatus("")
                                setPage(1)
                            }}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors
                                ${
                                    !filterStatus
                                        ? "bg-orange-500 text-white"
                                        : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
                                }`}
                        >
                            All
                        </button>

                        {statuses.map((status) => (
                            <button
                                key={status}
                                onClick={() => {
                                    setFilterStatus(status)
                                    setPage(1)
                                }}
                                className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors
                                    ${
                                        filterStatus === status
                                            ? "bg-orange-500 text-white"
                                            : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
                                    }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>

                    {/* Orders Table */}
                    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">

                                <thead>
                                    <tr className="bg-gray-50 text-left text-gray-500 text-xs uppercase">
                                        <th className="px-6 py-4 font-medium">
                                            Order
                                        </th>

                                        <th className="px-6 py-4 font-medium">
                                            Customer
                                        </th>

                                        <th className="px-6 py-4 font-medium">
                                            Items
                                        </th>

                                        <th className="px-6 py-4 font-medium">
                                            Amount
                                        </th>

                                        <th className="px-6 py-4 font-medium">
                                            Payment
                                        </th>

                                        <th className="px-6 py-4 font-medium">
                                            Status
                                        </th>

                                        <th className="px-6 py-4 font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {isLoading ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-6 py-12 text-center"
                                            >
                                                <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
                                            </td>
                                        </tr>
                                    ) : orders.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-6 py-12 text-center text-gray-500"
                                            >
                                                No orders found
                                            </td>
                                        </tr>
                                    ) : (
                                        orders.map((order: Order) => (
                                            <tr
                                                key={order._id}
                                                className="border-t border-gray-100 hover:bg-gray-50"
                                            >
                                                {/* Order */}
                                                <td className="px-6 py-4">
                                                    <p className="font-medium text-gray-800">
                                                        #{order.orderNumber}
                                                    </p>

                                                    <p className="text-xs text-gray-400">
                                                        {new Date(
                                                            order.createdAt
                                                        ).toLocaleDateString()}
                                                    </p>
                                                </td>

                                                {/* Customer */}
                                                <td className="px-6 py-4">
                                                    <p className="text-gray-700">
                                                        {typeof order.user !== "string"
                                                            ? order.user?.fullName
                                                            : "N/A"}
                                                    </p>

                                                    <p className="text-xs text-gray-400">
                                                        {typeof order.user !== "string"
                                                            ? order.user?.phone
                                                            : ""}
                                                    </p>
                                                </td>

                                                {/* Items */}
                                                <td className="px-6 py-4 text-gray-600">
                                                    {order.items.length} item
                                                    {order.items.length > 1
                                                        ? "s"
                                                        : ""}
                                                </td>

                                                {/* Amount */}
                                                <td className="px-6 py-4 font-medium text-orange-500">
                                                    Rs.{" "}
                                                    {order.finalAmount.toLocaleString()}
                                                </td>

                                                {/* Payment */}
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`text-xs px-2 py-1 rounded-full font-medium capitalize
                                                        ${
                                                            order.paymentStatus ===
                                                            "paid"
                                                                ? "bg-green-100 text-green-700"
                                                                : "bg-yellow-100 text-yellow-700"
                                                        }`}
                                                    >
                                                        {order.paymentStatus}
                                                    </span>
                                                </td>

                                                {/* Status */}
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColors[order.orderStatus]}`}
                                                    >
                                                        {order.orderStatus}
                                                    </span>
                                                </td>

                                                {/* Actions */}
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedOrder(order)
                                                            setNewStatus(
                                                                order.orderStatus
                                                            )
                                                        }}
                                                        className="text-gray-400 hover:text-orange-500"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex justify-center gap-2 p-4 border-t border-gray-100">

                                <button
                                    onClick={() =>
                                        setPage((prev) =>
                                            Math.max(1, prev - 1)
                                        )
                                    }
                                    disabled={page === 1}
                                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm disabled:opacity-50"
                                >
                                    Prev
                                </button>

                                <span className="px-3 py-1.5 text-sm text-gray-600">
                                    {page} / {totalPages}
                                </span>

                                <button
                                    onClick={() =>
                                        setPage((prev) =>
                                            Math.min(totalPages, prev + 1)
                                        )
                                    }
                                    disabled={page === totalPages}
                                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Modal */}
                {selectedOrder && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">

                        <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

                            {/* Header */}
                            <div className="flex justify-between items-center p-6 border-b border-gray-100">
                                <h2 className="font-bold text-gray-800">
                                    Order #{selectedOrder.orderNumber}
                                </h2>

                                <button
                                    onClick={() => setSelectedOrder(null)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="p-6 flex flex-col gap-4">

                                {/* Items */}
                                <div>
                                    <h3 className="font-medium text-gray-700 mb-2 text-sm">
                                        Items
                                    </h3>

                                    {selectedOrder.items.map((item, index) => (
                                        <div
                                            key={index}
                                            className="flex gap-3 py-2 border-b border-gray-50 last:border-0"
                                        >
                                            <img
                                                src={item.coverImage}
                                                alt={item.title}
                                                className="w-10 h-14 object-cover rounded-lg"
                                            />

                                            <div>
                                                <p className="text-sm text-gray-800">
                                                    {item.title}
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    x{item.quantity} × Rs.{" "}
                                                    {item.price.toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Address */}
                                <div>
                                    <h3 className="font-medium text-gray-700 mb-1 text-sm">
                                        Delivery Address
                                    </h3>

                                    <p className="text-sm text-gray-600">
                                        {
                                            selectedOrder.shippingAddress
                                                .fullName
                                        }{" "}
                                        |{" "}
                                        {
                                            selectedOrder.shippingAddress
                                                .phone
                                        }
                                    </p>

                                    <p className="text-sm text-gray-600">
                                        {
                                            selectedOrder.shippingAddress
                                                .street
                                        }
                                        ,{" "}
                                        {
                                            selectedOrder.shippingAddress.city
                                        }
                                    </p>
                                </div>

                                {/* Total */}
                                <div className="flex justify-between text-sm font-medium border-t border-gray-100 pt-3">
                                    <span>Total Amount</span>

                                    <span className="text-orange-500">
                                        Rs.{" "}
                                        {selectedOrder.finalAmount.toLocaleString()}
                                    </span>
                                </div>

                                {/* Update Status */}
                                {selectedOrder.orderStatus !== "cancelled" &&
                                    selectedOrder.orderStatus !==
                                        "delivered" && (
                                        <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">

                                            <label className="text-sm font-medium text-gray-700">
                                                Update Status
                                            </label>

                                            <div className="flex gap-2">

                                                <select
                                                    value={newStatus}
                                                    onChange={(e) =>
                                                        setNewStatus(
                                                            e.target.value
                                                        )
                                                    }
                                                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-orange-400"
                                                >
                                                    {statuses.map((status) => (
                                                        <option
                                                            key={status}
                                                            value={status}
                                                            className="capitalize"
                                                        >
                                                            {status}
                                                        </option>
                                                    ))}
                                                </select>

                                                <button
                                                    onClick={
                                                        handleUpdateStatus
                                                    }
                                                    disabled={updating}
                                                    className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-xl text-sm hover:bg-orange-600 disabled:opacity-60"
                                                >
                                                    {updating && (
                                                        <Loader2
                                                            size={14}
                                                            className="animate-spin"
                                                        />
                                                    )}

                                                    Update
                                                </button>
                                            </div>
                                        </div>
                                    )}
                            </div>
                        </div>
                    </div>
                )}
            </AdminLayout>
        </>
    )
}

export default ManageOrders
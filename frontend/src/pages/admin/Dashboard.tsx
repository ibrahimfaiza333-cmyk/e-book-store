// src/pages/admin/Dashboard.tsx
import { useQuery } from "@tanstack/react-query"
import { Helmet } from "react-helmet-async"
import {
    Users, BookOpen, ShoppingBag,
    DollarSign, AlertTriangle
} from "lucide-react"
import { Link } from "react-router-dom"
import api from "../../api/axios"
import AdminLayout from "../../components/admin/AdminLayout"
import StatsCard   from "../../components/admin/StatsCard"
import { APP_NAME } from "../../utils/constants"
import type { Book, Order } from "@/types"

const statusColors: Record<string, string> = {
    pending:    "bg-yellow-100 text-yellow-700",
    confirmed:  "bg-blue-100 text-blue-700",
    processing: "bg-purple-100 text-purple-700",
    shipped:    "bg-indigo-100 text-indigo-700",
    delivered:  "bg-green-100 text-green-700",
    cancelled:  "bg-red-100 text-red-700"
}

const Dashboard = () => {
    const { data, isLoading } = useQuery({
        queryKey: ["adminDashboard"],
        queryFn:  async () => {
            const res = await api.get("/admin/dashboard/stats")
            return res.data.data
        }
    })

    const stats        = data?.stats        || {}
    const recentOrders = data?.recentOrders || []
    const lowStock     = data?.lowStockBooks || []

    return (
        <>
            <Helmet>
                <title>Dashboard - {APP_NAME} Admin</title>
            </Helmet>

            <AdminLayout title="Dashboard">
                {isLoading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="flex flex-col gap-6">

                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <StatsCard
                                title="Total Users"
                                value={stats.totalUsers || 0}
                                icon={<Users size={24} className="text-blue-500" />}
                                color="bg-blue-50"
                            />
                            <StatsCard
                                title="Total Books"
                                value={stats.totalBooks || 0}
                                icon={<BookOpen size={24} className="text-green-500" />}
                                color="bg-green-50"
                            />
                            <StatsCard
                                title="Total Orders"
                                value={stats.totalOrders || 0}
                                icon={<ShoppingBag size={24} className="text-purple-500" />}
                                color="bg-purple-50"
                            />
                            <StatsCard
                                title="Total Revenue"
                                value={`Rs. ${(stats.totalRevenue || 0).toLocaleString()}`}
                                icon={<DollarSign size={24} className="text-orange-500" />}
                                color="bg-orange-50"
                                sub={`Avg: Rs. ${(stats.avgOrderValue || 0).toLocaleString()}`}
                            />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                            {/* Recent Orders */}
                            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="font-bold text-gray-800">Recent Orders</h2>
                                    <Link
                                        to="/admin/orders"
                                        className="text-sm text-orange-500 hover:text-orange-600"
                                    >
                                        View All
                                    </Link>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-left text-gray-400 border-b border-gray-100">
                                                <th className="pb-3 font-medium">Order</th>
                                                <th className="pb-3 font-medium">Customer</th>
                                                <th className="pb-3 font-medium">Amount</th>
                                                <th className="pb-3 font-medium">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recentOrders.map((order: Order) => (
                                                <tr key={order._id} className="border-b border-gray-50 last:border-0">
                                                    <td className="py-3">
                                                        <Link
                                                            to={`/admin/orders`}
                                                            className="font-medium text-gray-800 hover:text-orange-500"
                                                        >
                                                            #{order.orderNumber}
                                                        </Link>
                                                    </td>
                                                    <td className="py-3 text-gray-600">
                                                        {order.user?.fullName || "N/A"}
                                                    </td>
                                                    <td className="py-3 font-medium text-gray-800">
                                                        Rs. {order.finalAmount?.toLocaleString()}
                                                    </td>
                                                    <td className="py-3">
                                                        <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColors[order.orderStatus]}`}>
                                                            {order.orderStatus}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Low Stock */}
                            <div className="bg-white rounded-2xl border border-gray-100 p-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <AlertTriangle size={18} className="text-orange-500" />
                                    <h2 className="font-bold text-gray-800">Low Stock Alert</h2>
                                </div>

                                {lowStock.length === 0 ? (
                                    <p className="text-sm text-gray-500">All books well stocked!</p>
                                ) : (
                                    <div className="flex flex-col gap-3">
                                        {lowStock.map((book: Book) => (
                                            <div key={book._id} className="flex items-center justify-between">
                                                <p className="text-sm text-gray-700 line-clamp-1 flex-1">
                                                    {book.title}
                                                </p>
                                                <span className={`text-xs font-bold ml-2 px-2 py-0.5 rounded-full
                                                    ${book.stock === 0
                                                        ? "bg-red-100 text-red-600"
                                                        : "bg-yellow-100 text-yellow-700"
                                                    }`}
                                                >
                                                    {book.stock === 0 ? "Out" : `${book.stock} left`}
                                                </span>
                                            </div>
                                        ))}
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

export default Dashboard
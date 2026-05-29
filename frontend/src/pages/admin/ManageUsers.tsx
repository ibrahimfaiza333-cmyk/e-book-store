// src/pages/admin/ManageUsers.tsx
import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Helmet } from "react-helmet-async"
import { Search, Ban, Loader2, Trash2 } from "lucide-react"
import api from "../../api/axios"
import AdminLayout from "../../components/admin/AdminLayout"
import toast from "react-hot-toast"
import { APP_NAME } from "../../utils/constants"

const ManageUsers = () => {
    const queryClient  = useQueryClient()
    const [search,     setSearch]     = useState("")
    const [page,       setPage]       = useState(1)
    const [banningId,  setBanningId]  = useState<string | null>(null)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const { data, isLoading } = useQuery({
        queryKey: ["adminUsers", search, page],
        queryFn:  async () => {
            const params = new URLSearchParams({
                page:   String(page),
                limit:  "10",
                role:   "user",
                ...(search && { search })
            })
            const res = await api.get(`/admin/users?${params}`)
            return res.data.data
        }
    })

    const users:      any[]  = data?.users      || []
    const total:      number = data?.total       || 0
    const totalPages: number = data?.totalPages  || 1

    // ── Ban / Unban ──────────────────────────────────────────────
    const handleBan = async (userId: string) => {
        try {
            setBanningId(userId)
            const res = await api.patch(`/admin/users/${userId}/ban`)
            queryClient.invalidateQueries({ queryKey: ["adminUsers"] })
            toast.success(res.data.data.message || "User status updated!")
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed!")
        } finally {
            setBanningId(null)
        }
    }

    // ── Delete ───────────────────────────────────────────────────
    const handleDelete = async (userId: string) => {
        if (!confirm("Are you sure you want to delete this user?")) return
        try {
            setDeletingId(userId)
            await api.delete(`/admin/users/${userId}`)
            queryClient.invalidateQueries({ queryKey: ["adminUsers"] })
            toast.success("User deleted!")
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed!")
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <>
            <Helmet>
                <title>Manage Users - {APP_NAME} Admin</title>
            </Helmet>

            <AdminLayout title="Manage Users">
                <div className="flex flex-col gap-6">

                    {/* Header */}
                    <div className="flex items-center justify-between">
                        {/* Search */}
                        <form
                            onSubmit={(e) => { e.preventDefault(); setPage(1) }}
                            className="flex items-center bg-white border border-gray-200 rounded-xl px-4 py-2.5 gap-2 w-72"
                        >
                            <Search size={16} className="text-gray-400 shrink-0" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value)
                                    setPage(1)
                                }}
                                placeholder="Search by name, email, phone..."
                                className="outline-none text-sm flex-1 bg-transparent"
                            />
                        </form>

                        {/* Total */}
                        <p className="text-sm text-gray-500">
                            Total: <span className="font-bold text-gray-800">{total}</span> users
                        </p>
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50 text-left text-gray-500 text-xs uppercase tracking-wide">
                                        <th className="px-6 py-4 font-medium">User</th>
                                        <th className="px-6 py-4 font-medium">Phone</th>
                                        <th className="px-6 py-4 font-medium">Address</th>
                                        <th className="px-6 py-4 font-medium">Joined</th>
                                        <th className="px-6 py-4 font-medium">Status</th>
                                        <th className="px-6 py-4 font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isLoading ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-16 text-center">
                                                <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
                                            </td>
                                        </tr>
                                    ) : users.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-16 text-center text-gray-500">
                                                No users found
                                            </td>
                                        </tr>
                                    ) : users.map((user) => (
                                        <tr
                                            key={user._id}
                                            className="border-t border-gray-100 hover:bg-gray-50 transition-colors"
                                        >
                                            {/* User Info */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    {/* Avatar */}
                                                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-500 font-bold text-sm shrink-0">
                                                        {user.fullName?.charAt(0)?.toUpperCase() || "U"}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-800">
                                                            {user.fullName}
                                                        </p>
                                                        <p className="text-xs text-gray-400">
                                                            {user.email}
                                                        </p>
                                                        <p className="text-xs text-gray-400">
                                                            @{user.username}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Phone */}
                                            <td className="px-6 py-4 text-gray-600">
                                                {user.phone || "—"}
                                            </td>

                                            {/* Address */}
                                            <td className="px-6 py-4 text-gray-500 text-xs">
                                                {user.addresses?.[0]
                                                    ? `${user.addresses[0].city}, ${user.addresses[0].province}`
                                                    : "—"
                                                }
                                            </td>

                                            {/* Joined */}
                                            <td className="px-6 py-4 text-gray-500 text-xs">
                                                {new Date(user.createdAt).toLocaleDateString("en-PK", {
                                                    day:   "numeric",
                                                    month: "short",
                                                    year:  "numeric"
                                                })}
                                            </td>

                                            {/* Status */}
                                            <td className="px-6 py-4">
                                                <span className={`text-xs px-2.5 py-1 rounded-full font-medium
                                                    ${user.isActive
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                    }`}
                                                >
                                                    {user.isActive ? "Active" : "Banned"}
                                                </span>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {/* Ban / Unban */}
                                                    <button
                                                        onClick={() => handleBan(user._id)}
                                                        disabled={banningId === user._id}
                                                        title={user.isActive ? "Ban User" : "Unban User"}
                                                        className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors
                                                            ${user.isActive
                                                                ? "border-red-200 text-red-500 hover:bg-red-50"
                                                                : "border-green-200 text-green-500 hover:bg-green-50"
                                                            } disabled:opacity-50`}
                                                    >
                                                        {banningId === user._id
                                                            ? <Loader2 size={12} className="animate-spin" />
                                                            : <Ban     size={12} />
                                                        }
                                                        {user.isActive ? "Ban" : "Unban"}
                                                    </button>

                                                    {/* Delete */}
                                                    <button
                                                        onClick={() => handleDelete(user._id)}
                                                        disabled={deletingId === user._id}
                                                        title="Delete User"
                                                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-red-500 hover:border-red-200 transition-colors disabled:opacity-50"
                                                    >
                                                        {deletingId === user._id
                                                            ? <Loader2 size={12} className="animate-spin" />
                                                            : <Trash2  size={12} />
                                                        }
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
                                <p className="text-sm text-gray-500">
                                    Page {page} of {totalPages}
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        className="px-4 py-2 rounded-xl border border-gray-200 text-sm disabled:opacity-50 hover:border-orange-300 transition-colors"
                                    >
                                        Previous
                                    </button>

                                    {/* Page Numbers */}
                                    {[...Array(Math.min(5, totalPages))].map((_, i) => {
                                        const pageNum = i + 1
                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => setPage(pageNum)}
                                                className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors
                                                    ${page === pageNum
                                                        ? "bg-orange-500 text-white"
                                                        : "border border-gray-200 hover:border-orange-300 text-gray-600"
                                                    }`}
                                            >
                                                {pageNum}
                                            </button>
                                        )
                                    })}

                                    <button
                                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                        disabled={page === totalPages}
                                        className="px-4 py-2 rounded-xl border border-gray-200 text-sm disabled:opacity-50 hover:border-orange-300 transition-colors"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </AdminLayout>
        </>
    )
}

export default ManageUsers



// src/pages/admin/ManageBooks.tsx
import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Helmet } from "react-helmet-async"
import {
    Plus, Search, Pencil,
    Trash2, ToggleLeft, ToggleRight, Loader2
} from "lucide-react"
import { useForm } from "react-hook-form"
import api from "../../api/axios"
import AdminLayout from "../../components/admin/AdminLayout"
import toast from "react-hot-toast"
import type { Book, Category } from "../../types"
import { APP_NAME } from "../../utils/constants"
import axios from "axios"
interface BookForm {
    title:         string
    description:   string
    author:        string
    publisher:     string
    category:      string
    price:         number
    originalPrice: number
    stock:         number
    pages:         number
    language:      string
    isbn:          string
    isFeatured:    boolean
    isBestseller:  boolean
}

const ManageBooks = () => {
    const queryClient = useQueryClient()
    const [search,      setSearch]      = useState("")
    const [page,        setPage]        = useState(1)
    const [showModal,   setShowModal]   = useState(false)
    const [editBook,    setEditBook]    = useState<Book | null>(null)
    const [loading,     setLoading]     = useState(false)
    const [deleteId,    setDeleteId]    = useState<string | null>(null)

    const { register, handleSubmit, reset, setValue } = useForm<BookForm>()

    // Books
    const { data, isLoading } = useQuery({
        queryKey: ["adminBooks", search, page],
        queryFn:  async () => {
            const params = new URLSearchParams({
                page:   String(page),
                limit:  "10",
                search: search
            })
            const res = await api.get(`/admin/books?${params}`)
            return res.data.data
        }
    })

    // Categories
    const { data: categories } = useQuery({
        queryKey: ["categories"],
        queryFn:  async () => {
            const res = await api.get("/categories")
            return res.data.data as Category[]
        }
    })

    const books:      Book[]  = data?.books      || []
    const totalPages: number  = data?.totalPages  || 1

    const openAdd = () => {
        setEditBook(null)
        reset()
        setShowModal(true)
    }

    const openEdit = (book: Book) => {
        setEditBook(book)
        setValue("title",         book.title)
        setValue("description",   book.description)
        setValue("author",        book.author)
        setValue("publisher",     book.publisher || "")
        setValue("category",      typeof book.category === "object" ? book.category._id : book.category)
        setValue("price",         book.price)
        setValue("originalPrice", book.originalPrice)
        setValue("stock",         book.stock)
        setValue("pages",         book.pages || 0)
        setValue("language",      book.language)
        setValue("isbn",          book.isbn || "")
        setValue("isFeatured",    book.isFeatured)
        setValue("isBestseller",  book.isBestseller)
        setShowModal(true)
    }

    const onSubmit = async (data: BookForm) => {
        try {
            setLoading(true)
            if (editBook) {
                await api.patch(`/books/${editBook._id}`, data)
                toast.success("Book updated!")
            } else {
                await api.post("/books", data)
                toast.success("Book added!")
            }
            queryClient.invalidateQueries({ queryKey: ["adminBooks"] })
            setShowModal(false)
            reset()
        } catch (error: unknown) {
          if(axios.isAxiosError(error)){
            toast.error(error.response?.data?.message||"failed")

          }else{
            toast.error("something went wrong")
          }
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this book?")) return
        try {
            setDeleteId(id)
            await api.delete(`/books/${id}`)
            queryClient.invalidateQueries({ queryKey: ["adminBooks"] })
            toast.success("Book deleted!")
        } catch {
            toast.error("Failed!")
        } finally {
            setDeleteId(null)
        }
    }

    const handleToggle = async (id: string) => {
        try {
            await api.patch(`/admin/books/${id}/toggle-active`)
            queryClient.invalidateQueries({ queryKey: ["adminBooks"] })
            toast.success("Status updated!")
        } catch {
            toast.error("Failed!")
        }
    }

    return (
        <>
            <Helmet>
                <title>Manage Books - {APP_NAME} Admin</title>
            </Helmet>

            <AdminLayout title="Manage Books">
                <div className="flex flex-col gap-6">

                    {/* Header */}
                    <div className="flex flex-col sm:flex-row gap-3 justify-between">
                        <form
                            onSubmit={(e) => { e.preventDefault(); setPage(1) }}
                            className="flex items-center bg-white border border-gray-200 rounded-xl px-4 py-2.5 gap-2 w-full sm:w-72"
                        >
                            <Search size={16} className="text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search books..."
                                className="outline-none text-sm flex-1"
                            />
                        </form>

                        <button
                            onClick={openAdd}
                            className="flex items-center gap-2 bg-orange-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-orange-600 transition-colors"
                        >
                            <Plus size={16} />
                            Add Book
                        </button>
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50 text-left text-gray-500 text-xs uppercase">
                                        <th className="px-6 py-4 font-medium">Book</th>
                                        <th className="px-6 py-4 font-medium">Author</th>
                                        <th className="px-6 py-4 font-medium">Price</th>
                                        <th className="px-6 py-4 font-medium">Stock</th>
                                        <th className="px-6 py-4 font-medium">Status</th>
                                        <th className="px-6 py-4 font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isLoading ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center">
                                                <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
                                            </td>
                                        </tr>
                                    ) : books.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                                No books found
                                            </td>
                                        </tr>
                                    ) : books.map(book => (
                                        <tr key={book._id} className="border-t border-gray-100 hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={book.thumbnail}
                                                        alt={book.title}
                                                        className="w-10 h-14 object-cover rounded-lg"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src =
                                                                "https://via.placeholder.com/40x55?text=Book"
                                                        }}
                                                    />
                                                    <div>
                                                        <p className="font-medium text-gray-800 line-clamp-1">
                                                            {book.title}
                                                        </p>
                                                        <p className="text-xs text-gray-400">
                                                            {typeof book.category === "object"
                                                                ? book.category.name
                                                                : ""}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">{book.author}</td>
                                            <td className="px-6 py-4">
                                                <p className="font-medium text-orange-500">
                                                    Rs. {book.price.toLocaleString()}
                                                </p>
                                                <p className="text-xs text-gray-400 line-through">
                                                    Rs. {book.originalPrice.toLocaleString()}
                                                </p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-xs font-medium px-2 py-1 rounded-full
                                                    ${book.stock === 0
                                                        ? "bg-red-100 text-red-600"
                                                        : book.stock <= 5
                                                            ? "bg-yellow-100 text-yellow-700"
                                                            : "bg-green-100 text-green-700"
                                                    }`}
                                                >
                                                    {book.stock === 0 ? "Out" : `${book.stock} left`}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => handleToggle(book._id)}
                                                    className={book.isActive ? "text-green-500" : "text-gray-400"}
                                                >
                                                    {book.isActive
                                                        ? <ToggleRight size={24} />
                                                        : <ToggleLeft  size={24} />
                                                    }
                                                </button>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openEdit(book)}
                                                        className="text-gray-400 hover:text-orange-500"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(book._id)}
                                                        disabled={deleteId === book._id}
                                                        className="text-gray-400 hover:text-red-500"
                                                    >
                                                        {deleteId === book._id
                                                            ? <Loader2 size={16} className="animate-spin" />
                                                            : <Trash2  size={16} />
                                                        }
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
                            <div className="flex justify-center gap-2 p-4 border-t border-gray-100">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm disabled:opacity-50"
                                >
                                    Prev
                                </button>
                                <span className="px-3 py-1.5 text-sm text-gray-600">
                                    {page} / {totalPages}
                                </span>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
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
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between p-6 border-b border-gray-100">
                                <h2 className="font-bold text-gray-800 text-lg">
                                    {editBook ? "Edit Book" : "Add New Book"}
                                </h2>
                                <button
                                    onClick={() => { setShowModal(false); reset() }}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            </div>

                            <form onSubmit={handleSubmit(onSubmit)} className="p-6 flex flex-col gap-4">
                                {/* Title */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-sm font-medium text-gray-700">Title *</label>
                                    <input
                                        {...register("title", { required: true })}
                                        className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400"
                                    />
                                </div>

                                {/* Description */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-sm font-medium text-gray-700">Description *</label>
                                    <textarea
                                        {...register("description", { required: true })}
                                        rows={3}
                                        className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400 resize-none"
                                    />
                                </div>

                                {/* Author + Publisher */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Author *</label>
                                        <input
                                            {...register("author", { required: true })}
                                            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Publisher</label>
                                        <input
                                            {...register("publisher")}
                                            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400"
                                        />
                                    </div>
                                </div>

                                {/* Category + Language */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Category *</label>
                                        <select
                                            {...register("category", { required: true })}
                                            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400"
                                        >
                                            <option value="">Select</option>
                                            {categories?.map(cat => (
                                                <option key={cat._id} value={cat._id}>
                                                    {cat.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Language</label>
                                        <select
                                            {...register("language")}
                                            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400"
                                        >
                                            <option value="English">English</option>
                                            <option value="Urdu">Urdu</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Price + Original Price + Stock */}
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Price *</label>
                                        <input
                                            type="number"
                                            {...register("price", { required: true, min: 0 })}
                                            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Orig. Price *</label>
                                        <input
                                            type="number"
                                            {...register("originalPrice", { required: true, min: 0 })}
                                            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Stock *</label>
                                        <input
                                            type="number"
                                            {...register("stock", { required: true, min: 0 })}
                                            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400"
                                        />
                                    </div>
                                </div>

                                {/* Pages + ISBN */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Pages</label>
                                        <input
                                            type="number"
                                            {...register("pages")}
                                            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">ISBN</label>
                                        <input
                                            {...register("isbn")}
                                            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400"
                                        />
                                    </div>
                                </div>

                                {/* Checkboxes */}
                                <div className="flex gap-6">
                                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            {...register("isFeatured")}
                                            className="accent-orange-500"
                                        />
                                        Featured
                                    </label>
                                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            {...register("isBestseller")}
                                            className="accent-orange-500"
                                        />
                                        Bestseller
                                    </label>
                                </div>

                                {/* Buttons */}
                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex items-center gap-2 bg-orange-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-orange-600 disabled:opacity-60"
                                    >
                                        {loading && <Loader2 size={14} className="animate-spin" />}
                                        {editBook ? "Update" : "Add Book"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { setShowModal(false); reset() }}
                                        className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </AdminLayout>
        </>
    )
}

export default ManageBooks
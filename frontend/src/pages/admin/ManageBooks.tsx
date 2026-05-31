// src/pages/admin/ManageBooks.tsx
import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Helmet } from "react-helmet-async"
import {
    Plus, Search, Pencil,
    Trash2, ToggleLeft, ToggleRight, Loader2
} from "lucide-react"
import { useForm } from "react-hook-form"
import {
    createBook,
    updateBook,
    deleteBook,
} from "../../api/books.api"
import { getCategories } from "../../api/categories.api"
import {
    getAdminBooks,
    toggleBookActive,
} from "../../api/admin.api"
import { getApiErrorMessage } from "../../lib/api-error"
import { queryKeys } from "../../lib/query-keys"
import AdminLayout from "../../components/admin/AdminLayout"
import toast from "react-hot-toast"
import type { Book } from "../../types"
import { APP_NAME } from "../../utils/constants"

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
    const [search,              setSearch]              = useState("")
    const [page,                setPage]                = useState(1)
    const [showModal,           setShowModal]           = useState(false)
    const [editBook,            setEditBook]            = useState<Book | null>(null)
    const [loading,             setLoading]             = useState(false)
    const [deleteId,            setDeleteId]            = useState<string | null>(null)
    
    // Image state
    const [coverImageFile,      setCoverImageFile]      = useState<File | null>(null)
    const [coverImagePreview,   setCoverImagePreview]   = useState<string | null>(null)
    const [imagesFiles,         setImagesFiles]         = useState<File[]>([])
    const [imagesPreview,       setImagesPreview]       = useState<string[]>([])

    const { register, handleSubmit, reset, setValue } = useForm<BookForm>()

    // Books
    const { data, isLoading } = useQuery({
        queryKey: queryKeys.adminBooks(search, page),
        queryFn: () => getAdminBooks(page, 10, search),
    })

    // Categories
    const { data: categories } = useQuery({
        queryKey: queryKeys.categories,
        queryFn: getCategories,
    })

    const books:      Book[]  = data?.books      || []
    const totalPages: number  = data?.totalPages  || 1

    // Handle cover image selection
    const handleCoverImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Validate file type
        if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
            toast.error("Only jpg, jpeg, png, webp images are allowed")
            return
        }

        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5MB")
            return
        }

        setCoverImageFile(file)

        // Create preview
        const reader = new FileReader()
        reader.onloadend = () => {
            setCoverImagePreview(reader.result as string)
        }
        reader.readAsDataURL(file)
    }

    // Handle multiple images selection
    const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (!files) return

        const newFiles: File[] = []
        const newPreviews: string[] = []

        // Max 5 images
        const filesToAdd = Math.min(files.length, 5 - imagesFiles.length)

        for (let i = 0; i < filesToAdd; i++) {
            const file = files[i]

            // Validate file type
            if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
                toast.error(`File ${file.name} is not a valid image type`)
                continue
            }

            // Validate file size (5MB each)
            if (file.size > 5 * 1024 * 1024) {
                toast.error(`File ${file.name} is too large (max 5MB)`)
                continue
            }

            newFiles.push(file)

            // Create preview
            const reader = new FileReader()
            reader.onloadend = () => {
                newPreviews.push(reader.result as string)
                if (newPreviews.length === newFiles.length) {
                    setImagesPreview(prev => [...prev, ...newPreviews])
                }
            }
            reader.readAsDataURL(file)
        }

        setImagesFiles(prev => [...prev, ...newFiles])
    }

    // Remove image from selection
    const removeImage = (idx: number) => {
        setImagesFiles(prev => prev.filter((_, i) => i !== idx))
        setImagesPreview(prev => prev.filter((_, i) => i !== idx))
    }

    const openAdd = () => {
        setEditBook(null)
        reset()
        setCoverImageFile(null)
        setCoverImagePreview(null)
        setImagesFiles([])
        setImagesPreview([])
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
        setValue("originalPrice", book.price)
        setValue("stock",         book.stock)
        setValue("pages",         book.pages || 0)
        setValue("language",      book.language)
        setValue("isbn",          book.isbn || "")
        setValue("isFeatured",    book.isFeatured)
        setValue("isBestseller",  book.isBestseller)
        
        // Reset image state for edit
        setCoverImageFile(null)
        setCoverImagePreview(null)
        setImagesFiles([])
        setImagesPreview([])
        
        setShowModal(true)
    }

 const onSubmit = async (data: BookForm) => {
    try {
        setLoading(true)

        const formData = new FormData()

        formData.append("title", data.title)
        formData.append("description", data.description)
        formData.append("author", data.author)
        formData.append("publisher", data.publisher || "")
        formData.append("category", data.category)
        formData.append("price", String(data.price))
        formData.append("discountPrice", String(data.originalPrice))
        formData.append("stock", String(data.stock))
        formData.append("pages", String(data.pages || 0))
        formData.append("language", data.language)
        formData.append("isbn", data.isbn || "")
        formData.append("isFeatured", String(data.isFeatured))
        formData.append("isBestseller", String(data.isBestseller))

        if (coverImageFile) {
            formData.append("coverImage", coverImageFile)
        }

        imagesFiles.forEach(file => {
            formData.append("images", file)
        })

        if (editBook) {
            await updateBook(editBook._id, formData)
            toast.success("Book updated!")
        } else {
            await createBook(formData)
            toast.success("Book added!")
        }

        queryClient.invalidateQueries({ queryKey: queryKeys.adminBooksRoot })

        setShowModal(false)
        reset()
        setCoverImageFile(null)
        setCoverImagePreview(null)
        setImagesFiles([])
        setImagesPreview([])

    } catch (error) {
        toast.error(getApiErrorMessage(error, "Failed to save book"))
    } finally {
        setLoading(false)
    }
}
    const handleDelete = async (id: string) => {
        if (!confirm("Delete this book?")) return
        try {
            setDeleteId(id)
            await deleteBook(id)
            queryClient.invalidateQueries({ queryKey: queryKeys.adminBooksRoot })
            toast.success("Book deleted!")
        } catch {
            toast.error("Failed to delete book")
        } finally {
            setDeleteId(null)
        }
    }

    const handleToggle = async (id: string) => {
        try {
            await toggleBookActive(id)
            queryClient.invalidateQueries({ queryKey: queryKeys.adminBooksRoot })
            toast.success("Status updated!")
        } catch {
            toast.error("Failed to update status")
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
  src={book.coverImage ||    "https://via.placeholder.com/300x400?text=Book"
 }
  alt={book.title}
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
                                                    Rs. {book.price.toLocaleString()}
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
                                                    {book.isActive ? (
                                                        <ToggleRight size={18} />
                                                    ) : (
                                                        <ToggleLeft size={18} />
                                                    )}
                                                </button>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => openEdit(book)}
                                                        className="text-blue-500 hover:text-blue-700 p-1 hover:bg-blue-50 rounded-lg"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(book._id)}
                                                        disabled={deleteId === book._id}
                                                        className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded-lg disabled:opacity-50"
                                                    >
                                                        {deleteId === book._id ? (
                                                            <Loader2 size={16} className="animate-spin" />
                                                        ) : (
                                                            <Trash2 size={16} />
                                                        )}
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
                            <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white">
                                <h2 className="font-bold text-gray-800 text-lg">
                                    {editBook ? "Edit Book" : "Add New Book"}
                                </h2>
                                <button
                                    onClick={() => { 
                                        setShowModal(false)
                                        reset()
                                        setCoverImageFile(null)
                                        setCoverImagePreview(null)
                                        setImagesFiles([])
                                        setImagesPreview([])
                                    }}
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

                                {/* ━━━━━━━━━━ IMAGE UPLOADS ━━━━━━━━━━ */}
                                <div className="border-t border-gray-200 pt-4">
                                    
                                    {/* Cover Image Upload */}
                                    <div className="flex flex-col gap-1.5 mb-4">
                                        <label className="text-sm font-medium text-gray-700">Cover Image *</label>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/jpg,image/png,image/webp"
                                            onChange={(e) => handleCoverImageChange(e)}
                                            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400 file:mr-4 file:px-4 file:py-2.5 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200 cursor-pointer"
                                        />
                                        
                                        {/* New Cover Image Preview */}
                                        {coverImagePreview && (
                                            <div className="relative w-32 h-44 rounded-lg overflow-hidden border border-gray-200">
                                                <img
                                                    src={coverImagePreview}
                                                    alt="Cover preview"
                                                    className="w-full h-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setCoverImagePreview(null)
                                                        setCoverImageFile(null)
                                                    }}
                                                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-lg hover:bg-red-600 text-xs"
                                                >
                                                    ✕
                                                </button>
                                                <p className="absolute bottom-1 left-1 bg-black/50 text-white text-xs px-2 py-1 rounded">
                                                    New
                                                </p>
                                            </div>
                                        )}
                                        
                                        {/* Current Cover Image (Edit Mode) */}
                                        {editBook?.coverImage && !coverImagePreview && (
                                            <div className="relative w-32 h-44 rounded-lg overflow-hidden border border-gray-200">
                                                <img
                                                    src={editBook.coverImage}
                                                    alt="Current cover"
                                                    className="w-full h-full object-cover"
                                                />
                                                <p className="absolute bottom-1 left-1 bg-black/50 text-white text-xs px-2 py-1 rounded">
                                                    Current
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Additional Images Upload */}
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">
                                            Additional Images (Max 5)
                                        </label>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/jpeg,image/jpg,image/png,image/webp"
                                            onChange={(e) => handleImagesChange(e)}
                                            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400 file:mr-4 file:px-4 file:py-2.5 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200 cursor-pointer"
                                        />
                                        
                                        <p className="text-xs text-gray-500">
                                            {imagesPreview.length} / 5 images selected
                                        </p>
                                        
                                        {/* New Images Preview */}
                                        {imagesPreview.length > 0 && (
                                            <div className="grid grid-cols-5 gap-2">
                                                {imagesPreview.map((preview, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="relative w-20 h-24 rounded-lg overflow-hidden border border-gray-200"
                                                    >
                                                        <img
                                                            src={preview}
                                                            alt={`Preview ${idx}`}
                                                            className="w-full h-full object-cover"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => removeImage(idx)}
                                                            className="absolute top-1 right-1 bg-red-500 text-white p-0.5 rounded-lg hover:bg-red-600 text-xs"
                                                        >
                                                            ✕
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}

                                {/* Buttons */}
                                <div className="flex gap-3 pt-4 border-t border-gray-100">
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
                                        onClick={() => { 
                                            setShowModal(false)
                                            reset()
                                            setCoverImageFile(null)
                                            setCoverImagePreview(null)
                                            setImagesFiles([])
                                            setImagesPreview([])
                                        }}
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
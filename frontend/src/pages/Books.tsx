// src/pages/Books.tsx
import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Helmet } from "react-helmet-async"
import { Search, SlidersHorizontal, X } from "lucide-react"
import api from "../api/axios"
import BookCard from "../components/books/BooksCard"
import type{ Book, Category } from "../types"
import { APP_NAME } from "../utils/constants"

const Books = () => {
    const [searchParams, setSearchParams] = useSearchParams()
    const [search,    setSearch]    = useState(searchParams.get("search") || "")
    const [category,  setCategory]  = useState(searchParams.get("category") || "")
    const [language,  setLanguage]  = useState("")
    const [sortBy,    setSortBy]    = useState("createdAt")
    const [sortOrder, setSortOrder] = useState("desc")
    const [page,      setPage]      = useState(1)
    const [showFilter, setShowFilter] = useState(false)

    const limit = 12

    
    // Books query
    const { data, isLoading } = useQuery({
        queryKey: ["books", search, category, language, sortBy, sortOrder, page],
        queryFn: async () => {
            const params = new URLSearchParams()
            if (search)    params.set("search",    search)
            if (category)  params.set("category",  category)
            if (language)  params.set("language",  language)
            params.set("sortBy",    sortBy)
            params.set("sortOrder", sortOrder)
            params.set("page",      String(page))
            params.set("limit",     String(limit))
            const res = await api.get(`/books?${params}`)
            return res.data.data
        }
    })

    // Categories query
    const { data: categories } = useQuery({
        queryKey: ["categories"],
        queryFn: async () => {
            const res = await api.get("/categories")
            return res.data.data as Category[]
        }
    })

    const books: Book[]  = data?.books      || []
    const total: number  = data?.pagination?.total      || 0
    const totalPages     = data?.pagination?.totalPages || 1

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        setPage(1)
        setSearchParams(search ? { search } : {})
    }

    const clearFilters = () => {
        setSearch("")
        setCategory("")
        setLanguage("")
        setSortBy("createdAt")
        setSortOrder("desc")
        setPage(1)
        setSearchParams({})
    }

    return (
        <>
            <Helmet>
                <title>All Books - {APP_NAME}</title>
            </Helmet>

            <div className="w-full min-h-screen bg-[#FFFBF5]">
                <div className="w-full max-w-7xl mx-auto px-6 py-8">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">
                                All Books
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                {total} books available
                            </p>
                        </div>

                        {/* Search + Filter */}
                        <div className="flex gap-3">
                            <form
                                onSubmit={handleSearch}
                                className="flex items-center bg-white border border-gray-200 rounded-xl px-4 py-2.5 gap-2 flex-1 md:w-64"
                            >
                                <Search size={16} className="text-gray-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search books..."
                                    className="outline-none text-sm flex-1 bg-transparent"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => { setSearch(""); setPage(1) }}
                                    >
                                        <X size={14} className="text-gray-400" />
                                    </button>
                                )}
                            </form>

                            <button
                                onClick={() => setShowFilter(!showFilter)}
                                className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 hover:border-orange-400 transition-colors"
                            >
                                <SlidersHorizontal size={16} />
                                Filters
                            </button>
                        </div>
                    </div>

                    {/* Filters Panel */}
                    {showFilter && (
                        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">

                            {/* Category */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-medium text-gray-600 uppercase">
                                    Category
                                </label>
                                <select
                                    value={category}
                                    onChange={(e) => { setCategory(e.target.value); setPage(1) }}
                                    className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-orange-400"
                                >
                                    <option value="">All Categories</option>
                                    {categories?.map(cat => (
                                        <option key={cat._id} value={cat._id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Language */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-medium text-gray-600 uppercase">
                                    Language
                                </label>
                                <select
                                    value={language}
                                    onChange={(e) => { setLanguage(e.target.value); setPage(1) }}
                                    className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-orange-400"
                                >
                                    <option value="">All Languages</option>
                                    <option value="English">English</option>
                                    <option value="Urdu">Urdu</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            {/* Sort By */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-medium text-gray-600 uppercase">
                                    Sort By
                                </label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => { setSortBy(e.target.value); setPage(1) }}
                                    className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-orange-400"
                                >
                                    <option value="createdAt">Latest</option>
                                    <option value="price">Price</option>
                                    <option value="ratingsAverage">Rating</option>
                                </select>
                            </div>

                            {/* Sort Order */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-medium text-gray-600 uppercase">
                                    Order
                                </label>
                                <select
                                    value={sortOrder}
                                    onChange={(e) => { setSortOrder(e.target.value); setPage(1) }}
                                    className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-orange-400"
                                >
                                    <option value="desc">High to Low</option>
                                    <option value="asc">Low to High</option>
                                </select>
                            </div>

                            {/* Clear */}
                            <button
                                onClick={clearFilters}
                                className="text-sm text-red-500 hover:text-red-600 text-left"
                            >
                                Clear All Filters
                            </button>
                        </div>
                    )}

                    {/* Books Grid */}
                    {isLoading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {[...Array(12)].map((_, i) => (
                                <div
                                    key={i}
                                    className="bg-white rounded-2xl animate-pulse aspect-3/4"
                                />
                            ))}
                        </div>
                    ) : books.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <p className="text-4xl">📚</p>
                            <p className="text-gray-500 text-lg">No books found</p>
                            <button
                                onClick={clearFilters}
                                className="text-orange-500 text-sm hover:text-orange-600"
                            >
                                Clear filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {books.map(book => (
                                <BookCard key={book._id} book={book} />
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-2 mt-10">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="px-4 py-2 rounded-xl border border-gray-200 text-sm disabled:opacity-50 hover:border-orange-400 transition-colors"
                            >
                                Previous
                            </button>

                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setPage(i + 1)}
                                    className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors
                                        ${page === i + 1
                                            ? "bg-orange-500 text-white"
                                            : "border border-gray-200 hover:border-orange-400"
                                        }`}
                                >
                                    {i + 1}
                                </button>
                            ))}

                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="px-4 py-2 rounded-xl border border-gray-200 text-sm disabled:opacity-50 hover:border-orange-400 transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

export default Books
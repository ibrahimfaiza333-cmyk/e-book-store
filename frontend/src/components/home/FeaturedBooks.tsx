// src/components/home/FeaturedBooks.tsx
import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import api from "../../api/axios"
import BookCard from "../books/BooksCard"
import type{ Book } from "../../types"

const FeaturedBooks = () => {
    const { data: books, isLoading } = useQuery({
        queryKey: ["featuredBooks"],
        queryFn: async () => {
            const res = await api.get("/books/featured")
            return res.data.data as Book[]
        }
    })

    if (isLoading) {
        return (
            <div className="w-full max-w-7xl mx-auto px-6 py-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div
                            key={i}
                            className="bg-gray-100 rounded-2xl animate-pulse aspect-3/4"
                        />
                    ))}
                </div>
            </div>
        )
    }

    if (!books?.length) return null

    return (
        <section className="w-full py-12 bg-white">
            <div className="w-full max-w-7xl mx-auto px-6">

                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">
                            Featured Books
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Handpicked selections for you
                        </p>
                    </div>
                    <Link
                        to="/books"
                        className="flex items-center gap-1 text-orange-500 text-sm font-medium hover:text-orange-600"
                    >
                        View All
                        <ChevronRight size={16} />
                    </Link>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {books.map(book => (
                        <BookCard key={book._id} book={book} />
                    ))}
                </div>
            </div>
        </section>
    )
}

export default FeaturedBooks
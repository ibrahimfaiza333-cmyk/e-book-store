// src/components/home/Categories.tsx
import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { BookOpen } from "lucide-react"
import api from "../../api/axios"
import type { Category } from "../../types"

const Categories = () => {
    const { data: categories, isLoading } = useQuery({
        queryKey: ["categories"],
        queryFn: async () => {
            const res = await api.get("/categories")
            return res.data.data as Category[]
        }
    })

    if (isLoading) {
        return (
            <div className="w-full max-w-7xl mx-auto px-6 py-10">
                <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className="bg-gray-100 rounded-2xl animate-pulse h-28"
                        />
                    ))}
                </div>
            </div>
        )
    }

    if (!categories?.length) return null

    return (
        <section className="w-full py-12 bg-[#FFFBF5]">
            <div className="w-full max-w-7xl mx-auto px-6">

                {/* Header */}
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-800">
                        Browse by Category
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Find your perfect book
                    </p>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {categories.map(cat => (
                        <Link
                            key={cat._id}
                            to={`/books?category=${cat._id}`}
                            className="flex flex-col items-center gap-3 bg-white rounded-2xl p-4 border border-gray-100 hover:border-orange-300 hover:shadow-md transition-all group"
                        >
                            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center group-hover:bg-orange-500 transition-colors">
                                {cat.image ? (
                                    <img
                                        src={cat.image}
                                        alt={cat.name}
                                        className="w-8 h-8 object-contain"
                                    />
                                ) : (
                                    <BookOpen
                                        size={22}
                                        className="text-orange-500 group-hover:text-white transition-colors"
                                    />
                                )}
                            </div>
                            <span className="text-sm font-medium text-gray-700 text-center group-hover:text-orange-500 transition-colors">
                                {cat.name}
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Categories
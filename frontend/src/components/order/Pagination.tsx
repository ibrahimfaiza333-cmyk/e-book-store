import { ChevronLeft, ChevronRight } from "lucide-react"

interface PaginationProps {
    page: number
    totalPages: number
    setPage: React.Dispatch<React.SetStateAction<number>>
    /** Show numeric page buttons. Default: true */
    showPageNumbers?: boolean
}

const VISIBLE_PAGES = 5

function getPageRange(current: number, total: number): (number | "...")[] {
    if (total <= VISIBLE_PAGES) return Array.from({ length: total }, (_, i) => i + 1)

    const half = Math.floor(VISIBLE_PAGES / 2)
    let start = Math.max(2, current - half)
    let end = Math.min(total - 1, current + half)

    if (current - half <= 2) end = Math.min(total - 1, VISIBLE_PAGES - 1)
    if (current + half >= total - 1) start = Math.max(2, total - VISIBLE_PAGES + 1)

    const pages: (number | "...")[] = [1]
    if (start > 2) pages.push("...")
    for (let i = start; i <= end; i++) pages.push(i)
    if (end < total - 1) pages.push("...")
    pages.push(total)

    return pages
}

const Pagination = ({
    page,
    totalPages,
    setPage,
    showPageNumbers = true,
}: PaginationProps) => {
    if (totalPages <= 1) return null

    const pages = getPageRange(page, totalPages)

    const goTo = (target: number) => {
        const clamped = Math.max(1, Math.min(totalPages, target))
        setPage(clamped)
    }

    return (
        <nav
            role="navigation"
            aria-label="Pagination"
            className="flex items-center justify-center gap-1 mt-6 select-none"
        >
            {/* Previous */}
            <button
                onClick={() => goTo(page - 1)}
                disabled={page === 1}
                aria-label="Go to previous page"
                className={[
                    "inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-medium transition-all",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-1",
                    page === 1
                        ? "opacity-40 cursor-not-allowed border-gray-200 text-gray-400"
                        : "border-gray-200 text-gray-600 hover:border-orange-400 hover:text-orange-500 hover:bg-orange-50 active:scale-95",
                ].join(" ")}
            >
                <ChevronLeft size={15} />
                <span className="hidden sm:inline">Previous</span>
            </button>

            {/* Page numbers */}
            {showPageNumbers && (
                <ol className="flex items-center gap-1" aria-label="Page list">
                    {pages.map((p, idx) =>
                        p === "..." ? (
                            <li key={`ellipsis-${idx}`} aria-hidden="true">
                                <span className="px-2 py-2 text-sm text-gray-400 select-none">…</span>
                            </li>
                        ) : (
                            <li key={p}>
                                <button
                                    onClick={() => goTo(p)}
                                    aria-label={`Go to page ${p}`}
                                    aria-current={p === page ? "page" : undefined}
                                    className={[
                                        "w-9 h-9 rounded-xl text-sm font-medium transition-all",
                                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-1",
                                        p === page
                                            ? "bg-orange-500 text-white shadow-sm shadow-orange-200 cursor-default"
                                            : "text-gray-600 hover:bg-orange-50 hover:text-orange-500 active:scale-95",
                                    ].join(" ")}
                                >
                                    {p}
                                </button>
                            </li>
                        )
                    )}
                </ol>
            )}

            {/* Next */}
            <button
                onClick={() => goTo(page + 1)}
                disabled={page === totalPages}
                aria-label="Go to next page"
                className={[
                    "inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-medium transition-all",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-1",
                    page === totalPages
                        ? "opacity-40 cursor-not-allowed border-gray-200 text-gray-400"
                        : "border-gray-200 text-gray-600 hover:border-orange-400 hover:text-orange-500 hover:bg-orange-50 active:scale-95",
                ].join(" ")}
            >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight size={15} />
            </button>
        </nav>
    )
}

export default Pagination
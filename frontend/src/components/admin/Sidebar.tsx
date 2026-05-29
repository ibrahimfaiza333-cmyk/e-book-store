// src/components/admin/Sidebar.tsx
import { Link, useLocation } from "react-router-dom"
import {
    LayoutDashboard,
    BookOpen,
    ShoppingBag,
    Users,
    Tag,
    BarChart2,
    X
} from "lucide-react"

interface Props {
    isOpen:   boolean
    onClose:  () => void
}

const Sidebar = ({ isOpen, onClose }: Props) => {
    const location = useLocation()

    const links = [
        { to: "/admin",            icon: LayoutDashboard, label: "Dashboard"   },
        { to: "/admin/books",      icon: BookOpen,        label: "Books"       },
        { to: "/admin/orders",     icon: ShoppingBag,     label: "Orders"      },
        { to: "/admin/users",      icon: Users,           label: "Users"       },
        { to: "/admin/categories", icon: Tag,             label: "Categories"  },
        { to: "/admin/reports",    icon: BarChart2,       label: "Reports"     },
    ]

    return (
        <>
            {/* Overlay mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                fixed top-0 left-0 h-full w-64 bg-gray-900 z-50
                transform transition-transform duration-300
                lg:translate-x-0 lg:static lg:h-auto
                ${isOpen ? "translate-x-0" : "-translate-x-full"}
            `}>
                {/* Logo */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-800">
                    <Link to="/admin" className="flex items-center gap-2">
                        <BookOpen size={22} className="text-orange-500" />
                        <span className="text-white font-bold text-lg">
                            Admin Panel
                        </span>
                    </Link>
                    <button
                        onClick={onClose}
                        className="lg:hidden text-gray-400 hover:text-white"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Links */}
                <nav className="flex flex-col gap-1 p-4">
                    {links.map(link => {
                        const isActive = location.pathname === link.to
                        return (
                            <Link
                                key={link.to}
                                to={link.to}
                                onClick={onClose}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors
                                    ${isActive
                                        ? "bg-orange-500 text-white"
                                        : "text-gray-400 hover:bg-gray-800 hover:text-white"
                                    }`}
                            >
                                <link.icon size={18} />
                                {link.label}
                            </Link>
                        )
                    })}
                </nav>

                {/* Back to site */}
                <div className="absolute bottom-6 left-4 right-4">
                    <Link
                        to="/"
                        className="flex items-center justify-center gap-2 text-gray-400 hover:text-white text-sm py-2 border border-gray-700 rounded-xl hover:border-gray-600 transition-colors"
                    >
                        ← Back to Website
                    </Link>
                </div>
            </aside>
        </>
    )
}

export default Sidebar
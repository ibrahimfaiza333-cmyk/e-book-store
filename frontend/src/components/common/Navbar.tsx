import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
    BookOpen, Search, Bell,
    ShoppingCart, Menu, X, User
} from "lucide-react"
import { useAppSelector, useAppDispatch } from "../../store/hooks"
import { logout } from "../../store/slices/authSlice"
import { clearCart } from "../../store/slices/cartSlice"
import { APP_NAME } from "../../utils/constants"

const Navbar = () => {
    const [isOpen,      setIsOpen]      = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    const { isLoggedIn, user } = useAppSelector(state => state.auth)
    const { totalItems }       = useAppSelector(state => state.cart)

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            navigate(`/books?search=${searchQuery}`)
            setSearchQuery("")
            setIsOpen(false)
        }
    }

    const handleLogout = () => {
        dispatch(logout())
        dispatch(clearCart())
        navigate("/login")
    }

    return (
        <nav className="sticky top-0 z-50 w-full bg-white shadow-sm">
            <div className="w-full max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">

                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 shrink-0">
                    <BookOpen size={26} className="text-orange-500" strokeWidth={2.5} />
                    <span className="font-semibold text-lg text-gray-800">
                        {APP_NAME}
                    </span>
                </Link>

                {/* Desktop Nav Links */}
                <ul className="hidden md:flex items-center gap-8">
                    {[
                        { to: "/",                       label: "Home"      },
                        { to: "/books?category=ielts",   label: "IELTS"     },
                        { to: "/books",                  label: "All Books" },
                        { to: "/books?category=alevel",  label: "A-Level"   },
                        { to: "/books?category=olevel",  label: "O-Level"   },
                        { to: "/books?category=novels",  label: "Novels"    },
                    ].map(link => (
                        <li key={link.to}>
                            <Link
                                to={link.to}
                                className="text-sm font-medium text-gray-700 hover:text-orange-500 transition-colors"
                            >
                                {link.label}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Right Side */}
                <div className="flex items-center gap-3 shrink-0">

                    {/* Search Desktop */}
                    <form
                        onSubmit={handleSearch}
                        className="hidden md:flex items-center bg-gray-100 rounded-full px-4 py-2 gap-2 w-48"
                    >
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search books..."
                            className="bg-transparent outline-none text-sm flex-1 text-gray-700 placeholder-gray-400"
                        />
                        <button type="submit">
                            <Search size={16} className="text-gray-500 hover:text-orange-500" />
                        </button>
                    </form>

                    {/* Bell */}
                    <button className="relative text-gray-600 hover:text-orange-500 transition-colors">
                        <Bell size={22} />
                    </button>

                    {/* Cart */}
                    <Link
                        to="/cart"
                        className="relative text-gray-600 hover:text-orange-500 transition-colors"
                    >
                        <ShoppingCart size={22} />
                        {totalItems > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                                {totalItems}
                            </span>
                        )}
                    </Link>

                    {/* Auth */}
                    {isLoggedIn ? (
                        <div className="relative group">
                            <button className="flex items-center gap-1.5 text-gray-700 hover:text-orange-500">
                                <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                                    <User size={16} className="text-orange-500" />
                                </div>
                                <span className="hidden md:block text-sm font-medium">
                                    {user?.fullName?.split(" ")[0]}
                                </span>
                            </button>

                            {/* Dropdown */}
                            <div className="absolute right-0 top-10 bg-white shadow-xl rounded-xl w-48 hidden group-hover:block z-50 border border-gray-100 overflow-hidden">
                                <Link to="/profile"  className="block px-4 py-3 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">My Profile</Link>
                                <Link to="/orders"   className="block px-4 py-3 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">My Orders</Link>
                                <Link to="/wishlist" className="block px-4 py-3 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">My Wishlist</Link>
                                {user?.role === "admin" && (
                                    <Link to="/admin" className="block px-4 py-3 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-500">Admin Panel</Link>
                                )}
                                <div className="border-t border-gray-100">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            className="bg-orange-500 text-white text-sm font-medium px-5 py-2 rounded-full hover:bg-orange-600 transition-colors"
                        >
                            Login
                        </Link>
                    )}

                    {/* Hamburger */}
                    <button
                        className="md:hidden text-gray-700"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        {isOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden w-full bg-white border-t border-gray-100 px-6 py-4 flex flex-col gap-3 shadow-lg">

                    {/* Mobile Search */}
                    <form
                        onSubmit={handleSearch}
                        className="flex items-center bg-gray-100 rounded-full px-4 py-2.5 gap-2"
                    >
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search books..."
                            className="bg-transparent outline-none text-sm flex-1"
                        />
                        <button type="submit">
                            <Search size={16} className="text-gray-500" />
                        </button>
                    </form>

                    {/* Mobile Links */}
                    {[
                        { to: "/",       label: "Home"      },
                        { to: "/books",  label: "All Books" },
                        { to: "/books?category=ielts",  label: "IELTS"   },
                        { to: "/books?category=alevel", label: "A-Level" },
                        { to: "/books?category=olevel", label: "O-Level" },
                        { to: "/books?category=novels", label: "Novels"  },
                        { to: "/wishlist", label: "Wishlist" },
                    ].map(link => (
                        <Link
                            key={link.to}
                            to={link.to}
                            onClick={() => setIsOpen(false)}
                            className="text-gray-700 hover:text-orange-500 font-medium py-2 border-b border-gray-100 text-sm"
                        >
                            {link.label}
                        </Link>
                    ))}

                    {isLoggedIn ? (
                        <>
                            <Link to="/profile"  onClick={() => setIsOpen(false)} className="text-gray-700 hover:text-orange-500 font-medium py-2 border-b border-gray-100 text-sm">My Profile</Link>
                            <Link to="/orders"   onClick={() => setIsOpen(false)} className="text-gray-700 hover:text-orange-500 font-medium py-2 border-b border-gray-100 text-sm">My Orders</Link>
                            {user?.role === "admin" && (
                                <Link to="/admin" onClick={() => setIsOpen(false)} className="text-gray-700 hover:text-orange-500 font-medium py-2 border-b border-gray-100 text-sm">Admin Panel</Link>
                            )}
                            <button onClick={handleLogout} className="text-left text-red-500 font-medium py-2 text-sm">
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link
                            to="/login"
                            onClick={() => setIsOpen(false)}
                            className="bg-orange-500 text-white px-4 py-2.5 rounded-full text-center font-medium hover:bg-orange-600 text-sm"
                        >
                            Login
                        </Link>
                    )}
                </div>
            )}
        </nav>
    )
}

export default Navbar
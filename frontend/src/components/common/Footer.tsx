import { Link } from "react-router-dom"
import { BookOpen, MapPin, Phone, Mail } from "lucide-react"
import { FaFacebook, FaInstagram, FaTwitter } from "react-icons/fa"
import { APP_NAME, EMAIL_ID ,PHONE_NO,ADDRESS} from "../../utils/constants"

const Footer = () => {
    return (
        <footer className="w-full m-auto">


            {/* Main Footer */}
            <div className="w-full bg-gray-900 text-gray-300">
                <div className="w-full max-w-7xl mx-auto px-6 py-12">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

                        {/* Column 1 - Logo */}
                        <div className="flex flex-col gap-4">
                            <Link to="/" className="flex items-center gap-2">
                                <BookOpen size={26} className="text-orange-500" />
                                <span className="text-white font-bold text-lg">
                                    {APP_NAME}
                                </span>
                            </Link>
                            <p className="text-gray-400 text-sm leading-relaxed">
                                Your trusted source for quality books.
                                Best prices on IELTS, Novels, O-Level,
                                A-Level and more.
                            </p>
                            <div className="flex gap-4 pt-1">
                                <a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">
                                    <FaFacebook size={18} />
                                </a>
                                <a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">
                                    <FaInstagram size={18} />
                                </a>
                                <a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">
                                    <FaTwitter size={18} />
                                </a>
                            </div>
                        </div>

                        {/* Column 2 - Quick Links */}
                        <div className="flex flex-col gap-4">
                            <h3 className="text-white font-semibold text-base">
                                Quick Links
                            </h3>
                            <ul className="flex flex-col gap-2.5">
                                {[
                                    { to: "/",                       label: "Home"       },
                                    { to: "/books",                  label: "Browse Books"},
                                    { to: "/books?category=ielts",   label: "IELTS Books"},
                                    { to: "/books?category=novels",  label: "Novels"     },
                                    { to: "/books?category=alevel",  label: "A-Level"    },
                                    { to: "/books?category=olevel",  label: "O-Level"    },
                                ].map(link => (
                                    <li key={link.to}>
                                        <Link
                                            to={link.to}
                                            className="text-gray-400 hover:text-orange-500 transition-colors text-sm"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Column 3 - Customer Service */}
                        <div className="flex flex-col gap-4">
                            <h3 className="text-white font-semibold text-base">
                                Customer Service
                            </h3>
                            <ul className="flex flex-col gap-2.5">
                                {[
                                    { to: "/profile",  label: "My Account"  },
                                    { to: "/orders",   label: "My Orders"   },
                                    { to: "/wishlist", label: "My Wishlist" },
                                    { to: "/cart",     label: "My Cart"     },
                                ].map(link => (
                                    <li key={link.to}>
                                        <Link
                                            to={link.to}
                                            className="text-gray-400 hover:text-orange-500 transition-colors text-sm"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Column 4 - Contact */}
                        <div className="flex flex-col gap-4">
                            <h3 className="text-white font-semibold text-base">
                                Contact Info
                            </h3>
                            <ul className="flex flex-col gap-3">
                                <li className="flex items-start gap-3">
                                    <MapPin size={16} className="text-orange-500 mt-0.5 shrink-0" />
                                    <span className="text-gray-400 text-sm">
                                   {ADDRESS}
                                    </span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Phone size={16} className="text-orange-500 shrink-0" />
                                    
                                   
                                      <a  href={PHONE_NO}
                                        className="text-gray-400 hover:text-orange-500 text-sm">
                                       {PHONE_NO}
                                    </a>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Mail size={16} className="text-orange-500 shrink-0" />
                                    
                                       <a href={EMAIL_ID}
                                   
                                        className="text-gray-400 hover:text-orange-500 text-sm">
                                        {EMAIL_ID}
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-800 ">
                    <div className="w-full max-w-7xl mx-auto px-6 py-7 flex flex-col md:flex-row items-center justify-between gap-1">
                        <p className="text-gray-500 text-sm">
                            © 2025 {APP_NAME}. All rights reserved.
                        </p>
                        <div className="flex gap-5">
                            <Link to="#" className="text-gray-500 hover:text-orange-500 text-sm">
                                Privacy Policy
                            </Link>
                            <Link to="#" className="text-gray-500 hover:text-orange-500 text-sm">
                                Terms of Service
                            </Link>
                            <Link to="#" className="text-gray-500 hover:text-orange-500 text-sm">
                                Cookie Policy
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer
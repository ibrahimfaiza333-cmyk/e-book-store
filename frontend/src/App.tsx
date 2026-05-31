import { Routes, Route } from "react-router-dom"
import { lazy, Suspense } from "react"
import Loader from "./components/common/Loader"
import ProtectedRoute from "./components/common/ProtectedRoute"
import MainLayout from "./Layout/MainLayout"
import AdminRootLayout from "./Layout/AdminRootLayout"

const Home = lazy(() => import("./pages/Home"))
const Books = lazy(() => import("./pages/Books"))
const BookDetail = lazy(() => import("./pages/BookDetail"))
const Cart = lazy(() => import("./pages/Cart"))
const Checkout = lazy(() => import("./pages/Checkout"))
const Login = lazy(() => import("./pages/Login"))
const Register = lazy(() => import("./pages/Register"))
const Profile = lazy(() => import("./pages/Profile"))
const Orders = lazy(() => import("./pages/Orders"))
const OrderDetail = lazy(() => import("./pages/OrderDetail"))
const Wishlist = lazy(() => import("./pages/Wishlist"))
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"))
const ResetPassword = lazy(() => import("./pages/ResetPassword"))
const Dashboard = lazy(() => import("./pages/admin/Dashboard"))
const ManageBooks = lazy(() => import("./pages/admin/ManageBooks"))
const ManageOrders = lazy(() => import("./pages/admin/ManageOrders"))
const ManageUsers = lazy(() => import("./pages/admin/ManageUsers"))
const ManageCategories = lazy(() => import("./pages/admin/ManageCategories"))

function App() {
    return (
        <Suspense fallback={<Loader />}>
            <Routes>

                <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/books" element={<Books />} />
                    <Route path="/books/:id" element={<BookDetail />} />

                    <Route path="/cart" element={
                        <ProtectedRoute><Cart /></ProtectedRoute>
                    } />
                    <Route path="/checkout" element={
                        <ProtectedRoute><Checkout /></ProtectedRoute>
                    } />
                    <Route path="/profile" element={
                        <ProtectedRoute><Profile /></ProtectedRoute>
                    } />
                    <Route path="/Orders" element={
                        <ProtectedRoute><Orders /></ProtectedRoute>
                    } />
                    <Route path="/orders/:id" element={
                        <ProtectedRoute><OrderDetail /></ProtectedRoute>
                    } />
                    <Route path="/wishlist" element={
                        <ProtectedRoute><Wishlist /></ProtectedRoute>
                    } />
                </Route>

                {/* Admin — outside MainLayout (no store Navbar/Footer) */}
                <Route element={<AdminRootLayout />}>
                    <Route path="/admin" element={<Dashboard />} />
                    <Route path="/admin/books" element={<ManageBooks />} />
                    <Route path="/admin/orders" element={<ManageOrders />} />
                    <Route path="/admin/users" element={<ManageUsers />} />
                    <Route path="/admin/categories" element={<ManageCategories />} />

                </Route>

                {/* Auth pages without MainLayout */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />

            </Routes>
        </Suspense>
    )
}

export default App
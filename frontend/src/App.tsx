import { Routes, Route } from "react-router-dom"
import { lazy, Suspense } from "react"
import Loader from "./components/common/Loader"
import ProtectedRoute from "./components/common/ProtectedRoute"
import AdminRoute from "./components/common/AdminRoute"
import MainLayout from "./Layout/MainLayout"

const Home = lazy(() => import("./pages/Home"))
const Books = lazy(() => import("./pages/Books"))
const BookDetail = lazy(() => import("./pages/BookDetail"))
const Cart = lazy(() => import("./pages/Cart"))
const Checkout = lazy(() => import("./pages/Checkout"))
const Login = lazy(() => import("./pages/Login"))
const Register = lazy(() => import("./pages/Register"))
const Profile = lazy(() => import("./pages/Profile"))
const Orders = lazy(() => import("./pages/Orders"))
const Wishlist = lazy(() => import("./pages/Wishlist"))
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"))
const ResetPassword = lazy(() => import("./pages/ResetPassword"))
const Dashboard = lazy(() => import("./pages/admin/Dashboard"))
const ManageBooks = lazy(() => import("./pages/admin/ManageBooks"))
const ManageOrders = lazy(() => import("./pages/admin/ManageOrders"))
const ManageUsers = lazy(() => import("./pages/admin/ManageUsers"))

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
                    <Route path="/orders" element={
                        <ProtectedRoute><Orders /></ProtectedRoute>
                    } />
                    <Route path="/wishlist" element={
                        <ProtectedRoute><Wishlist /></ProtectedRoute>
                    } />

                    {/* Admin */}
                    <Route path="/admin" element={
                        <AdminRoute><Dashboard /></AdminRoute>
                    } />
                    <Route path="/admin/books" element={
                        <AdminRoute><ManageBooks /></AdminRoute>
                    } />
                    <Route path="/admin/orders" element={
                        <AdminRoute><ManageOrders /></AdminRoute>
                    } />
                    <Route path="/admin/users" element={
                        <AdminRoute><ManageUsers /></AdminRoute>
                    } />
                </Route>

                {/* ❌ AUTH PAGES WITHOUT LAYOUT */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />

            </Routes>
        </Suspense>
    )
}

export default App
// src/pages/Login.tsx
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { Eye, EyeOff, BookOpen, Loader2 } from "lucide-react"
import { useAppDispatch } from "../store/hooks"
import { setCredentials } from "../store/slices/authSlice"
import api from "../api/axios"
import toast from "react-hot-toast"
import { APP_NAME } from "../utils/constants"

interface LoginForm {
    email:    string
    password: string
}

const Login = () => {
    const [showPassword, setShowPassword] = useState(false)
    const [loading,      setLoading]      = useState(false)
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm<LoginForm>()

    const onSubmit = async (data: LoginForm) => {
        try {
            setLoading(true)
            const res = await api.post("/users/login", data)
            dispatch(setCredentials({
                user:  res.data.data.user,
                token: res.data.data.accessToken
            }))
            toast.success("Login successful!")
            navigate("/")
        } catch (err: unknown) {
            const isErrorWithMessage = (
                error: unknown
            ): error is { response: { data: { message: unknown } } } => {
                if (typeof error !== "object" || error === null) return false
                const response = (error as Record<string, unknown>)["response"]
                if (typeof response !== "object" || response === null) return false
                const data = (response as Record<string, unknown>)["data"]
                return typeof data === "object" && data !== null && "message" in data
            }

            const message =
                isErrorWithMessage(err) &&
                typeof err.response.data.message === "string"
                    ? err.response.data.message
                    : "Login failed!"
            toast.error(message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#FFFBF5] flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">

                {/* Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">

                    {/* Logo */}
                    <div className="flex flex-col items-center gap-2 mb-8">
                        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                            <BookOpen size={24} className="text-orange-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            Welcome Back!
                        </h1>
                        <p className="text-sm text-gray-500">
                            Login to your {APP_NAME} account
                        </p>
                    </div>

                    {/* Form */}
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-4"
                    >
                        {/* Email */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-700">
                                Email Address
                            </label>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                {...register("email", {
                                    required: "Email is required",
                                    pattern: {
                                        value:   /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                        message: "Invalid email format"
                                    }
                                })}
                                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors
                                    ${errors.email
                                        ? "border-red-400 focus:border-red-400"
                                        : "border-gray-200 focus:border-orange-400"
                                    }`}
                            />
                            {errors.email && (
                                <p className="text-xs text-red-500">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-medium text-gray-700">
                                    Password
                                </label>
                                <Link
                                    to="/forgot-password"
                                    className="text-xs text-orange-500 hover:text-orange-600"
                                >
                                    Forgot Password?
                                </Link>
                            </div>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    {...register("password", {
                                        required:  "Password is required",
                                        minLength: {
                                            value:   8,
                                            message: "Password must be 8+ characters"
                                        }
                                    })}
                                    className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors pr-12
                                        ${errors.password
                                            ? "border-red-400 focus:border-red-400"
                                            : "border-gray-200 focus:border-orange-400"
                                        }`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye    size={18} />
                                    }
                                </button>
                            </div>
                            {errors.password && (
                                <p className="text-xs text-red-500">
                                    {errors.password.message}
                                </p>
                            )}
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
                        >
                            {loading && <Loader2 size={18} className="animate-spin" />}
                            {loading ? "Logging in..." : "Login"}
                        </button>
                    </form>

                    {/* Register Link */}
                    <p className="text-center text-sm text-gray-500 mt-6">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="text-orange-500 font-medium hover:text-orange-600"
                        >
                            Register here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Login
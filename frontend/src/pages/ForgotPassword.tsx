// src/pages/ForgotPassword.tsx

import { useState } from "react"
import { Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { BookOpen, Loader2, Mail } from "lucide-react"
import axios from "axios"

import api from "../api/axios"
import toast from "react-hot-toast"

interface ForgotForm {
    email: string
}

const ForgotPassword = () => {
    const [loading, setLoading] = useState(false)
    const [sent, setSent] = useState(false)

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotForm>()

    const onSubmit = async (data: ForgotForm) => {
        try {
            setLoading(true)

            await api.post("/users/forgot-password", {
                email: data.email,
            })

            setSent(true)
            toast.success("Reset email sent successfully!")

        } catch (error: unknown) {

            if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to send reset email"
                )
            } else {
                toast.error("Something went wrong")
            }

        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#FFFBF5] flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">

                    {/* Logo */}
                    <div className="flex flex-col items-center gap-2 mb-8">
                        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                            <BookOpen
                                size={24}
                                className="text-orange-500"
                            />
                        </div>

                        <h1 className="text-2xl font-bold text-gray-800">
                            Forgot Password?
                        </h1>

                        <p className="text-sm text-gray-500 text-center">
                            Enter your email and we'll send you a reset link
                        </p>
                    </div>

                    {sent ? (
                        <div className="flex flex-col items-center gap-4 py-4">

                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                                <Mail
                                    size={28}
                                    className="text-green-500"
                                />
                            </div>

                            <p className="text-center text-gray-600 text-sm">
                                Reset link sent! Check your email inbox.
                            </p>

                            <Link
                                to="/login"
                                className="text-orange-500 font-medium hover:text-orange-600 text-sm"
                            >
                                Back to Login
                            </Link>

                        </div>
                    ) : (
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
                                    autoComplete="email"
                                    {...register("email", {
                                        required: "Email is required",
                                        pattern: {
                                            value:
                                                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                            message: "Invalid email format",
                                        },
                                    })}
                                    className={`
                                        w-full px-4 py-3 rounded-xl border text-sm
                                        outline-none transition-colors
                                        ${
                                            errors.email
                                                ? "border-red-400"
                                                : "border-gray-200 focus:border-orange-400"
                                        }
                                    `}
                                />

                                {errors.email && (
                                    <p className="text-xs text-red-500">
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="
                                    w-full bg-orange-500 text-white py-3 rounded-xl
                                    font-medium hover:bg-orange-600 transition-colors
                                    disabled:opacity-60 flex items-center
                                    justify-center gap-2 mt-2
                                "
                            >
                                {loading && (
                                    <Loader2
                                        size={18}
                                        className="animate-spin"
                                    />
                                )}

                                {loading
                                    ? "Sending..."
                                    : "Send Reset Link"}
                            </button>

                            {/* Login Link */}
                            <Link
                                to="/login"
                                className="
                                    text-center text-sm text-gray-500
                                    hover:text-orange-500
                                "
                            >
                                Back to Login
                            </Link>

                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ForgotPassword
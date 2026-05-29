// src/pages/ResetPassword.tsx

import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { useForm } from "react-hook-form"
import {
    BookOpen,
    Eye,
    EyeOff,
    Loader2,
} from "lucide-react"

import axios from "axios"

import api from "../api/axios"
import toast from "react-hot-toast"

interface ResetForm {
    newPassword: string
    confirmPassword: string
}

const ResetPassword = () => {
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false)
    const [loading, setLoading] = useState(false)

    const { token } = useParams()
    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<ResetForm>()

    const password = watch("newPassword")

    const onSubmit = async (data: ResetForm) => {
        try {
            setLoading(true)

            await api.post(`/users/reset-password/${token}`, {
                newPassword: data.newPassword,
            })

            toast.success("Password reset successful!")
            navigate("/login")

        } catch (error: unknown) {

            if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    "Reset failed!"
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
                            Reset Password
                        </h1>

                        <p className="text-sm text-gray-500 text-center">
                            Enter your new password
                        </p>

                    </div>

                    {/* Form */}
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-4"
                    >

                        {/* New Password */}
                        <div className="flex flex-col gap-1.5">

                            <label className="text-sm font-medium text-gray-700">
                                New Password
                            </label>

                            <div className="relative">

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Minimum 8 characters"
                                    autoComplete="new-password"
                                    {...register("newPassword", {
                                        required:
                                             "Password is required",

                                        minLength: {
                                            value: 8,
                                            message:
                                                "Minimum 8 characters",
                                        },
                                    })}
                                    className={`
                                        w-full px-4 py-3 rounded-xl border
                                        text-sm outline-none pr-12
                                        transition-colors
                                        ${
                                            errors.newPassword
                                                ? "border-red-400"
                                                : "border-gray-200 focus:border-orange-400"
                                        }
                                    `}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(
                                            !showPassword
                                        )
                                    }
                                    className="
                                        absolute right-4 top-1/2
                                        -translate-y-1/2 text-gray-400
                                    "
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>

                            </div>

                            {errors.newPassword && (
                                <p className="text-xs text-red-500">
                                    {errors.newPassword.message}
                                </p>
                            )}

                        </div>

                        {/* Confirm Password */}
                        <div className="flex flex-col gap-1.5">

                            <label className="text-sm font-medium text-gray-700">
                                Confirm Password
                            </label>

                            <div className="relative">

                                <input
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Confirm new password"
                                    autoComplete="new-password"
                                    {...register(
                                        "confirmPassword",
                                        {
                                            required:
                                                "Please confirm password",

                                            validate: (value) =>
                                                value === password ||
                                                "Passwords do not match",
                                        }
                                    )}
                                    className={`
                                        w-full px-4 py-3 rounded-xl border
                                        text-sm outline-none pr-12
                                        transition-colors
                                        ${
                                            errors.confirmPassword
                                                ? "border-red-400"
                                                : "border-gray-200 focus:border-orange-400"
                                        }
                                    `}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                    className="
                                        absolute right-4 top-1/2
                                        -translate-y-1/2 text-gray-400
                                    "
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>

                            </div>

                            {errors.confirmPassword && (
                                <p className="text-xs text-red-500">
                                    {errors.confirmPassword.message}
                                </p>
                            )}

                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="
                                w-full bg-orange-500 text-white py-3
                                rounded-xl font-medium
                                hover:bg-orange-600 transition-colors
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
                                ? "Resetting..."
                                : "Reset Password"}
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
                </div>
            </div>
        </div>
    )
}

export default ResetPassword
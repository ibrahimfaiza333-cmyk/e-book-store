
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { Eye, EyeOff, BookOpen, Loader2 } from "lucide-react"
import axios from "axios"
import toast from "react-hot-toast"

import api from "../api/axios"
import { APP_NAME } from "../utils/constants"

interface RegisterForm {
    fullName: string
    username: string
    email: string
    phone: string
    password: string
    confirmPassword: string
    street: string
    city: string
    province: string
    postalCode?: string
}

const Register = () => {
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [loading, setLoading] = useState(false)

    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<RegisterForm>()

    const password = watch("password")

    const onSubmit = async (data: RegisterForm) => {
        try {
            setLoading(true)

            await api.post("/users/register", {
                fullName: data.fullName,
                username: data.username,
                email: data.email,
                phone: data.phone,
                password: data.password,

                address: {
                    street: data.street,
                    city: data.city,
                    province: data.province,
                    postalCode: data.postalCode || "",
                    country: "Pakistan",
                },
            })

            toast.success("Account created successfully!")
            navigate("/login")
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message || "Registration failed"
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
            <div className="w-full max-w-lg">

                {/* Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">

                    {/* Logo */}
                    <div className="flex flex-col items-center gap-2 mb-8">
                        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                            <BookOpen size={24} className="text-orange-500" />
                        </div>

                        <h1 className="text-2xl font-bold text-gray-800">
                            Create Account
                        </h1>

                        <p className="text-sm text-gray-500">
                            Join {APP_NAME} today
                        </p>
                    </div>

                    {/* Form */}
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-4"
                    >

                        {/* Personal Info */}
                        <p className="text-xs font-semibold text-orange-500 uppercase tracking-wide">
                            Personal Info
                        </p>

                        {/* Full Name */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-700">
                                Full Name
                            </label>

                            <input
                                type="text"
                                placeholder="Enter your full name"
                                autoComplete="name"
                                disabled={loading}
                                {...register("fullName", {
                                    required: "Full name is required",
                                    minLength: {
                                        value: 3,
                                        message: "Minimum 3 characters",
                                    },
                                })}
                                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors
                                ${
                                    errors.fullName
                                        ? "border-red-400"
                                        : "border-gray-200 focus:border-orange-400"
                                }`}
                            />

                            {errors.fullName && (
                                <p className="text-xs text-red-500">
                                    {errors.fullName.message}
                                </p>
                            )}
                        </div>

                        {/* Username + Phone */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                            {/* Username */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-medium text-gray-700">
                                    Username
                                </label>

                                <input
                                    type="text"
                                    placeholder="username"
                                    autoComplete="username"
                                    disabled={loading}
                                    {...register("username", {
                                        required: "Username is required",
                                        minLength: {
                                            value: 3,
                                            message: "Minimum 3 characters",
                                        },
                                        pattern: {
                                            value: /^[a-z0-9_]+$/,
                                            message:
                                                "Only lowercase letters, numbers & underscore",
                                        },
                                    })}
                                    className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors
                                    ${
                                        errors.username
                                            ? "border-red-400"
                                            : "border-gray-200 focus:border-orange-400"
                                    }`}
                                />

                                {errors.username && (
                                    <p className="text-xs text-red-500">
                                        {errors.username.message}
                                    </p>
                                )}
                            </div>

                            {/* Phone */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-medium text-gray-700">
                                    Phone
                                </label>

                                <input
                                    type="tel"
                                    placeholder="03001234567"
                                    autoComplete="tel"
                                    disabled={loading}
                                    {...register("phone", {
                                        required: "Phone is required",
                                        pattern: {
                                            value: /^03[0-9]{9}$/,
                                            message:
                                                "Enter valid Pakistani number",
                                        },
                                    })}
                                    className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors
                                    ${
                                        errors.phone
                                            ? "border-red-400"
                                            : "border-gray-200 focus:border-orange-400"
                                    }`}
                                />

                                {errors.phone && (
                                    <p className="text-xs text-red-500">
                                        {errors.phone.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Email */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-700">
                                Email Address
                            </label>

                            <input
                                type="email"
                                placeholder="Enter your email"
                                autoComplete="email"
                                disabled={loading}
                                {...register("email", {
                                    required: "Email is required",
                                    pattern: {
                                        value:
                                            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                        message: "Invalid email format",
                                    },
                                })}
                                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors
                                ${
                                    errors.email
                                        ? "border-red-400"
                                        : "border-gray-200 focus:border-orange-400"
                                }`}
                            />

                            {errors.email && (
                                <p className="text-xs text-red-500">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        {/* Passwords */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                            {/* Password */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-medium text-gray-700">
                                    Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Min 8 characters"
                                        autoComplete="new-password"
                                        disabled={loading}
                                        {...register("password", {
                                            required:
                                                "Password is required",
                                            minLength: {
                                                value: 8,
                                                message:
                                                    "Minimum 8 characters",
                                            },
                                        })}
                                        className={`w-full px-4 py-3 rounded-xl border text-sm outline-none pr-10 transition-colors
                                        ${
                                            errors.password
                                                ? "border-red-400"
                                                : "border-gray-200 focus:border-orange-400"
                                        }`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={16} />
                                        ) : (
                                            <Eye size={16} />
                                        )}
                                    </button>
                                </div>

                                {errors.password && (
                                    <p className="text-xs text-red-500">
                                        {errors.password.message}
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
                                        placeholder="Confirm password"
                                        autoComplete="new-password"
                                        disabled={loading}
                                        {...register("confirmPassword", {
                                            required:
                                                "Please confirm password",
                                            validate: (value) =>
                                                value === password ||
                                                "Passwords do not match",
                                        })}
                                        className={`w-full px-4 py-3 rounded-xl border text-sm outline-none pr-10 transition-colors
                                        ${
                                            errors.confirmPassword
                                                ? "border-red-400"
                                                : "border-gray-200 focus:border-orange-400"
                                        }`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                !showConfirmPassword
                                            )
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff size={16} />
                                        ) : (
                                            <Eye size={16} />
                                        )}
                                    </button>
                                </div>

                                {errors.confirmPassword && (
                                    <p className="text-xs text-red-500">
                                        {errors.confirmPassword.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Address */}
                        <p className="text-xs font-semibold text-orange-500 uppercase tracking-wide mt-2">
                            Delivery Address
                        </p>

                        {/* Street */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-700">
                                Street Address
                            </label>

                            <input
                                type="text"
                                placeholder="House #, Street, Area"
                                autoComplete="street-address"
                                disabled={loading}
                                {...register("street", {
                                    required:
                                        "Street address is required",
                                })}
                                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors
                                ${
                                    errors.street
                                        ? "border-red-400"
                                        : "border-gray-200 focus:border-orange-400"
                                }`}
                            />

                            {errors.street && (
                                <p className="text-xs text-red-500">
                                    {errors.street.message}
                                </p>
                            )}
                        </div>

                        {/* City + Province */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                            {/* City */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-medium text-gray-700">
                                    City
                                </label>

                                <input
                                    type="text"
                                    placeholder="Karachi"
                                    disabled={loading}
                                    {...register("city", {
                                        required: "City is required",
                                    })}
                                    className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors
                                    ${
                                        errors.city
                                            ? "border-red-400"
                                            : "border-gray-200 focus:border-orange-400"
                                    }`}
                                />

                                {errors.city && (
                                    <p className="text-xs text-red-500">
                                        {errors.city.message}
                                    </p>
                                )}
                            </div>

                            {/* Province */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-medium text-gray-700">
                                    Province
                                </label>

                                <select
                                    disabled={loading}
                                    {...register("province", {
                                        required:
                                            "Province is required",
                                    })}
                                    className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors
                                    ${
                                        errors.province
                                            ? "border-red-400"
                                            : "border-gray-200 focus:border-orange-400"
                                    }`}
                                >
                                    <option value="">
                                        Select Province
                                    </option>

                                    <option value="Sindh">
                                        Sindh
                                    </option>

                                    <option value="Punjab">
                                        Punjab
                                    </option>

                                    <option value="Balochistan">
                                        Balochistan
                                    </option>

                                    <option value="KPK">
                                        KPK
                                    </option>

                                    <option value="Gilgit Baltistan">
                                        Gilgit Baltistan
                                    </option>

                                    <option value="Azad Kashmir">
                                        Azad Kashmir
                                    </option>
                                </select>

                                {errors.province && (
                                    <p className="text-xs text-red-500">
                                        {errors.province.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Postal Code */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-medium text-gray-700">
                                Postal Code
                                <span className="text-gray-400 font-normal">
                                    {" "}
                                    (Optional)
                                </span>
                            </label>

                            <input
                                type="text"
                                placeholder="75000"
                                disabled={loading}
                                {...register("postalCode")}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-400 text-sm outline-none transition-colors"
                            />
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
                        >
                            {loading && (
                                <Loader2
                                    size={18}
                                    className="animate-spin"
                                />
                            )}

                            {loading
                                ? "Creating account..."
                                : "Create Account"}
                        </button>
                    </form>

                    {/* Login Link */}
                    <p className="text-center text-sm text-gray-500 mt-6">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-orange-500 font-medium hover:text-orange-600"
                        >
                            Login here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Register
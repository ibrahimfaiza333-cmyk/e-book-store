// src/pages/Profile.tsx
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Helmet } from "react-helmet-async"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
    User, MapPin, Lock,
    Plus, Trash2, Loader2
} from "lucide-react"
import api from "../api/axios"
import { useAppSelector, useAppDispatch } from "../store/hooks"
import { setCredentials } from "../store/slices/authSlice"
import toast from "react-hot-toast"
import { APP_NAME } from "../utils/constants"
import type{ Address } from "../types"
import axios from "axios"
type Tab = "profile" | "addresses" | "password"

interface ProfileForm {
    fullName: string
    phone:    string
    username: string
}

interface PasswordForm {
    oldPassword: string
    newPassword: string
    confirmPassword: string
}

interface AddressForm {
    fullName:   string
    phone:      string
    street:     string
    city:       string
    province:   string
    postalCode: string
    isDefault:  boolean
}

const Profile = () => {
    const [tab,         setTab]         = useState<Tab>("profile")
    const [loading,     setLoading]     = useState(false)
    const [addingAddr,  setAddingAddr]  = useState(false)
    const { user }  = useAppSelector(state => state.auth)
    const dispatch  = useAppDispatch()
    const queryClient = useQueryClient()

    // Profile Form
    const { register: regProfile, handleSubmit: handleProfile } = useForm<ProfileForm>({
        defaultValues: {
            fullName: user?.fullName || "",
            phone:    user?.phone    || "",
            username: user?.username || ""
        }
    })

    // Password Form
    const {
        register:     regPass,
        handleSubmit: handlePass,
        watch:        watchPass,
        reset:        resetPass
    } = useForm<PasswordForm>()

    // Address Form
    const {
        register:     regAddr,
        handleSubmit: handleAddr,
        reset:        resetAddr
    } = useForm<AddressForm>()

    const newPass = watchPass("newPassword")

    // Addresses
    const { data: addresses, refetch: refetchAddr } = useQuery({
        queryKey: ["addresses"],
        queryFn:  async () => {
            const res = await api.get("/users/addresses")
            return res.data.data as Address[]
        }
    })

    const onUpdateProfile = async (data: ProfileForm) => {
        try {
            setLoading(true)
            const res = await api.patch("/users/update-profile", data)
            dispatch(setCredentials({
                user:  res.data.data,
                token: localStorage.getItem("accessToken") || ""
            }))
            toast.success("Profile updated!")
        } catch (error: unknown) {
          if(axios.isAxiosError(error)){
            toast.error(error.response?.data?.message || "Failed!")
          }else{
            toast.error("something went wrong")
          }
        } finally {
            setLoading(false)
        }
    }

    const onChangePassword = async (data: PasswordForm) => {
        try {
            setLoading(true)
            await api.post("/users/change-password", {
                oldPassword: data.oldPassword,
                newPassword: data.newPassword
            })
            toast.success("Password changed!")
            resetPass()
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed!")
        } finally {
            setLoading(false)
        }
    }

    const onAddAddress = async (data: AddressForm) => {
        try {
            setLoading(true)
            await api.post("/users/addresses", { ...data, country: "Pakistan" })
            refetchAddr()
            setAddingAddr(false)
            resetAddr()
            toast.success("Address added!")
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed!")
        } finally {
            setLoading(false)
        }
    }

    const onDeleteAddress = async (addressId: string) => {
        try {
            await api.delete(`/users/addresses/${addressId}`)
            refetchAddr()
            toast.success("Address deleted!")
        } catch {
            toast.error("Failed!")
        }
    }

    const onSetDefault = async (addressId: string) => {
        try {
            await api.patch(`/users/addresses/${addressId}/set-default`)
            refetchAddr()
            toast.success("Default address updated!")
        } catch {
            toast.error("Failed!")
        }
    }

    const tabs: { key: Tab; label: string; icon: any }[] = [
        { key: "profile",   label: "Profile",   icon: User   },
        { key: "addresses", label: "Addresses", icon: MapPin  },
        { key: "password",  label: "Password",  icon: Lock   },
    ]

    return (
        <>
            <Helmet>
                <title>My Profile - {APP_NAME}</title>
            </Helmet>

            <div className="min-h-screen w-full" style={{ background: "var(--background)" }}>
                <div className="w-full max-w-4xl mx-auto px-6 py-8">

                    {/* Header */}
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center text-2xl font-bold text-orange-500">
                            {user?.fullName?.charAt(0) || "U"}
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">
                                {user?.fullName}
                            </h1>
                            <p className="text-sm text-gray-500">{user?.email}</p>
                            {user?.role === "admin" && (
                                <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-medium">
                                    Admin
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 bg-white rounded-xl p-1 border mb-6" style={{ borderColor: "var(--border)" }}>
                        {tabs.map(t => (
                            <button
                                key={t.key}
                                onClick={() => setTab(t.key)}
                                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors
                                    ${tab === t.key
                                        ? "bg-orange-500 text-white"
                                        : "text-gray-600 hover:text-orange-500"
                                    }`}
                            >
                                <t.icon size={16} />
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* Profile Tab */}
                    {tab === "profile" && (
                        <div className="bg-white rounded-2xl border p-6" style={{ borderColor: "var(--border)" }}>
                            <h2 className="font-bold text-gray-800 mb-6">Personal Information</h2>
                            <form onSubmit={handleProfile(onUpdateProfile)} className="flex flex-col gap-4">

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Full Name</label>
                                        <input
                                            type="text"
                                            {...regProfile("fullName", { required: true })}
                                            className="border rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-400"
                                            style={{ borderColor: "var(--border)" }}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Username</label>
                                        <input
                                            type="text"
                                            {...regProfile("username")}
                                            className="border rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-400"
                                            style={{ borderColor: "var(--border)" }}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Phone</label>
                                        <input
                                            type="tel"
                                            {...regProfile("phone")}
                                            className="border rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-400"
                                            style={{ borderColor: "var(--border)" }}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Email</label>
                                        <input
                                            type="email"
                                            value={user?.email}
                                            disabled
                                            className="border rounded-xl px-4 py-3 text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
                                            style={{ borderColor: "var(--border)" }}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex items-center justify-center gap-2 bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 transition-colors disabled:opacity-60 w-fit px-8"
                                >
                                    {loading && <Loader2 size={16} className="animate-spin" />}
                                    Save Changes
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Addresses Tab */}
                    {tab === "addresses" && (
                        <div className="flex flex-col gap-4">
                            {addresses?.map(addr => (
                                <div
                                    key={addr._id}
                                    className={`bg-white rounded-2xl border p-5 ${addr.isDefault ? "border-orange-300" : ""}`}
                                    style={{ borderColor: addr.isDefault ? "#F97316" : "var(--border)" }}
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="font-semibold text-gray-800 text-sm">
                                                    {addr.fullName}
                                                </p>
                                                {addr.isDefault && (
                                                    <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
                                                        Default
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-600">
                                                {addr.street}, {addr.city}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {addr.province}, Pakistan
                                            </p>
                                            <p className="text-sm text-orange-500 mt-1">
                                                {addr.phone}
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            {!addr.isDefault && (
                                                <button
                                                    onClick={() => onSetDefault(addr._id)}
                                                    className="text-xs text-gray-500 hover:text-orange-500 border rounded-lg px-2 py-1"
                                                    style={{ borderColor: "var(--border)" }}
                                                >
                                                    Set Default
                                                </button>
                                            )}
                                            <button
                                                onClick={() => onDeleteAddress(addr._id)}
                                                className="text-red-400 hover:text-red-600"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Add Address */}
                            {!addingAddr ? (
                                <button
                                    onClick={() => setAddingAddr(true)}
                                    className="flex items-center gap-2 border-2 border-dashed border-orange-300 rounded-2xl p-5 text-orange-500 hover:bg-orange-50 transition-colors w-full justify-center"
                                >
                                    <Plus size={18} />
                                    Add New Address
                                </button>
                            ) : (
                                <form
                                    onSubmit={handleAddr(onAddAddress)}
                                    className="bg-white rounded-2xl border p-6 flex flex-col gap-4"
                                    style={{ borderColor: "var(--border)" }}
                                >
                                    <h3 className="font-bold text-gray-800">New Address</h3>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-gray-700">Full Name</label>
                                            <input
                                                {...regAddr("fullName", { required: true })}
                                                className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400"
                                                style={{ borderColor: "var(--border)" }}
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-gray-700">Phone</label>
                                            <input
                                                {...regAddr("phone", { required: true })}
                                                className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400"
                                                style={{ borderColor: "var(--border)" }}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-gray-700">Street</label>
                                        <input
                                            {...regAddr("street", { required: true })}
                                            className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400"
                                            style={{ borderColor: "var(--border)" }}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-gray-700">City</label>
                                            <input
                                                {...regAddr("city", { required: true })}
                                                className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400"
                                                style={{ borderColor: "var(--border)" }}
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-sm font-medium text-gray-700">Province</label>
                                            <select
                                                {...regAddr("province", { required: true })}
                                                className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400"
                                                style={{ borderColor: "var(--border)" }}
                                            >
                                                <option value="">Select</option>
                                                <option>Sindh</option>
                                                <option>Punjab</option>
                                                <option>KPK</option>
                                                <option>Balochistan</option>
                                                <option>Islamabad</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            {...regAddr("isDefault")}
                                            className="accent-orange-500"
                                        />
                                        <label className="text-sm text-gray-700">Set as default address</label>
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="flex items-center gap-2 bg-orange-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-orange-600 disabled:opacity-60"
                                        >
                                            {loading && <Loader2 size={14} className="animate-spin" />}
                                            Save Address
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => { setAddingAddr(false); resetAddr() }}
                                            className="px-6 py-2.5 border rounded-xl text-sm text-gray-600 hover:bg-gray-50"
                                            style={{ borderColor: "var(--border)" }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    )}

                    {/* Password Tab */}
                    {tab === "password" && (
                        <div className="bg-white rounded-2xl border p-6" style={{ borderColor: "var(--border)" }}>
                            <h2 className="font-bold text-gray-800 mb-6">Change Password</h2>
                            <form
                                onSubmit={handlePass(onChangePassword)}
                                className="flex flex-col gap-4 max-w-md"
                            >
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-sm font-medium text-gray-700">Current Password</label>
                                    <input
                                        type="password"
                                        {...regPass("oldPassword", { required: true })}
                                        className="border rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-400"
                                        style={{ borderColor: "var(--border)" }}
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-sm font-medium text-gray-700">New Password</label>
                                    <input
                                        type="password"
                                        {...regPass("newPassword", {
                                            required:  true,
                                            minLength: { value: 8, message: "Min 8 characters" }
                                        })}
                                        className="border rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-400"
                                        style={{ borderColor: "var(--border)" }}
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-sm font-medium text-gray-700">Confirm Password</label>
                                    <input
                                        type="password"
                                        {...regPass("confirmPassword", {
                                            required: true,
                                            validate: val => val === newPass || "Passwords do not match"
                                        })}
                                        className="border rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-400"
                                        style={{ borderColor: "var(--border)" }}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex items-center justify-center gap-2 bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 disabled:opacity-60 w-fit px-8"
                                >
                                    {loading && <Loader2 size={16} className="animate-spin" />}
                                    Change Password
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

export default Profile
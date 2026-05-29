// src/components/admin/AdminLayout.tsx
import { useState } from "react"
import { Menu, Bell, User } from "lucide-react"
import Sidebar from "./Sidebar"
import { useAppSelector } from "../../store/hooks"

interface Props {
    children:  React.ReactNode
    title:     string
}

const AdminLayout = ({ children, title }: Props) => {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const { user } = useAppSelector(state => state.auth)

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">

            {/* Sidebar */}
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            {/* Main */}
            <div className="flex-1 flex flex-col overflow-hidden">

                {/* Top Bar */}
                <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            className="lg:hidden text-gray-600"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu size={22} />
                        </button>
                        <h1 className="text-lg font-bold text-gray-800">
                            {title}
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <button className="text-gray-500 hover:text-orange-500">
                            <Bell size={20} />
                        </button>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                                <User size={16} className="text-orange-500" />
                            </div>
                            <span className="text-sm font-medium text-gray-700 hidden md:block">
                                {user?.fullName?.split(" ")[0]}
                            </span>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 overflow-y-auto p-6">
                    {children}
                </main>
            </div>
        </div>
    )
}

export default AdminLayout
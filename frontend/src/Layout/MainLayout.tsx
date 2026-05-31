// src/layouts/MainLayout.tsx

import { Outlet, useLocation } from "react-router-dom"
import Navbar from "../components/common/Navbar"
import Footer from "../components/common/Footer"
import WhatsAppButton from "@/components/common/Whatsapp"
const MainLayout = () => {
    const location = useLocation()

    const hideLayoutRoutes = [
        "/login",
        "/register",
        "/forgot-password"
    ]

    const hideLayout =
        hideLayoutRoutes.includes(location.pathname) ||
        location.pathname.startsWith("/reset-password")

    return (
        <>
            {!hideLayout && <Navbar />}

            <div className="min-h-screen">
                <Outlet />
            </div>

            {!hideLayout && <Footer />}
              <WhatsAppButton />

        </>
    )
}

export default MainLayout
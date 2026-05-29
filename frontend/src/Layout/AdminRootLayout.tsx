import { Outlet } from "react-router-dom"
import AdminRoute from "../components/common/AdminRoute"

const AdminRootLayout = () => {
    return (
        <AdminRoute>
            <Outlet />
        </AdminRoute>
    )
}

export default AdminRootLayout

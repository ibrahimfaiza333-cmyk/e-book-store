// src/components/common/AdminRoute.tsx
import { Navigate } from "react-router-dom"
import { useAppSelector } from "../../store/hooks"

interface Props {
    children: React.ReactNode
}

const AdminRoute = ({ children }: Props) => {
    const { isLoggedIn, user } = useAppSelector(state => state.auth)
    if (!isLoggedIn) return <Navigate to="/login" replace />
    if (user?.role !== "admin") return <Navigate to="/" replace />
    return <>{children}</>
}

export default AdminRoute
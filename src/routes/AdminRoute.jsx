import { useSelector } from "react-redux"
import { Navigate, useLocation } from "react-router-dom"
import { isAdminUser } from "../utils/user"

function AdminRoute({ children }) {
    const user = useSelector((state) => state.auth.user)
    const location = useLocation()

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />
    }

    if (!isAdminUser(user)) {
        return <Navigate to="/dashboard" replace />
    }

    return children
}

export default AdminRoute

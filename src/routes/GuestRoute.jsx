import { useSelector } from "react-redux"
import { Navigate } from "react-router-dom"

function GuestRoute({ children }) {
    const user = useSelector((state) => state.auth.user)

    if (user) {
        return <Navigate to="/dashboard" replace />
    }

    return children
}

export default GuestRoute

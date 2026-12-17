import { useSelector } from "react-redux"
import { Navigate, useLocation } from "react-router-dom"
import PremiumUpsell from "../components/PremiumUpsell"
import { isPremiumUser } from "../utils/user"

function PremiumRoute({ children, featureName }) {
    const user = useSelector((state) => state.auth.user)
    const location = useLocation()

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />
    }

    if (!isPremiumUser(user)) {
        return <PremiumUpsell featureName={featureName} />
    }

    return children
}

export default PremiumRoute

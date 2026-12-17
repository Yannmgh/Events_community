import { Link } from "react-router-dom"
import { FiLock, FiStar } from "react-icons/fi"

function PremiumUpsell({ featureName = "Cette fonctionnalité" }) {
    return (
        <main className="wrap page">
            <section className="locked">
                <span className="lk">
                    <FiLock size={32} />
                </span>
                <span className="bdg b-pre">
                    <FiStar size={13} /> Réservé aux membres Premium
                </span>
                <h2>{featureName} est réservé aux membres Premium</h2>
                <p>
                    Passez premium pour proposer vos compétences, vous mettre en contact avec les autres membres et
                    utiliser la messagerie privée.
                </p>
                <Link className="btn btn-sun" to="/premium">
                    <FiStar size={18} /> Devenir premium
                </Link>
            </section>
        </main>
    )
}

export default PremiumUpsell

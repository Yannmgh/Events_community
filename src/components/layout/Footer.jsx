import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import Logo from "../Logo"

const currentYear = new Date().getFullYear()

function Footer() {
    const user = useSelector((state) => state.auth.user)

    return (
        <footer className="foot">
            <div className="wrap">
                <div className="foot-g">
                    <div>
                        <Link className="logo" to="/">
                            <Logo />
                            <span>CommunityHub</span>
                        </Link>
                        <p>
                            La plateforme où les membres partagent leurs compétences, construisent leur réseau et
                            échangent en privé.
                        </p>
                    </div>
                    <div>
                        <h3>Navigation</h3>
                        <ul>
                            <li>
                                <Link to="/">Accueil</Link>
                            </li>
                            <li>
                                <Link to="/events">Événements</Link>
                            </li>
                            <li>
                                <Link to="/contact">Contact</Link>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h3>Compte</h3>
                        <ul>
                            {user ? (
                                <>
                                    <li>
                                        <Link to="/dashboard">Dashboard</Link>
                                    </li>
                                    <li>
                                        <Link to="/premium">Premium</Link>
                                    </li>
                                </>
                            ) : (
                                <>
                                    <li>
                                        <Link to="/login">Connexion</Link>
                                    </li>
                                    <li>
                                        <Link to="/register">Inscription</Link>
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>
                </div>
                <div className="foot-b">© {currentYear} CommunityHub. Tous droits réservés.</div>
            </div>
        </footer>
    )
}

export default Footer

import { Link } from "react-router-dom"
import { FiHome } from "react-icons/fi"
import { useDocumentTitle } from "../hooks/useDocumentTitle"

function NotFoundPage() {
    useDocumentTitle("Page introuvable")
    return (
        <main className="wrap page">
            <div className="narrow">
                <div className="isprem">
                    <p
                        style={{
                            fontFamily: "var(--fd)",
                            fontWeight: 700,
                            fontSize: "5rem",
                            lineHeight: 1,
                            margin: 0,
                            color: "var(--blue-t)",
                        }}
                    >
                        404
                    </p>
                    <h2>Oups, cette page n&rsquo;existe pas</h2>
                    <p>Elle a peut-être changé d&rsquo;adresse ou n&rsquo;a jamais existé.</p>
                    <Link className="btn btn-p" to="/">
                        <FiHome size={18} /> Retour à l&rsquo;accueil
                    </Link>
                </div>
            </div>
        </main>
    )
}

export default NotFoundPage

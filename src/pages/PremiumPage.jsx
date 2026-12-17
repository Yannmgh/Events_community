import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { FiTag, FiUsers, FiMessageCircle, FiStar, FiCreditCard, FiFileText, FiShield, FiGrid, FiCheck } from "react-icons/fi"
import { fetchMe } from "../features/auth/authSlice"
import { clearPayStatus, payPremium } from "../features/payments/paymentsSlice"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import { useToast } from "../hooks/useToast"
import { isPremiumUser } from "../utils/user"
import { Link } from "react-router-dom"

const PREMIUM_PRICE = 19.99

const ADVANTAGES = [
    { icon: FiTag, title: "Compétences", text: "Publiez vos compétences avec un tarif journalier visible par les autres membres." },
    { icon: FiUsers, title: "Contacts", text: "Envoyez et acceptez des demandes de contact pour construire votre réseau." },
    { icon: FiMessageCircle, title: "Messagerie privée", text: "Échangez des messages privés avec vos contacts." },
]

function PremiumPage() {
    useDocumentTitle("Passer premium")
    const dispatch = useDispatch()
    const showToast = useToast()
    const user = useSelector((state) => state.auth.user)
    const { payStatus, payError } = useSelector((state) => state.payments)
    const [method, setMethod] = useState("stripe")

    useEffect(() => {
        return () => {
            dispatch(clearPayStatus())
        }
    }, [dispatch])

    if (isPremiumUser(user)) {
        return (
            <main className="wrap page">
                <div className="isprem">
                    <span className="ok">
                        <FiCheck size={40} />
                    </span>
                    <h2>Vous êtes déjà premium</h2>
                    <p>Compétences, contacts et messagerie privée sont débloqués sur votre compte.</p>
                    <Link className="btn btn-p" to="/dashboard">
                        <FiGrid size={18} /> Retour au dashboard
                    </Link>
                </div>
            </main>
        )
    }

    const handlePay = async (event) => {
        event.preventDefault()
        try {
            await dispatch(payPremium({ payment_method: method, amount: PREMIUM_PRICE })).unwrap()
            await dispatch(fetchMe())
            showToast("Bienvenue parmi les membres premium !")
        } catch {
            // l'erreur est déjà exposée via le state Redux (payError)
        }
    }

    return (
        <main className="wrap page">
            <div className="pagehead">
                <div>
                    <h1>Passez premium</h1>
                    <p>Un paiement unique pour débloquer toutes les fonctionnalités de CommunityHub.</p>
                </div>
            </div>
            <div className="pg">
                <ul className="adv">
                    {ADVANTAGES.map(({ icon: Icon, title, text }) => (
                        <li key={title}>
                            <span className="ib">
                                <Icon size={26} />
                            </span>
                            <div>
                                <h3>{title}</h3>
                                <p>{text}</p>
                            </div>
                        </li>
                    ))}
                </ul>
                <section className="pay">
                    <div className="pay-h">
                        <span className="gl" />
                        <span className="bdg b-pre" style={{ position: "relative" }}>
                            <FiStar size={14} /> Premium
                        </span>
                        <div className="price">
                            {PREMIUM_PRICE.toFixed(2).replace(".", ",")} €<small>paiement unique</small>
                        </div>
                    </div>
                    <form className="pay-b" onSubmit={handlePay}>
                        <b>Moyen de paiement</b>
                        {payStatus === "failed" && <div className="alert alert-danger">{payError}</div>}
                        <div className="choice" role="radiogroup" aria-label="Moyen de paiement">
                            <label>
                                <input type="radio" name="pm" checked={method === "stripe"} onChange={() => setMethod("stripe")} />
                                <FiCreditCard size={22} />
                                <div>
                                    <b>Carte</b>
                                    <small>Bancaire</small>
                                </div>
                            </label>
                            <label>
                                <input type="radio" name="pm" checked={method === "cheque"} onChange={() => setMethod("cheque")} />
                                <FiFileText size={22} />
                                <div>
                                    <b>Chèque</b>
                                    <small>À l&rsquo;ordre de CommunityHub</small>
                                </div>
                            </label>
                        </div>
                        <button type="submit" className="btn btn-sun btn-full" disabled={payStatus === "loading"}>
                            {payStatus === "loading" ? "Paiement..." : `Payer ${PREMIUM_PRICE.toFixed(2).replace(".", ",")} €`}
                        </button>
                        <span className="secure">
                            <FiShield size={16} /> Paiement simulé, aucun débit réel
                        </span>
                    </form>
                </section>
            </div>
        </main>
    )
}

export default PremiumPage

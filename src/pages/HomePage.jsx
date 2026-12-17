import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import { FiGrid, FiStar, FiTag, FiUsers, FiMessageCircle } from "react-icons/fi"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import Avatar from "../components/Avatar"

function HomePage() {
    useDocumentTitle()
    const user = useSelector((state) => state.auth.user)

    return (
        <>
            <section className="hero">
                <svg className="net" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <g fill="none" stroke="rgba(255,255,255,.13)" strokeWidth="1.5">
                        <circle cx="930" cy="330" r="300" />
                        <circle cx="930" cy="330" r="190" />
                        <path d="M640 120L820 220 1040 140 1150 300 980 470 760 520 640 380z" />
                        <path d="M820 220L980 470M1040 140L760 520" />
                    </g>
                    <g fill="rgba(255,255,255,.35)">
                        <circle cx="640" cy="120" r="5" />
                        <circle cx="820" cy="220" r="5" />
                        <circle cx="1040" cy="140" r="5" />
                        <circle cx="1150" cy="300" r="5" />
                        <circle cx="980" cy="470" r="5" />
                        <circle cx="760" cy="520" r="5" />
                        <circle cx="640" cy="380" r="5" />
                    </g>
                    <circle cx="1040" cy="140" r="9" fill="#ffc83d" />
                </svg>
                <div className="wrap hero-g">
                    <div>
                        <h1>Trouvez les bonnes personnes, et parlez-leur directement.</h1>
                        <p className="lead">
                            Proposez vos compétences, construisez votre réseau et échangez en privé avec les membres
                            de la communauté.
                        </p>
                        <div className="cta">
                            {user ? (
                                <Link className="btn btn-w" to="/dashboard">
                                    <FiGrid size={18} /> Accéder à mon dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link className="btn btn-sun" to="/register">
                                        Créer un compte
                                    </Link>
                                    <Link className="btn btn-ol-w" to="/login">
                                        Se connecter
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="col" aria-hidden="true">
                        <div className="c-skill">
                            <div className="top">
                                <Avatar name="Camille Roux" size={42} />
                                <div>
                                    <b>Camille Roux</b>
                                    <small>Organisatrice</small>
                                </div>
                            </div>
                            <div className="hsk">
                                <b>Photographie d&rsquo;événements</b>
                                <span>
                                    220 €<small> / jour</small>
                                </span>
                            </div>
                        </div>
                        <div className="c-pre">
                            <FiStar size={15} /> Premium
                        </div>
                        <div className="c-req">
                            <p>
                                <Avatar name="Malik Benali" size={36} />
                                <span>
                                    <b>Malik Benali</b> souhaite vous ajouter à ses contacts
                                </span>
                            </p>
                            <div className="acts">
                                <span className="btn btn-p">Accepter</span>
                            </div>
                        </div>
                        <div className="c-msg">
                            <small>Inès Garnier</small>
                            <p>Tu serais dispo jeudi pour en parler ?</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="wrap feats">
                <h2>Tout ce qu&rsquo;il faut pour travailler avec les membres de la communauté</h2>
                <div className="fg">
                    <article className="ft ft-1">
                        <span className="ib">
                            <FiTag size={24} />
                        </span>
                        <div className="mini">
                            <span className="chip">
                                Design UX <b>320 €</b>
                            </span>
                            <span className="chip">
                                Traduction <b>180 €</b>
                            </span>
                            <span className="chip">
                                Montage vidéo <b>260 €</b>
                            </span>
                        </div>
                        <h3>Compétences</h3>
                        <p>
                            Présentez ce que vous savez faire et affichez votre tarif journalier. Les membres voient
                            tout de suite ce que vous proposez.
                        </p>
                    </article>
                    <article className="ft ft-2">
                        <span className="ib">
                            <FiUsers size={24} />
                        </span>
                        <div className="link-l">
                            <Avatar name="Léa Martin" size={44} />
                            <i />
                            <Avatar name="Hugo Lefèvre" size={44} />
                        </div>
                        <h3>Mise en réseau</h3>
                        <p>Envoyez une demande de contact. Dès qu&rsquo;elle est acceptée, vous faites partie du réseau de l&rsquo;autre.</p>
                    </article>
                    <article className="ft ft-3">
                        <span className="ib">
                            <FiMessageCircle size={24} />
                        </span>
                        <div className="bub">
                            <span>Ton atelier est complet ?</span>
                            <span>Il reste deux places !</span>
                        </div>
                        <h3>Messagerie privée</h3>
                        <p>Écrivez directement à vos contacts. Vos échanges restent entre vous.</p>
                    </article>
                </div>
            </section>
        </>
    )
}

export default HomePage

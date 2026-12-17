import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useParams } from "react-router-dom"
import {
    FiAlertTriangle,
    FiCalendar,
    FiChevronLeft,
    FiClock,
    FiCreditCard,
    FiEdit2,
    FiEyeOff,
    FiFileText,
    FiFlag,
    FiLock,
    FiMapPin,
    FiMonitor,
    FiSend,
    FiShield,
    FiStar,
    FiUsers,
    FiX,
} from "react-icons/fi"
import { fetchEventDetail, fetchEvents, postEventMessage, registerForEvent } from "../features/events/eventsSlice"
import {
    getCreatorId,
    getCreatorPseudo,
    getEventMessages,
    getMessageAuthor,
    getMessageDate,
    getMessageId,
    getMessageText,
    getParticipantsCount,
} from "../utils/eventFields"
import { formatEventDateTime, getEventStatus, isEventFull } from "../utils/eventStatus"
import { isAdminUser, isPremiumUser } from "../utils/user"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import { useToast } from "../hooks/useToast"
import Avatar from "../components/Avatar"
import Modal from "../components/Modal"

// Aucun endpoint de modération n'est documenté dans l'API (ni pour signaler un
// message, ni pour qu'un admin valide/refuse sa suppression). Comme pour la page
// Contact, l'UI est construite et fonctionnelle mais reste purement locale à ce
// composant : rien n'est persisté, tout revient à l'état initial au rechargement.
function ModerationModal({ show, onClose, onConfirm }) {
    const [action, setAction] = useState("signal")

    return (
        <Modal show={show} onClose={onClose}>
            <div className="dlg-h">
                <h2>Modérer ce message</h2>
                <button type="button" className="xbtn" aria-label="Fermer" onClick={onClose}>
                    <FiX size={20} />
                </button>
            </div>
            <div className="choice one" role="radiogroup" aria-label="Action de modération">
                <label>
                    <input type="radio" checked={action === "signal"} onChange={() => setAction("signal")} />
                    <FiFlag size={22} />
                    <div>
                        <b>Signaler</b>
                        <small>Le message reste visible avec la mention « Signalé ».</small>
                    </div>
                </label>
                <label>
                    <input type="radio" checked={action === "hide"} onChange={() => setAction("hide")} />
                    <FiEyeOff size={22} />
                    <div>
                        <b>Masquer</b>
                        <small>Le contenu est retiré du fil pour tous les membres.</small>
                    </div>
                </label>
            </div>
            <div className="acts">
                <button type="button" className="btn btn-s" onClick={onClose}>
                    Annuler
                </button>
                <button type="button" className="btn btn-d" onClick={() => onConfirm(action)}>
                    Confirmer
                </button>
            </div>
        </Modal>
    )
}

function RegistrationPanel({ event, user, registered }) {
    const dispatch = useDispatch()
    const showToast = useToast()
    const { registerStatus } = useSelector((state) => state.events)
    const [method, setMethod] = useState("carte")
    const [justRegistered, setJustRegistered] = useState(false)

    const status = getEventStatus(event)
    const creatorId = getCreatorId(event)
    const isOwner = user && String(creatorId) === String(user.id)
    const isPaid = event.price_type === "payant"
    const full = isEventFull(event)
    const alreadyRegistered = justRegistered || registered

    const handleRegister = async () => {
        try {
            const payment_method = isPaid ? (method === "carte" ? "stripe" : "cheque") : "stripe"
            await dispatch(registerForEvent({ event_id: event.id, payment_method })).unwrap()
            setJustRegistered(true)
            showToast("Inscription confirmée.")
            dispatch(fetchEventDetail(event.id))
        } catch (message) {
            showToast(typeof message === "string" ? message : "Impossible de vous inscrire.", "error")
        }
    }

    let body
    if (status === "past") {
        body = (
            <div className="state">
                <span className="si2">
                    <FiClock size={26} />
                </span>
                <b>Cet événement est terminé</b>
            </div>
        )
    } else if (isOwner) {
        body = (
            <>
                <div className="state org">
                    <span className="si2">
                        <FiStar size={26} />
                    </span>
                    <b>Vous organisez cet événement</b>
                    <p>{getParticipantsCount(event)} inscrit(s)</p>
                </div>
                <Link className="btn btn-s btn-full" to="/dashboard">
                    Voir mes revenus
                </Link>
            </>
        )
    } else if (alreadyRegistered) {
        body = (
            <div className="state ok">
                <span className="si2">
                    <FiClock size={26} />
                </span>
                <b>Vous êtes inscrit</b>
                <p>Rendez-vous le {formatEventDateTime(event.start_date)}.</p>
            </div>
        )
    } else if (full) {
        body = (
            <>
                <div className="state full">
                    <span className="si2">
                        <FiUsers size={26} />
                    </span>
                    <b>Cet événement est complet</b>
                </div>
                <button type="button" className="btn btn-p btn-full" disabled>
                    Complet
                </button>
            </>
        )
    } else if (!user) {
        body = (
            <Link className="btn btn-p btn-full" to="/login">
                Se connecter pour s&rsquo;inscrire
            </Link>
        )
    } else if (!isPremiumUser(user)) {
        body = (
            <div className="state">
                <span className="si2">
                    <FiLock size={26} />
                </span>
                <b>Réservé aux membres Premium</b>
                <p>Passez premium pour vous inscrire aux événements.</p>
                <Link className="btn btn-sun btn-full" to="/premium">
                    <FiStar size={18} /> Devenir premium
                </Link>
            </div>
        )
    } else if (isPaid) {
        body = (
            <>
                <div className="f">
                    <span>Moyen de paiement</span>
                    <div className="choice" role="radiogroup" aria-label="Moyen de paiement">
                        <label>
                            <input type="radio" checked={method === "carte"} onChange={() => setMethod("carte")} />
                            <FiCreditCard size={20} />
                            <div>
                                <b>Carte</b>
                            </div>
                        </label>
                        <label>
                            <input type="radio" checked={method === "cheque"} onChange={() => setMethod("cheque")} />
                            <FiFileText size={20} />
                            <div>
                                <b>Chèque</b>
                            </div>
                        </label>
                    </div>
                </div>
                <button type="button" className="btn btn-p btn-full" onClick={handleRegister} disabled={registerStatus === "loading"}>
                    Payer {Number(event.price).toLocaleString("fr-FR")} € et s&rsquo;inscrire
                </button>
                <span className="secure">
                    <FiShield size={16} /> Paiement simulé, aucun débit réel
                </span>
            </>
        )
    } else {
        body = (
            <button type="button" className="btn btn-p btn-full" onClick={handleRegister} disabled={registerStatus === "loading"}>
                S&rsquo;inscrire gratuitement
            </button>
        )
    }

    return (
        <aside className="reg pan">
            <h2>Inscription</h2>
            <div className="rg-p">
                <b>{event.price_type === "gratuit" ? "Gratuit" : `${Number(event.price).toLocaleString("fr-FR")} €`}</b>
                {event.price_type === "payant" && <span>par participant</span>}
            </div>
            {body}
        </aside>
    )
}

function Post({ event, message, isOwner, onModerate, moderation }) {
    // Vérifié en direct : les messages de /events/show.php n'ont aucun champ d'id
    // auteur (juste {id, message, created_at, pseudo}) — on ne peut comparer que
    // sur le pseudo, pas sur un identifiant utilisateur.
    const isByOrganizer = getMessageAuthor(message) === getCreatorPseudo(event)
    const id = getMessageId(message)
    const hidden = moderation[id]?.hidden
    const flagged = moderation[id]?.flagged

    return (
        <li className={`post${isByOrganizer ? " byorg" : ""}${hidden ? " hid" : ""}`}>
            <Avatar name={getMessageAuthor(message)} size={44} />
            <div>
                <div className="pmeta">
                    <b>{getMessageAuthor(message)}</b>
                    {isByOrganizer && <span className="bdg b-org">Organisateur</span>}
                    {flagged && !hidden && (
                        <span className="bdg b-full">
                            <FiFlag size={13} /> Signalé
                        </span>
                    )}
                    <time>{getMessageDate(message) ? formatEventDateTime(getMessageDate(message)) : ""}</time>
                </div>
                <p>{hidden ? "Ce message a été masqué par l'organisateur." : getMessageText(message)}</p>
                {isOwner && !isByOrganizer && !hidden && (
                    <button type="button" className="modbtn" onClick={() => onModerate(id)}>
                        <FiFlag size={15} /> Signaler / modérer
                    </button>
                )}
            </div>
        </li>
    )
}

function EventDetailPage() {
    const { id } = useParams()
    const dispatch = useDispatch()
    const showToast = useToast()
    const user = useSelector((state) => state.auth.user)
    const { item: event, status } = useSelector((state) => state.events.detail)
    const { messageStatus } = useSelector((state) => state.events)
    const myRegistrations = useSelector((state) => state.events.lists.myRegistrations?.items ?? [])
    const [replyText, setReplyText] = useState("")
    const [moderatingId, setModeratingId] = useState(null)
    const [moderation, setModeration] = useState({})

    useDocumentTitle(event?.name ?? "Événement")

    useEffect(() => {
        dispatch(fetchEventDetail(id))
    }, [dispatch, id])

    // /events/show.php ne renvoie aucun indicateur "je suis inscrit" sur l'événement
    // lui-même : on le déduit en recoupant avec la liste des inscriptions du membre
    // connecté (sinon le bouton d'inscription resterait affiché après un rechargement
    // même pour un événement déjà rejoint, jusqu'au message d'erreur du serveur).
    useEffect(() => {
        if (user) {
            dispatch(fetchEvents({ target: "myRegistrations", filters: { registered_user_id: user.id } }))
        }
    }, [dispatch, user])

    if (status === "failed") {
        return (
            <main className="wrap page">
                <Link className="back" to="/events">
                    <FiChevronLeft size={18} /> Tous les événements
                </Link>
                <div className="empty">
                    <FiAlertTriangle size={20} /> Cet événement est introuvable.
                </div>
            </main>
        )
    }

    if (status === "loading" || !event) {
        return (
            <main className="wrap page">
                <div className="spin">
                    <i />
                </div>
            </main>
        )
    }

    const isOwner = user && String(getCreatorId(event)) === String(user.id)
    const canEdit = isOwner || isAdminUser(user)
    const messages = getEventMessages(event)
    const registered = myRegistrations.some((registration) => String(registration.id) === String(event.id))

    const handlePost = async (submitEvent) => {
        submitEvent.preventDefault()
        if (!replyText.trim()) return
        try {
            await dispatch(postEventMessage({ event_id: event.id, message: replyText.trim() })).unwrap()
            setReplyText("")
            dispatch(fetchEventDetail(id))
            showToast("Message publié.")
        } catch (message) {
            showToast(typeof message === "string" ? message : "Impossible d'envoyer le message.", "error")
        }
    }

    const confirmModeration = (action) => {
        setModeration((current) => ({
            ...current,
            [moderatingId]: action === "hide" ? { hidden: true } : { flagged: true },
        }))
        setModeratingId(null)
        showToast(action === "hide" ? "Message masqué." : "Message signalé.")
    }

    return (
        <main className="wrap page">
            <Link className="back" to="/events">
                <FiChevronLeft size={18} /> Tous les événements
            </Link>
            <div className="evd">
                <div className="evh">
                    <div className="cov big">
                        {event.image ? (
                            <img src={event.image} alt="" />
                        ) : (
                            <div className="cov-ph">
                                <FiCalendar size={40} />
                            </div>
                        )}
                    </div>
                    <div className="ph">
                        <h1>{event.name}</h1>
                        {canEdit && (
                            <Link className="btn btn-s btn-sm" to={`/events/${event.id}/edit`}>
                                <FiEdit2 size={16} /> Modifier
                            </Link>
                        )}
                    </div>
                    <div className="org">
                        <Avatar name={getCreatorPseudo(event)} size={34} />
                        <span>
                            Organisé par <b>{isOwner ? "vous" : getCreatorPseudo(event)}</b>
                        </span>
                    </div>
                    <div className="facts">
                        <div className="fact">
                            <small>
                                <FiCalendar size={15} /> Début
                            </small>
                            <b>{formatEventDateTime(event.start_date)}</b>
                        </div>
                        <div className="fact">
                            <small>
                                <FiClock size={15} /> Fin
                            </small>
                            <b>{formatEventDateTime(event.end_date)}</b>
                        </div>
                        <div className="fact">
                            <small>
                                {event.event_type === "distanciel" ? <FiMonitor size={15} /> : <FiMapPin size={15} />} Format
                            </small>
                            <b>{event.event_type === "distanciel" ? "Distanciel" : "Présentiel"}</b>
                        </div>
                        <div className="fact">
                            <small>
                                <FiUsers size={15} /> Participants
                            </small>
                            <b>
                                {getParticipantsCount(event)} / {event.max_participants}
                            </b>
                        </div>
                    </div>
                </div>

                <RegistrationPanel event={event} user={user} registered={registered} />

                <div className="evbody">
                    <section className="intro">
                        <h2>Présentation</h2>
                        <p>{event.introduction}</p>
                    </section>

                    <section className="forum">
                        <div className="ph">
                            <div>
                                <h2>
                                    Discussion <span className="cnt">{messages.length}</span>
                                </h2>
                                <p>
                                    Fil public, visible par tous les membres.
                                    {isOwner && " En tant qu'organisateur, vous pouvez signaler ou modérer chaque message."}
                                </p>
                            </div>
                        </div>
                        {messages.length > 0 ? (
                            <ul className="thread">
                                {messages.map((message) => (
                                    <Post
                                        key={getMessageId(message)}
                                        event={event}
                                        message={message}
                                        isOwner={isOwner}
                                        onModerate={setModeratingId}
                                        moderation={moderation}
                                    />
                                ))}
                            </ul>
                        ) : (
                            <div className="empty">Aucun message pour le moment. Lancez la discussion !</div>
                        )}
                        {user ? (
                            <form className="reply" onSubmit={handlePost}>
                                <Avatar name={user.pseudo} src={user.avatar} size={44} />
                                <div className="rbox">
                                    <textarea
                                        className="in"
                                        placeholder="Posez une question ou partagez une info avec les participants…"
                                        value={replyText}
                                        onChange={(event) => setReplyText(event.target.value)}
                                    />
                                    <button type="submit" className="btn btn-p" disabled={messageStatus === "loading"}>
                                        <FiSend size={18} /> Publier
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <p className="alt" style={{ textAlign: "left" }}>
                                Envie de participer à la discussion ? <Link to="/login">Se connecter</Link>
                            </p>
                        )}
                    </section>
                </div>
            </div>

            <ModerationModal show={moderatingId !== null} onClose={() => setModeratingId(null)} onConfirm={confirmModeration} />
        </main>
    )
}

export default EventDetailPage

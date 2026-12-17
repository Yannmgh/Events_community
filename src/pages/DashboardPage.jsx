import { useEffect, useMemo, useState } from "react"
import { yupResolver } from "@hookform/resolvers/yup"
import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import * as yup from "yup"
import {
    FiChevronRight,
    FiDollarSign,
    FiEdit2,
    FiHeart,
    FiLock,
    FiMail,
    FiMessageCircle,
    FiPlus,
    FiStar,
    FiTag,
    FiUsers,
    FiX,
} from "react-icons/fi"
import { fetchMe, patchUser, updateProfile, clearUpdateStatus } from "../features/auth/authSlice"
import { fetchEvents, likeOrganizer } from "../features/events/eventsSlice"
import { getCreatorId, getParticipantsCount } from "../utils/eventFields"
import { computeOrganizerEarnings, formatMoney } from "../utils/eventEarnings"
import { formatEventDay, formatEventMonth, getEventStatus } from "../utils/eventStatus"
import { isPremiumUser, userDisplayName } from "../utils/user"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import { useToast } from "../hooks/useToast"
import Avatar from "../components/Avatar"
import FormField from "../components/FormField"
import Modal from "../components/Modal"

const STATUS_LABELS = { 1: "Membre", 2: "Organisateur", 3: "Admin" }

const QUICK_LINKS = [
    { to: "/skills", label: "Compétences", icon: FiTag, text: "Gérez vos compétences et vos tarifs." },
    { to: "/contacts", label: "Contacts", icon: FiUsers, text: "Gérez vos demandes et votre réseau." },
    { to: "/messages", label: "Messages", icon: FiMessageCircle, text: "Lisez et envoyez vos messages privés." },
]

const profileSchema = yup.object({
    pseudo: yup.string().required("Le pseudo est obligatoire").min(3, "3 caractères minimum"),
    email: yup.string().required("L'email est obligatoire").email("L'email est invalide"),
    avatar: yup.string().nullable().transform((value) => (value ? value : undefined)).url("L'URL de l'avatar est invalide"),
    firstname: yup.string().required("Le prénom est obligatoire"),
    lastname: yup.string().required("Le nom est obligatoire"),
    birthdate: yup.string().required("La date de naissance est obligatoire"),
    address: yup.string().required("L'adresse est obligatoire"),
    postal_code: yup.string().required("Le code postal est obligatoire"),
    city: yup.string().required("La ville est obligatoire"),
    phone: yup.string().nullable(),
})

function EditProfileModal({ show, onHide, profile }) {
    const dispatch = useDispatch()
    const showToast = useToast()
    const { updateStatus, updateError } = useSelector((state) => state.auth)

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(profileSchema),
        values: {
            pseudo: profile?.pseudo ?? "",
            email: profile?.email ?? "",
            avatar: profile?.avatar ?? "",
            firstname: profile?.firstname ?? "",
            lastname: profile?.lastname ?? "",
            birthdate: profile?.birthdate ?? "",
            address: profile?.address ?? "",
            postal_code: profile?.postal_code ?? "",
            city: profile?.city ?? "",
            phone: profile?.phone ?? "",
        },
    })

    const close = () => {
        dispatch(clearUpdateStatus())
        onHide()
    }

    const onSubmit = async (data) => {
        try {
            await dispatch(updateProfile({ ...data, password: "" })).unwrap()
            dispatch(patchUser(data))
            showToast("Profil mis à jour.")
            onHide()
        } catch {
            // l'erreur est déjà exposée via le state Redux (updateError)
        }
    }

    return (
        <Modal show={show} onClose={close} large>
            <div className="dlg-h">
                <h2>Modifier mon profil</h2>
                <button type="button" className="xbtn" aria-label="Fermer" onClick={close}>
                    <FiX size={20} />
                </button>
            </div>
            <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                {updateStatus === "failed" && <div className="alert alert-danger">{updateError}</div>}
                <div className="row2">
                    <FormField label="Pseudo" error={errors.pseudo?.message}>
                        <input className="in" type="text" {...register("pseudo")} />
                    </FormField>
                    <FormField label="Email" error={errors.email?.message}>
                        <input className="in" type="email" {...register("email")} />
                    </FormField>
                </div>
                <div className="row2">
                    <FormField label="Prénom" error={errors.firstname?.message}>
                        <input className="in" type="text" {...register("firstname")} />
                    </FormField>
                    <FormField label="Nom" error={errors.lastname?.message}>
                        <input className="in" type="text" {...register("lastname")} />
                    </FormField>
                </div>
                <div className="row2">
                    <FormField label="Date de naissance" error={errors.birthdate?.message}>
                        <input className="in" type="date" {...register("birthdate")} />
                    </FormField>
                    <FormField label="Téléphone" optional error={errors.phone?.message}>
                        <input className="in" type="tel" {...register("phone")} />
                    </FormField>
                </div>
                <FormField label="Adresse" error={errors.address?.message}>
                    <input className="in" type="text" {...register("address")} />
                </FormField>
                <div className="row2">
                    <FormField label="Code postal" error={errors.postal_code?.message}>
                        <input className="in" type="text" {...register("postal_code")} />
                    </FormField>
                    <FormField label="Ville" error={errors.city?.message}>
                        <input className="in" type="text" {...register("city")} />
                    </FormField>
                </div>
                <FormField label="Avatar (URL)" optional error={errors.avatar?.message}>
                    <input className="in" type="text" placeholder="https://…" {...register("avatar")} />
                </FormField>
                <div className="acts">
                    <button type="button" className="btn btn-s" onClick={close}>
                        Annuler
                    </button>
                    <button type="submit" className="btn btn-p" disabled={updateStatus === "loading"}>
                        {updateStatus === "loading" ? "Enregistrement..." : "Enregistrer"}
                    </button>
                </div>
            </form>
        </Modal>
    )
}

function EventRow({ event, organized }) {
    const status = getEventStatus(event)
    return (
        <Link className="erow" to={`/events/${event.id}`}>
            <span className={`mdt${status === "past" ? " old" : ""}`}>
                <b>{formatEventDay(event.start_date)}</b>
                <span>{formatEventMonth(event.start_date)}</span>
            </span>
            <span className="who2">
                <b>{event.name}</b>
                <span>
                    {event.event_type === "distanciel" ? "Distanciel" : "Présentiel"}
                    {organized ? `, ${getParticipantsCount(event)} / ${event.max_participants} inscrits` : ""}
                </span>
            </span>
            {status === "ongoing" && (
                <span className="bdg b-live">
                    <i /> En cours
                </span>
            )}
            <FiChevronRight size={18} />
        </Link>
    )
}

function RegistrationsSection({ user }) {
    const dispatch = useDispatch()
    const showToast = useToast()
    const [tab, setTab] = useState("upcoming")
    const [likedIds, setLikedIds] = useState(() => new Set())
    const upcoming = useSelector((state) => state.events.lists.registrationsUpcoming) ?? { items: [], status: "idle" }
    const past = useSelector((state) => state.events.lists.registrationsPast) ?? { items: [], status: "idle" }

    useEffect(() => {
        if (!user?.id) return
        dispatch(fetchEvents({ target: "registrationsUpcoming", filters: { registered_user_id: user.id, date_filter: "upcoming" } }))
        dispatch(fetchEvents({ target: "registrationsPast", filters: { registered_user_id: user.id, date_filter: "past" } }))
    }, [dispatch, user?.id])

    const list = tab === "upcoming" ? upcoming : past

    const handleLike = async (creatorId) => {
        try {
            await dispatch(likeOrganizer(creatorId)).unwrap()
            showToast("Organisateur liké.")
        } catch {
            // Un double like renvoie une erreur côté API ("Vous avez déjà liké cet
            // utilisateur") : plutôt qu'une erreur brute, on considère simplement
            // que c'est déjà fait et on désactive le bouton.
        }
        setLikedIds((current) => new Set(current).add(String(creatorId)))
    }

    return (
        <section className="pan">
            <div className="ph">
                <h2>Mes inscriptions</h2>
                <div className="tabs sm" role="tablist">
                    <button type="button" role="tab" aria-selected={tab === "upcoming"} onClick={() => setTab("upcoming")}>
                        En cours
                    </button>
                    <button type="button" role="tab" aria-selected={tab === "past"} onClick={() => setTab("past")}>
                        Passées
                    </button>
                </div>
            </div>
            {list.status === "loading" && (
                <div className="spin">
                    <i />
                </div>
            )}
            {list.status === "succeeded" && list.items.length === 0 && (
                <div className="empty">
                    {tab === "upcoming" ? "Aucune inscription en cours." : "Aucune inscription passée."}
                    <br />
                    <Link className="btn btn-s btn-sm" style={{ marginTop: 12 }} to="/events">
                        Voir les événements
                    </Link>
                </div>
            )}
            {list.items.length > 0 && (
                <div className="elist">
                    {list.items.map((event) => {
                        const creatorId = getCreatorId(event)
                        const isOwnEvent = String(creatorId) === String(user?.id)
                        const liked = likedIds.has(String(creatorId))
                        return (
                            <div key={event.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div style={{ flex: 1 }}>
                                    <EventRow event={event} />
                                </div>
                                {tab === "past" && !isOwnEvent && (
                                    <button
                                        type="button"
                                        className="btn btn-s btn-sm"
                                        onClick={() => handleLike(creatorId)}
                                        disabled={liked}
                                    >
                                        <FiHeart size={16} /> {liked ? "Liké" : "J'aime"}
                                    </button>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}
        </section>
    )
}

function OrganizedSection({ user, premium }) {
    const dispatch = useDispatch()
    const [tab, setTab] = useState("upcoming")
    const upcoming = useSelector((state) => state.events.lists.organizedUpcoming) ?? { items: [], status: "idle" }
    const past = useSelector((state) => state.events.lists.organizedPast) ?? { items: [], status: "idle" }

    useEffect(() => {
        if (!user?.id || !premium) return
        dispatch(fetchEvents({ target: "organizedUpcoming", filters: { creator_id: user.id, date_filter: "upcoming" } }))
        dispatch(fetchEvents({ target: "organizedPast", filters: { creator_id: user.id, date_filter: "past" } }))
    }, [dispatch, user?.id, premium])

    if (!premium) {
        return (
            <section className="pan">
                <div className="ph">
                    <h2>Mes événements organisés</h2>
                </div>
                <div className="mini-locked">
                    <span>
                        <FiLock size={22} />
                    </span>
                    <p>Organiser des événements est réservé aux membres Premium.</p>
                    <Link className="btn btn-sun btn-sm" to="/premium">
                        <FiStar size={16} /> Devenir premium
                    </Link>
                </div>
            </section>
        )
    }

    const list = tab === "upcoming" ? upcoming : past

    return (
        <section className="pan">
            <div className="ph">
                <h2>Mes événements organisés</h2>
                <div className="tabs sm" role="tablist">
                    <button type="button" role="tab" aria-selected={tab === "upcoming"} onClick={() => setTab("upcoming")}>
                        En cours
                    </button>
                    <button type="button" role="tab" aria-selected={tab === "past"} onClick={() => setTab("past")}>
                        Passés
                    </button>
                </div>
            </div>
            {list.status === "loading" && (
                <div className="spin">
                    <i />
                </div>
            )}
            {list.status === "succeeded" && list.items.length === 0 && (
                <div className="empty">{tab === "upcoming" ? "Aucun événement en cours." : "Aucun événement passé."}</div>
            )}
            {list.items.length > 0 && (
                <div className="elist">
                    {list.items.map((event) => (
                        <EventRow key={event.id} event={event} organized />
                    ))}
                </div>
            )}
            <Link className="btn btn-s btn-full" style={{ marginTop: 14 }} to="/events/create">
                <FiPlus size={18} /> Créer un événement
            </Link>
        </section>
    )
}

// Pas d'endpoint documenté pour une demande de retrait : comme pour la page
// Contact, le bouton est fonctionnel visuellement mais ne déclenche aucun appel
// réseau. Les montants "retirés" ne vivent que dans cet état de composant et
// disparaissent au rechargement de la page.
function WithdrawModal({ show, onClose, available, onConfirm }) {
    const [amount, setAmount] = useState(String(available))

    useEffect(() => {
        if (show) setAmount(String(available))
    }, [show, available])

    const handleSubmit = (event) => {
        event.preventDefault()
        const value = Number(amount)
        if (!(value >= 1 && value <= available)) return
        onConfirm(value)
    }

    return (
        <Modal show={show} onClose={onClose}>
            <div className="dlg-h">
                <h2>Demander un retrait</h2>
                <button type="button" className="xbtn" aria-label="Fermer" onClick={onClose}>
                    <FiX size={20} />
                </button>
            </div>
            <form className="form" onSubmit={handleSubmit}>
                <p style={{ margin: 0, color: "var(--mute)" }}>
                    Disponible au retrait : <b style={{ color: "var(--ink)" }}>{formatMoney(available)}</b>
                </p>
                <FormField label="Montant à retirer">
                    <span className="affix">
                        <input
                            className="in"
                            type="number"
                            min="1"
                            max={available}
                            value={amount}
                            onChange={(event) => setAmount(event.target.value)}
                        />
                        <i>€</i>
                    </span>
                </FormField>
                <div className="acts">
                    <button type="button" className="btn btn-s" onClick={onClose}>
                        Annuler
                    </button>
                    <button type="submit" className="btn btn-p">
                        Envoyer la demande
                    </button>
                </div>
            </form>
        </Modal>
    )
}

function RevenuePanel() {
    const showToast = useToast()
    const [showWithdraw, setShowWithdraw] = useState(false)
    const [withdrawals, setWithdrawals] = useState([])
    const upcoming = useSelector((state) => state.events.lists.organizedUpcoming) ?? { items: [] }
    const past = useSelector((state) => state.events.lists.organizedPast) ?? { items: [] }

    // Les listes sont déjà déclenchées par <OrganizedSection>, affiché juste en
    // dessous : on ne relance pas les mêmes requêtes ici, on lit simplement le
    // même état Redux.
    const organized = useMemo(() => [...upcoming.items, ...past.items], [upcoming.items, past.items])
    const earnings = computeOrganizerEarnings(organized)
    const withdrawn = withdrawals.reduce((total, value) => total + value, 0)
    const available = Math.max(0, earnings - withdrawn)
    const participants = organized.reduce((total, event) => total + getParticipantsCount(event), 0)
    const fillRate = organized.length
        ? Math.round(
              (organized.reduce((total, event) => total + getParticipantsCount(event) / (Number(event.max_participants) || 1), 0) /
                  organized.length) *
                  100
          )
        : 0
    const paidEvents = organized
        .filter((event) => event.price_type === "payant")
        .map((event) => ({ event, amount: (Number(event.price) || 0) * getParticipantsCount(event) }))
        .sort((a, b) => b.amount - a.amount)
    const topAmount = paidEvents[0]?.amount || 1

    const handleConfirmWithdraw = (value) => {
        setWithdrawals((current) => [...current, value])
        setShowWithdraw(false)
        showToast(`Demande de retrait de ${formatMoney(value)} envoyée.`)
    }

    return (
        <section className="rev">
            <div className="rev-l">
                <span className="lab">
                    <FiDollarSign size={18} /> Argent généré
                </span>
                <div className="money">{formatMoney(earnings)}</div>
                <p>Total des inscriptions payantes à vos événements (après commission de 10 %).</p>
                <dl className="rl">
                    <div>
                        <dt>Disponible au retrait</dt>
                        <dd>{formatMoney(available)}</dd>
                    </div>
                    {withdrawn > 0 && (
                        <div>
                            <dt>Retraits demandés</dt>
                            <dd>{formatMoney(withdrawn)}</dd>
                        </div>
                    )}
                </dl>
                <button type="button" className="btn btn-w" onClick={() => setShowWithdraw(true)} disabled={available <= 0}>
                    <FiDollarSign size={18} /> Demander un retrait
                </button>
            </div>
            <div className="rev-r">
                <h2>Statistiques</h2>
                <div className="kpis">
                    <div className="kpi">
                        <b>{organized.length}</b>
                        <span>Événements organisés</span>
                    </div>
                    <div className="kpi">
                        <b>{participants}</b>
                        <span>Participants au total</span>
                    </div>
                    <div className="kpi">
                        <b>{fillRate} %</b>
                        <span>Taux de remplissage moyen</span>
                    </div>
                </div>
                <div>
                    <h3 className="bt">Recettes par événement</h3>
                    {paidEvents.length > 0 ? (
                        <div className="bars">
                            {paidEvents.map(({ event, amount }) => (
                                <div className="bar" key={event.id}>
                                    <span>{event.name}</span>
                                    <b>{formatMoney(amount)}</b>
                                    <i>
                                        <span style={{ width: `${Math.round((amount / topAmount) * 100)}%` }} />
                                    </i>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="sample">Aucun événement payant pour le moment.</p>
                    )}
                </div>
            </div>
            <WithdrawModal show={showWithdraw} onClose={() => setShowWithdraw(false)} available={available} onConfirm={handleConfirmWithdraw} />
        </section>
    )
}

function DashboardPage() {
    useDocumentTitle("Dashboard")
    const dispatch = useDispatch()
    const { user } = useSelector((state) => state.auth)
    const [showEdit, setShowEdit] = useState(false)
    const premium = isPremiumUser(user)

    useEffect(() => {
        dispatch(fetchMe())
    }, [dispatch])

    if (!user) {
        return (
            <main className="wrap page">
                <div className="spin">
                    <i />
                </div>
            </main>
        )
    }

    return (
        <main className="wrap page">
            <div className="pagehead">
                <div>
                    <h1>Bonjour, {user.firstname || user.pseudo}</h1>
                    <p>Votre espace personnel CommunityHub.</p>
                </div>
            </div>

            <div className="dg">
                <section className="pan prof">
                    <div className="pid">
                        <Avatar name={userDisplayName(user)} src={user.avatar} size={96} />
                        <div>
                            <h2>{user.pseudo}</h2>
                            <span className="mail">
                                <FiMail size={16} /> {user.email}
                            </span>
                        </div>
                    </div>
                    <div className="meta">
                        {premium ? (
                            <span className="bdg b-pre">
                                <FiStar size={14} /> Premium
                            </span>
                        ) : (
                            <span className={`bdg ${user.user_status_id === 2 ? "b-org" : "b-mem"}`}>
                                {STATUS_LABELS[user.user_status_id] ?? "Membre"}
                            </span>
                        )}
                        <button type="button" className="btn btn-s btn-sm" onClick={() => setShowEdit(true)}>
                            <FiEdit2 size={17} /> Modifier mon profil
                        </button>
                    </div>
                </section>

                {premium ? (
                    <section className="prem okp">
                        <span className="bdg b-pre" style={{ alignSelf: "flex-start" }}>
                            <FiStar size={14} /> Premium
                        </span>
                        <h2>Toutes les fonctionnalités sont débloquées.</h2>
                        <p>Compétences, contacts et messagerie privée sont accessibles depuis les raccourcis ci-dessous.</p>
                    </section>
                ) : (
                    <section className="prem">
                        <span className="seal" />
                        <h2>Passez premium</h2>
                        <p>Débloquez les compétences, les contacts et la messagerie privée.</p>
                        <Link className="btn btn-p" to="/premium">
                            <FiStar size={18} /> Voir l&rsquo;offre Premium
                        </Link>
                    </section>
                )}
            </div>

            {premium && <RevenuePanel />}

            <div className="sc">
                {QUICK_LINKS.map(({ to, label, icon: Icon, text }) =>
                    premium ? (
                        <Link key={to} className="sct" to={to}>
                            <span className="ib">
                                <Icon size={24} />
                            </span>
                            <span className="go">
                                <FiChevronRight size={20} />
                            </span>
                            <div>
                                <h3>{label}</h3>
                                <p>{text}</p>
                            </div>
                        </Link>
                    ) : (
                        <Link
                            key={to}
                            className="sct lk"
                            to="/premium"
                            aria-label={`${label}, réservé aux membres premium`}
                        >
                            <span className="ib">
                                <Icon size={24} />
                            </span>
                            <span className="lockpill">
                                <FiLock size={14} /> Premium
                            </span>
                            <div>
                                <h3>{label}</h3>
                                <p>{text}</p>
                            </div>
                        </Link>
                    )
                )}
            </div>

            <RegistrationsSection user={user} />
            <OrganizedSection user={user} premium={premium} />

            <EditProfileModal show={showEdit} onHide={() => setShowEdit(false)} profile={user} />
        </main>
    )
}

export default DashboardPage

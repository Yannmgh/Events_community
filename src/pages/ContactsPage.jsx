import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { FiCheck, FiClock, FiInbox, FiMessageCircle, FiSearch, FiSend, FiUserPlus } from "react-icons/fi"
import {
    acceptContactRequest,
    fetchAllUsers,
    fetchContacts,
    sendContactRequest,
} from "../features/contacts/contactsSlice"
import { sendMessage } from "../features/messages/messagesSlice"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import { useToast } from "../hooks/useToast"
import { useTableSearch } from "../hooks/useTableSearch"
import { userDisplayName } from "../utils/user"
import Avatar from "../components/Avatar"

// Vérifié en direct sur /contacts/index.php : {requester_id, receiver_id,
// status: "pending"|"accepted", requester_pseudo, receiver_pseudo}.
function otherUserId(contact, myId) {
    return String(contact.requester_id) === String(myId) ? contact.receiver_id : contact.requester_id
}

function otherPseudo(contact, myId) {
    return String(contact.requester_id) === String(myId) ? contact.receiver_pseudo : contact.requester_pseudo
}

function Person({ name, sub, children }) {
    return (
        <div className="prow">
            <Avatar name={name} size={42} />
            <div className="who2">
                <b>{name}</b>
                {sub && <span>{sub}</span>}
            </div>
            {children}
        </div>
    )
}

function QuickMessageForm({ receiverId, onSent }) {
    const dispatch = useDispatch()
    const showToast = useToast()
    const [message, setMessage] = useState("")
    const { sendStatus } = useSelector((state) => state.messages)

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (!message.trim()) return
        try {
            await dispatch(sendMessage({ receiver_id: receiverId, message })).unwrap()
            setMessage("")
            showToast("Message envoyé.")
            onSent?.()
        } catch {
            showToast("Impossible d'envoyer le message.", "error")
        }
    }

    return (
        <form className="inl" onSubmit={handleSubmit}>
            <input
                className="in"
                placeholder="Écrire un message…"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                autoFocus
            />
            <button className="ibtn" type="submit" aria-label="Envoyer" disabled={sendStatus === "loading"}>
                <FiSend size={19} />
            </button>
        </form>
    )
}

function ContactsPage() {
    useDocumentTitle("Mes contacts")
    const dispatch = useDispatch()
    const showToast = useToast()
    const user = useSelector((state) => state.auth.user)
    const { items: contacts, status, allUsers, allUsersStatus, actionError } = useSelector((state) => state.contacts)
    const [openMessageFor, setOpenMessageFor] = useState(null)

    useEffect(() => {
        dispatch(fetchContacts())
        dispatch(fetchAllUsers())
    }, [dispatch])

    const { accepted, pendingReceived, pendingSent } = useMemo(() => {
        const result = { accepted: [], pendingReceived: [], pendingSent: [] }
        contacts.forEach((contact) => {
            if (contact.status === "accepted") {
                result.accepted.push(contact)
            } else if (String(contact.receiver_id) === String(user?.id)) {
                result.pendingReceived.push(contact)
            } else {
                result.pendingSent.push(contact)
            }
        })
        return result
    }, [contacts, user?.id])

    const connectedIds = useMemo(
        () => new Set(contacts.map((contact) => String(otherUserId(contact, user?.id)))),
        [contacts, user?.id]
    )

    const directory = allUsers.filter((item) => String(item.id) !== String(user?.id) && !connectedIds.has(String(item.id)))
    const { search, setSearch, filtered } = useTableSearch(directory, (item) => `${userDisplayName(item)} ${item.email ?? ""}`)

    const handleAdd = async (receiverId) => {
        try {
            await dispatch(sendContactRequest({ receiver_id: receiverId })).unwrap()
            dispatch(fetchContacts())
            showToast("Demande de contact envoyée.")
        } catch {
            // l'erreur est déjà exposée via actionError
        }
    }

    const handleAccept = async (contactId) => {
        try {
            await dispatch(acceptContactRequest({ contact_id: contactId })).unwrap()
            dispatch(fetchContacts())
            showToast("Contact accepté.")
        } catch {
            // l'erreur est déjà exposée via actionError
        }
    }

    return (
        <main className="wrap page">
            <div className="pagehead">
                <div>
                    <h1>Mes contacts</h1>
                    <p>Acceptez les demandes, écrivez à vos contacts et agrandissez votre réseau.</p>
                </div>
            </div>

            {actionError && <div className="alert alert-danger">{actionError}</div>}

            {pendingReceived.length > 0 && (
                <section className="reqs">
                    <h2>
                        <FiInbox size={20} /> Demandes reçues <span className="cnt">{pendingReceived.length}</span>
                    </h2>
                    <ul>
                        {pendingReceived.map((contact) => (
                            <li key={contact.id}>
                                <Person name={otherPseudo(contact, user?.id)}>
                                    <button type="button" className="btn btn-p btn-sm" onClick={() => handleAccept(contact.id)}>
                                        <FiCheck size={16} /> Accepter
                                    </button>
                                </Person>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <div className="cg">
                <section className="pan">
                    <div className="ph">
                        <h2 style={{ display: "flex", gap: 10, alignItems: "center" }}>
                            Mes contacts <span className="cnt">{accepted.length}</span>
                        </h2>
                    </div>
                    {status === "loading" && (
                        <div className="spin">
                            <i />
                        </div>
                    )}
                    {status === "succeeded" && accepted.length === 0 && (
                        <div className="empty">Vous n&rsquo;avez pas encore de contact accepté.</div>
                    )}
                    {accepted.length > 0 && (
                        <ul className="plist">
                            {accepted.map((contact) => {
                                const otherId = otherUserId(contact, user?.id)
                                const name = otherPseudo(contact, user?.id)
                                const isOpen = openMessageFor === contact.id
                                return (
                                    <li key={contact.id}>
                                        <Person name={name}>
                                            <button
                                                type="button"
                                                className={`btn btn-sm ${isOpen ? "btn-p" : "btn-s"}`}
                                                aria-expanded={isOpen}
                                                onClick={() => setOpenMessageFor(isOpen ? null : contact.id)}
                                            >
                                                <FiMessageCircle size={17} /> Message
                                            </button>
                                        </Person>
                                        {isOpen && <QuickMessageForm receiverId={otherId} onSent={() => setOpenMessageFor(null)} />}
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                    <h3 className="subh">
                        <FiClock size={18} /> Demandes envoyées <span className="cnt">{pendingSent.length}</span>
                    </h3>
                    {pendingSent.length > 0 ? (
                        <ul className="plist">
                            {pendingSent.map((contact) => (
                                <li key={contact.id}>
                                    <Person name={otherPseudo(contact, user?.id)}>
                                        <span className="bdg b-wait">
                                            <FiClock size={13} /> En attente
                                        </span>
                                    </Person>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="sample">Aucune demande en attente.</p>
                    )}
                </section>

                <section className="pan">
                    <div className="ph">
                        <h2>Ajouter un contact</h2>
                    </div>
                    <label className="srch">
                        <span className="si">
                            <FiSearch size={19} />
                        </span>
                        <input
                            className="in"
                            type="search"
                            placeholder="Rechercher un membre par nom ou pseudo"
                            aria-label="Rechercher un membre"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </label>
                    {allUsersStatus === "loading" && (
                        <div className="spin">
                            <i />
                        </div>
                    )}
                    <div className="dir">
                        {filtered.length > 0 ? (
                            <ul className="plist">
                                {filtered.map((item) => (
                                    <li key={item.id}>
                                        <Person name={userDisplayName(item)} sub={item.pseudo ? `@${item.pseudo}` : undefined}>
                                            <button type="button" className="btn btn-s btn-sm" onClick={() => handleAdd(item.id)}>
                                                <FiUserPlus size={17} /> Ajouter
                                            </button>
                                        </Person>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            allUsersStatus === "succeeded" && <div className="empty">Aucun membre ne correspond à votre recherche.</div>
                        )}
                    </div>
                </section>
            </div>
        </main>
    )
}

export default ContactsPage

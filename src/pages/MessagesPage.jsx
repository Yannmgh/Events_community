import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { FiInbox, FiSend } from "react-icons/fi"
import { fetchReceivedMessages, fetchSentMessages } from "../features/messages/messagesSlice"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import Avatar from "../components/Avatar"

function MessagesPage() {
    useDocumentTitle("Mes messages")
    const dispatch = useDispatch()
    const { received, receivedStatus, sent, sentStatus } = useSelector((state) => state.messages)
    const [tab, setTab] = useState("received")
    const [unreadOnly, setUnreadOnly] = useState(false)

    useEffect(() => {
        dispatch(fetchReceivedMessages())
        dispatch(fetchSentMessages())
    }, [dispatch])

    const list = useMemo(() => {
        const source = tab === "received" ? received : sent
        return tab === "received" && unreadOnly ? source.filter((item) => !item.is_read) : source
    }, [tab, received, sent, unreadOnly])
    const status = tab === "received" ? receivedStatus : sentStatus
    const unreadCount = received.filter((item) => !item.is_read).length

    return (
        <main className="wrap page">
            <div className="pagehead">
                <div>
                    <h1>Mes messages</h1>
                    <p>Vos échanges privés avec vos contacts.</p>
                </div>
            </div>

            <div className="mbar">
                <div className="tabs" role="tablist">
                    <button type="button" role="tab" aria-selected={tab === "received"} onClick={() => setTab("received")}>
                        <FiInbox size={18} /> Reçus
                        {unreadCount > 0 && <span className="cnt">{unreadCount}</span>}
                    </button>
                    <button type="button" role="tab" aria-selected={tab === "sent"} onClick={() => setTab("sent")}>
                        <FiSend size={18} /> Envoyés
                    </button>
                </div>
                {tab === "received" && (
                    <label className="sw">
                        <input type="checkbox" checked={unreadOnly} onChange={(event) => setUnreadOnly(event.target.checked)} />
                        Non lus uniquement
                    </label>
                )}
            </div>

            {status === "loading" && (
                <div className="spin">
                    <i />
                </div>
            )}

            {status === "succeeded" && list.length === 0 && (
                <div className="empty">
                    {tab === "received" && unreadOnly
                        ? "Aucun message non lu. Vous êtes à jour."
                        : `Aucun message ${tab === "received" ? "reçu" : "envoyé"} pour le moment.`}
                </div>
            )}

            {status === "succeeded" && list.length > 0 && (
                <ul className="mlist">
                    {list.map((item) => {
                        const name = tab === "received" ? item.sender_pseudo : item.receiver_pseudo
                        const unread = tab === "received" && !item.is_read
                        return (
                            <li key={item.id} className={unread ? "un" : ""}>
                                <Avatar name={name} size={44} />
                                <div style={{ flex: 1 }}>
                                    <div className="mtop">
                                        <b>
                                            {tab === "received" ? "De" : "À"} {name}
                                        </b>
                                        {unread && <span className="bdg b-new">Non lu</span>}
                                        <time>{item.created_at}</time>
                                    </div>
                                    <p>{item.message}</p>
                                </div>
                            </li>
                        )
                    })}
                </ul>
            )}
        </main>
    )
}

export default MessagesPage

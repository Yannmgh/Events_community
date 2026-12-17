import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { fetchAllUsers } from "../../features/contacts/contactsSlice"
import { updateUserStatus } from "../../features/admin/adminSlice"
import { useDocumentTitle } from "../../hooks/useDocumentTitle"
import { useToast } from "../../hooks/useToast"
import Avatar from "../../components/Avatar"

const STATUS_LABELS = { 1: "Membre", 2: "Organisateur", 3: "Admin" }

function AdminUsersPage() {
    useDocumentTitle("Statuts des membres")
    const dispatch = useDispatch()
    const showToast = useToast()
    const currentUser = useSelector((state) => state.auth.user)
    const { allUsers, allUsersStatus } = useSelector((state) => state.contacts)
    const { updateStatus } = useSelector((state) => state.admin)
    const [pendingId, setPendingId] = useState(null)

    useEffect(() => {
        dispatch(fetchAllUsers())
    }, [dispatch])

    const handleChange = async (userId, newStatusId) => {
        setPendingId(userId)
        try {
            await dispatch(updateUserStatus({ user_id: userId, user_status_id: Number(newStatusId) })).unwrap()
            showToast("Statut mis à jour.")
            dispatch(fetchAllUsers())
        } catch (message) {
            showToast(typeof message === "string" ? message : "Impossible de modifier ce statut.", "error")
        } finally {
            setPendingId(null)
        }
    }

    return (
        <main className="wrap page">
            <div className="pagehead">
                <div>
                    <h1>Statuts des membres</h1>
                    <p>
                        Changez le statut d&rsquo;un membre (Membre, Organisateur, Admin). Vous ne pouvez pas modifier votre propre
                        statut.
                    </p>
                </div>
            </div>
            <section className="pan">
                {allUsersStatus === "loading" && (
                    <div className="spin">
                        <i />
                    </div>
                )}
                {allUsersStatus === "succeeded" && allUsers.length === 0 && <div className="empty">Aucun membre.</div>}
                {allUsers.length > 0 && (
                    <ul className="plist">
                        {allUsers.map((memberItem) => (
                            <li key={memberItem.id}>
                                <div className="prow">
                                    <Avatar name={memberItem.pseudo} src={memberItem.avatar} size={42} />
                                    <div className="who2">
                                        <b>{memberItem.pseudo}</b>
                                        <span>{memberItem.email}</span>
                                    </div>
                                    {String(memberItem.id) === String(currentUser?.id) ? (
                                        <span className="bdg b-wait">{STATUS_LABELS[memberItem.user_status_id] ?? "Membre"}</span>
                                    ) : (
                                        <select
                                            className="in"
                                            style={{ maxWidth: 180 }}
                                            value={memberItem.user_status_id}
                                            disabled={pendingId === memberItem.id || updateStatus === "loading"}
                                            onChange={(event) => handleChange(memberItem.id, event.target.value)}
                                        >
                                            {Object.entries(STATUS_LABELS).map(([value, label]) => (
                                                <option key={value} value={value}>
                                                    {label}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </main>
    )
}

export default AdminUsersPage

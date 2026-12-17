import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useNavigate, useParams } from "react-router-dom"
import { FiChevronLeft } from "react-icons/fi"
import { fetchEventDetail, updateEvent } from "../features/events/eventsSlice"
import { getCreatorId } from "../utils/eventFields"
import { fromApiDateTime, toApiDateTime } from "../utils/eventStatus"
import { isAdminUser } from "../utils/user"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import { useToast } from "../hooks/useToast"
import EventForm from "../components/events/EventForm"

function EditEventPage() {
    const { id } = useParams()
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const showToast = useToast()
    const user = useSelector((state) => state.auth.user)
    const { item: event, status } = useSelector((state) => state.events.detail)
    const { saveStatus, saveError } = useSelector((state) => state.events)

    useDocumentTitle("Modifier l'événement")

    useEffect(() => {
        dispatch(fetchEventDetail(id))
    }, [dispatch, id])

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
    if (!isOwner && !isAdminUser(user)) {
        return (
            <main className="wrap page">
                <div className="empty">Vous n&rsquo;êtes pas autorisé à modifier cet événement.</div>
            </main>
        )
    }

    const defaultValues = {
        event_category_id: event.event_category_id ?? "",
        name: event.name ?? "",
        event_type: event.event_type ?? "presentiel",
        price_type: event.price_type ?? "gratuit",
        price: event.price ?? "",
        max_participants: event.max_participants ?? 20,
        start_date: fromApiDateTime(event.start_date),
        end_date: fromApiDateTime(event.end_date),
        image: event.image ?? "",
        introduction: event.introduction ?? "",
    }

    const onSubmit = async (data) => {
        const payload = {
            event_id: event.id,
            event_category_id: Number(data.event_category_id),
            name: data.name,
            event_type: data.event_type,
            price_type: data.price_type,
            price: data.price_type === "payant" ? Number(data.price) : 0,
            max_participants: Number(data.max_participants),
            start_date: toApiDateTime(data.start_date),
            end_date: toApiDateTime(data.end_date),
            image: data.image || "",
            introduction: data.introduction,
        }
        try {
            await dispatch(updateEvent(payload)).unwrap()
            showToast("Événement mis à jour.")
            navigate(`/events/${event.id}`)
        } catch {
            // l'erreur est déjà exposée via saveError
        }
    }

    return (
        <main className="wrap page">
            <Link className="back" to={`/events/${id}`}>
                <FiChevronLeft size={18} /> Retour à l&rsquo;événement
            </Link>
            <div className="pagehead">
                <div>
                    <h1>Modifier l&rsquo;événement</h1>
                    <p>Les champs sans mention « optionnel » sont requis.</p>
                </div>
            </div>

            {saveStatus === "failed" && <div className="alert alert-danger">{saveError}</div>}

            <EventForm
                defaultValues={defaultValues}
                onSubmit={onSubmit}
                submitLabel="Enregistrer les modifications"
                saveStatus={saveStatus}
                currentUserPseudo={user.pseudo}
            />
        </main>
    )
}

export default EditEventPage

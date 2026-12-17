import { useSelector, useDispatch } from "react-redux"
import { Link, useNavigate } from "react-router-dom"
import { FiLock } from "react-icons/fi"
import { createEvent } from "../features/events/eventsSlice"
import { toApiDateTime } from "../utils/eventStatus"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import { useToast } from "../hooks/useToast"
import EventForm from "../components/events/EventForm"

const CREATE_DEFAULTS = {
    event_category_id: "",
    name: "",
    event_type: "presentiel",
    price_type: "gratuit",
    price: "",
    max_participants: 20,
    start_date: "",
    end_date: "",
    image: "",
    introduction: "",
}

function CreateEventPage() {
    useDocumentTitle("Créer un événement")
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const showToast = useToast()
    const user = useSelector((state) => state.auth.user)
    const { saveStatus, saveError } = useSelector((state) => state.events)

    // L'API exige un user_status_id "Organisateur" (2) en plus du statut premium
    // pour créer un événement (vérifié en direct : "Seuls les organisateurs
    // peuvent créer un événement" / "Compte premium requis") — un compte Membre
    // premium ne peut pas créer d'événement tant qu'un admin n'a pas changé son
    // statut via la page d'administration des statuts.
    if (user?.user_status_id !== 2) {
        return (
            <main className="wrap page">
                <section className="locked">
                    <span className="lk">
                        <FiLock size={32} />
                    </span>
                    <h2>La création d&rsquo;événements est réservée aux comptes Organisateur</h2>
                    <p>
                        Votre compte est premium, mais seuls les membres inscrits avec le statut « Organisateur » peuvent créer un
                        événement. Un administrateur peut changer votre statut.
                    </p>
                    <Link className="btn btn-s" to="/contact">
                        Contacter un administrateur
                    </Link>
                </section>
            </main>
        )
    }

    const onSubmit = async (data) => {
        const payload = {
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
            const response = await dispatch(createEvent(payload)).unwrap()
            showToast("Événement publié.")
            navigate(response?.event_id ? `/events/${response.event_id}` : "/events")
        } catch {
            // l'erreur est déjà exposée via saveError
        }
    }

    return (
        <main className="wrap page">
            <Link className="back" to="/events">
                Tous les événements
            </Link>
            <div className="pagehead">
                <div>
                    <h1>Créer un événement</h1>
                    <p>Les champs sans mention « optionnel » sont requis.</p>
                </div>
            </div>

            {saveStatus === "failed" && <div className="alert alert-danger">{saveError}</div>}

            <EventForm
                defaultValues={CREATE_DEFAULTS}
                onSubmit={onSubmit}
                submitLabel="Publier l'événement"
                saveStatus={saveStatus}
                currentUserPseudo={user.pseudo}
            />
        </main>
    )
}

export default CreateEventPage

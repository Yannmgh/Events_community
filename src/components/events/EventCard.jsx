import { Link } from "react-router-dom"
import { FiCalendar, FiCheck, FiMapPin, FiMonitor } from "react-icons/fi"
import Avatar from "../Avatar"
import { getCreatorPseudo, getParticipantsCount } from "../../utils/eventFields"
import { formatEventDay, formatEventMonth, getEventStatus, isEventFull } from "../../utils/eventStatus"

function FormatBadge({ event }) {
    const isRemote = event.event_type === "distanciel"
    return (
        <span className="bdg b-fmt">
            {isRemote ? <FiMonitor size={14} /> : <FiMapPin size={14} />}
            {isRemote ? "Distanciel" : "Présentiel"}
        </span>
    )
}

function StatusBadge({ event, className = "" }) {
    const status = getEventStatus(event)
    if (status === "ongoing") {
        return (
            <span className={`bdg b-live ${className}`}>
                <i /> En cours
            </span>
        )
    }
    if (status === "past") {
        return <span className={`bdg b-past ${className}`}>Terminé</span>
    }
    if (isEventFull(event)) {
        return <span className={`bdg b-full ${className}`}>Complet</span>
    }
    return null
}

function CapacityBar({ event }) {
    const max = Number(event.max_participants) || 0
    const count = getParticipantsCount(event)
    const percent = max ? Math.min(100, Math.round((count / max) * 100)) : 0
    const full = max ? count >= max : false
    const left = Math.max(0, max - count)
    const status = getEventStatus(event)

    return (
        <div className={`cap ${full ? "full" : percent >= 80 ? "hot" : ""}`}>
            <div className="tr">
                <i style={{ width: `${percent}%` }} />
            </div>
            <div>
                <span>
                    {count} / {max || "?"} inscrits
                </span>
                {status === "past" ? (
                    <span>Terminé</span>
                ) : full ? (
                    <b>Complet</b>
                ) : (
                    <span>
                        {left} place{left > 1 ? "s" : ""} restante{left > 1 ? "s" : ""}
                    </span>
                )}
            </div>
        </div>
    )
}

function EventCover({ event }) {
    if (event.image) {
        return <img src={event.image} alt="" />
    }
    return (
        <div className="cov-ph">
            <FiCalendar size={32} />
        </div>
    )
}

function EventCard({ event, mine = false }) {
    const status = getEventStatus(event)
    const price = Number(event.price) || 0

    return (
        <Link className={`evc${status === "past" ? " past" : ""}`} to={`/events/${event.id}`}>
            <div className="cov">
                <EventCover event={event} />
                <span className="dt">
                    <b>{formatEventDay(event.start_date)}</b>
                    <span>{formatEventMonth(event.start_date)}</span>
                </span>
                <span className={`prc${event.price_type === "gratuit" ? " free" : ""}`}>
                    {event.price_type === "gratuit" ? "Gratuit" : `${price.toLocaleString("fr-FR")} €`}
                </span>
                <StatusBadge event={event} className="stt" />
            </div>
            <div className="evb">
                <div className="evm">
                    <FormatBadge event={event} />
                    <span>{formatEventDay(event.start_date)} {formatEventMonth(event.start_date)}</span>
                </div>
                <h3>{event.name}</h3>
                <div className="org">
                    <Avatar name={getCreatorPseudo(event)} size={26} />
                    <span>{mine ? "Organisé par vous" : getCreatorPseudo(event)}</span>
                    {event.is_registered && (
                        <span className="bdg b-in">
                            <FiCheck size={13} /> Inscrit
                        </span>
                    )}
                </div>
                <CapacityBar event={event} />
            </div>
        </Link>
    )
}

export default EventCard

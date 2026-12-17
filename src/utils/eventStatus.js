import { getParticipantsCount } from "./eventFields"

export function getEventStatus(event) {
    const now = new Date()
    const start = new Date(event.start_date)
    const end = new Date(event.end_date)
    if (now < start) return "upcoming"
    if (now <= end) return "ongoing"
    return "past"
}

export function isEventFull(event) {
    return getParticipantsCount(event) >= Number(event.max_participants ?? 0)
}

const DATE_FMT = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short" })
const TIME_FMT = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" })
const MONTH_FMT = new Intl.DateTimeFormat("fr-FR", { month: "short" })

function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatEventDate(value) {
    const date = new Date(value)
    return capitalize(DATE_FMT.format(date))
}

export function formatEventDateTime(value) {
    const date = new Date(value)
    return `${capitalize(DATE_FMT.format(date))}, ${TIME_FMT.format(date)}`
}

export function formatEventDay(value) {
    return new Date(value).getDate()
}

export function formatEventMonth(value) {
    return MONTH_FMT.format(new Date(value))
}

// Les <input type="datetime-local"> rendent "YYYY-MM-DDTHH:mm" ; l'API attend
// "YYYY-MM-DD HH:mm:ss" (cf. exemples de tp-communityhub_api_endpoint.md).
export function toApiDateTime(value) {
    if (!value) return value
    return `${value.replace("T", " ")}:00`
}

// Inverse de toApiDateTime : pré-remplit un <input type="datetime-local"> à
// partir d'une date "YYYY-MM-DD HH:mm:ss" renvoyée par l'API.
export function fromApiDateTime(value) {
    if (!value) return ""
    return value.replace(" ", "T").slice(0, 16)
}

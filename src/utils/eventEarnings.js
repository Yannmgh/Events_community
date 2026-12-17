import { getParticipantsCount } from "./eventFields"

// Le TP documente une commission plateforme de 10 % sur les inscriptions payantes
// (le reste revient à l'organisateur). Le champ de comptage des inscrits est
// confirmé en direct : event.participants_count (voir eventFields.js).
const ORGANIZER_SHARE = 0.9

export function computeOrganizerEarnings(organizedEvents = []) {
    return organizedEvents.reduce((total, event) => {
        if (event.price_type !== "payant") return total
        const price = Number(event.price) || 0
        return total + price * getParticipantsCount(event) * ORGANIZER_SHARE
    }, 0)
}

export function formatMoney(amount) {
    return Number(amount).toLocaleString("fr-FR", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 2,
    })
}

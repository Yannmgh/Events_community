// Vérifié en direct (compte admin + événements de test réels) : un événement
// de /events/index.php ou /events/show.php a la forme
// {id, project_id, user_id, event_category_id, name, event_type, price_type,
//  price, max_participants, start_date, end_date, image, introduction,
//  created_at, updated_at, category_name, organizer_pseudo, participants_count,
//  organizer_likes_count}. Un message (sous events/show.php -> messages[]) n'a
// PAS d'identifiant d'auteur : juste {id, message, created_at, pseudo} — on ne
// peut donc comparer un message à son auteur que par pseudo, jamais par id.
// On garde quelques alias tolérants par prudence, mais les clés confirmées sont
// en tête de chaque chaîne de secours (??).

export function getParticipantsCount(event) {
    return event?.participants_count ?? event?.registrations_count ?? event?.registered_count ?? 0
}

export function getEventMessages(event) {
    return event?.messages ?? event?.event_messages ?? []
}

export function getMessageId(message) {
    return message?.id ?? message?.message_id
}

export function getMessageAuthor(message) {
    return message?.pseudo ?? message?.user_pseudo ?? message?.author_pseudo ?? "Membre"
}

export function getMessageText(message) {
    return message?.message ?? message?.content ?? ""
}

export function getMessageDate(message) {
    return message?.created_at ?? message?.date
}

export function getCreatorId(event) {
    return event?.user_id ?? event?.creator_id ?? event?.organizer_id
}

export function getCreatorPseudo(event) {
    return event?.organizer_pseudo ?? event?.creator_pseudo ?? event?.pseudo ?? "Organisateur"
}

export function getCategoryName(event) {
    return event?.category_name ?? event?.category?.name ?? null
}

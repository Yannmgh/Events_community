// La doc API ne précise pas le nom exact du champ premium sur l'utilisateur ;
// on reste tolérant tant que ce n'est pas vérifié en direct.
export function isPremiumUser(user) {
    return Boolean(user?.is_premium ?? user?.premium ?? user?.isPremium)
}

// Valeur à confirmer en direct (compte admin déjà fourni par le prof) :
// on suppose 3 (1 = Membre, 2 = Organisateur), à ajuster si besoin.
export const ADMIN_STATUS_ID = 3

export function isAdminUser(user) {
    return user?.user_status_id === ADMIN_STATUS_ID
}

export function userDisplayName(user) {
    if (!user) return ""
    return user.pseudo ?? user.username ?? `${user.firstname ?? ""} ${user.lastname ?? ""}`.trim()
}

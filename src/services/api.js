const BASE_URL = import.meta.env.VITE_API_URL
const PROJECT_KEY = import.meta.env.VITE_PROJECT_KEY
const TOKEN_KEY = "ch_token"

export async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem(TOKEN_KEY)

    const headers = {
        "Content-Type": "application/json",
        "X-Project-Key": PROJECT_KEY,
        ...(token ? { "X-Auth-Token": token } : {}),
        ...options.headers,
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
        const error = new Error(data?.message || "Une erreur est survenue. Veuillez réessayer.")
        error.status = response.status
        throw error
    }

    return data
}

export function setToken(token) {
    if (token) {
        localStorage.setItem(TOKEN_KEY, token)
    } else {
        localStorage.removeItem(TOKEN_KEY)
    }
}

export function getToken() {
    return localStorage.getItem(TOKEN_KEY)
}

// Vérifié en direct : les listes sont renvoyées sous une clé nommée par
// ressource (ex. {"success":true,"categories":[...]}), pas "data"/"items" ;
// on scanne la première valeur de type tableau en secours si le nom diffère.
export function extractList(data) {
    if (Array.isArray(data)) return data
    if (Array.isArray(data?.data)) return data.data
    if (Array.isArray(data?.items)) return data.items
    if (data && typeof data === "object") {
        const arrayValue = Object.values(data).find((value) => Array.isArray(value))
        if (arrayValue) return arrayValue
    }
    return []
}

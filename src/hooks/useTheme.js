import { useEffect, useState } from "react"

const STORAGE_KEY = "ch-theme"

function getInitialTheme() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) return stored
    } catch {
        // localStorage indisponible (navigation privée...)
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

export function useTheme() {
    const [theme, setTheme] = useState(getInitialTheme)

    useEffect(() => {
        document.documentElement.dataset.theme = theme
        try {
            localStorage.setItem(STORAGE_KEY, theme)
        } catch {
            // localStorage indisponible
        }
    }, [theme])

    const toggleTheme = () => setTheme((current) => (current === "dark" ? "light" : "dark"))

    return { theme, toggleTheme }
}

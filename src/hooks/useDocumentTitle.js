import { useEffect } from "react"

export function useDocumentTitle(title) {
    useEffect(() => {
        const previous = document.title
        document.title = title ? `${title} — CommunityHub` : "CommunityHub — Carnet communautaire"
        return () => {
            document.title = previous
        }
    }, [title])
}

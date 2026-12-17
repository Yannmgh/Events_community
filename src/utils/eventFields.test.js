import { describe, expect, it } from "vitest"
import {
    getCategoryName,
    getCreatorId,
    getCreatorPseudo,
    getEventMessages,
    getMessageAuthor,
    getMessageDate,
    getMessageId,
    getMessageText,
    getParticipantsCount,
} from "./eventFields"

describe("getCreatorId", () => {
    it("prefers user_id, the confirmed real API field", () => {
        expect(getCreatorId({ user_id: 60, creator_id: 1, organizer_id: 2 })).toBe(60)
    })

    it("falls back to creator_id then organizer_id", () => {
        expect(getCreatorId({ creator_id: 1 })).toBe(1)
        expect(getCreatorId({ organizer_id: 2 })).toBe(2)
        expect(getCreatorId({})).toBeUndefined()
    })
})

describe("getCreatorPseudo", () => {
    it("prefers organizer_pseudo, the confirmed real API field", () => {
        expect(getCreatorPseudo({ organizer_pseudo: "evtest02", pseudo: "other" })).toBe("evtest02")
    })

    it("falls back to a default label when nothing is available", () => {
        expect(getCreatorPseudo({})).toBe("Organisateur")
    })
})

describe("getParticipantsCount", () => {
    it("reads participants_count, the confirmed real API field", () => {
        expect(getParticipantsCount({ participants_count: 3 })).toBe(3)
    })

    it("defaults to 0 when nothing is available", () => {
        expect(getParticipantsCount({})).toBe(0)
    })
})

describe("getEventMessages", () => {
    it("returns the messages array, or an empty array otherwise", () => {
        const messages = [{ id: 1 }]
        expect(getEventMessages({ messages })).toBe(messages)
        expect(getEventMessages({})).toEqual([])
    })
})

describe("message field helpers (real shape has no author id, only pseudo)", () => {
    const message = { id: 7, message: "Salut", created_at: "2026-01-01 10:00:00", pseudo: "evtest02" }

    it("reads id, text and date", () => {
        expect(getMessageId(message)).toBe(7)
        expect(getMessageText(message)).toBe("Salut")
        expect(getMessageDate(message)).toBe("2026-01-01 10:00:00")
    })

    it("reads the author only by pseudo, with a default fallback", () => {
        expect(getMessageAuthor(message)).toBe("evtest02")
        expect(getMessageAuthor({})).toBe("Membre")
    })
})

describe("getCategoryName", () => {
    it("reads category_name, or a nested category.name, or null", () => {
        expect(getCategoryName({ category_name: "Sport" })).toBe("Sport")
        expect(getCategoryName({ category: { name: "Culture" } })).toBe("Culture")
        expect(getCategoryName({})).toBeNull()
    })
})

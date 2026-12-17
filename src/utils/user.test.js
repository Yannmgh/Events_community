import { describe, expect, it } from "vitest"
import { ADMIN_STATUS_ID, isAdminUser, isPremiumUser, userDisplayName } from "./user"

describe("isPremiumUser", () => {
    it("is true when any known premium field is truthy", () => {
        expect(isPremiumUser({ is_premium: true })).toBe(true)
        expect(isPremiumUser({ premium: 1 })).toBe(true)
        expect(isPremiumUser({ isPremium: "1" })).toBe(true)
    })

    it("is false when no premium field is set, or there's no user", () => {
        expect(isPremiumUser({})).toBe(false)
        expect(isPremiumUser(null)).toBe(false)
        expect(isPremiumUser(undefined)).toBe(false)
    })
})

describe("isAdminUser", () => {
    it("is true only for the confirmed admin status id", () => {
        expect(isAdminUser({ user_status_id: ADMIN_STATUS_ID })).toBe(true)
        expect(ADMIN_STATUS_ID).toBe(3)
    })

    it("is false for non-admin statuses or a missing user", () => {
        expect(isAdminUser({ user_status_id: 1 })).toBe(false)
        expect(isAdminUser({ user_status_id: 2 })).toBe(false)
        expect(isAdminUser(null)).toBe(false)
    })
})

describe("userDisplayName", () => {
    it("prefers pseudo, then username, then first/last name", () => {
        expect(userDisplayName({ pseudo: "evtest02", username: "ev", firstname: "A", lastname: "B" })).toBe(
            "evtest02"
        )
        expect(userDisplayName({ username: "ev", firstname: "A", lastname: "B" })).toBe("ev")
        expect(userDisplayName({ firstname: "Marie", lastname: "Caron" })).toBe("Marie Caron")
    })

    it("returns an empty string when there's no user", () => {
        expect(userDisplayName(null)).toBe("")
        expect(userDisplayName(undefined)).toBe("")
    })
})

import { describe, expect, it } from "vitest"
import { formatEventDay, formatEventMonth, fromApiDateTime, getEventStatus, isEventFull, toApiDateTime } from "./eventStatus"

describe("toApiDateTime", () => {
    it("converts a datetime-local value into the API format", () => {
        expect(toApiDateTime("2026-05-01T18:30")).toBe("2026-05-01 18:30:00")
    })

    it("returns falsy values unchanged", () => {
        expect(toApiDateTime("")).toBe("")
        expect(toApiDateTime(undefined)).toBe(undefined)
    })
})

describe("fromApiDateTime", () => {
    it("converts an API date into a datetime-local value", () => {
        expect(fromApiDateTime("2026-05-01 18:30:00")).toBe("2026-05-01T18:30")
    })

    it("returns an empty string for falsy values", () => {
        expect(fromApiDateTime("")).toBe("")
        expect(fromApiDateTime(null)).toBe("")
    })
})

describe("toApiDateTime / fromApiDateTime round-trip", () => {
    it("recovers the original datetime-local value", () => {
        const original = "2026-12-24T09:15"
        expect(fromApiDateTime(toApiDateTime(original))).toBe(original)
    })
})

describe("getEventStatus", () => {
    it("reports upcoming, ongoing and past correctly", () => {
        expect(getEventStatus({ start_date: "2999-01-01 00:00:00", end_date: "2999-01-02 00:00:00" })).toBe(
            "upcoming"
        )
        expect(getEventStatus({ start_date: "2000-01-01 00:00:00", end_date: "2999-01-02 00:00:00" })).toBe(
            "ongoing"
        )
        expect(getEventStatus({ start_date: "2000-01-01 00:00:00", end_date: "2000-01-02 00:00:00" })).toBe("past")
    })
})

describe("isEventFull", () => {
    it("is true once participants_count reaches max_participants", () => {
        expect(isEventFull({ participants_count: 5, max_participants: 5 })).toBe(true)
        expect(isEventFull({ participants_count: 4, max_participants: 5 })).toBe(false)
    })
})

describe("formatEventDay / formatEventMonth", () => {
    it("extracts the day and a localized month abbreviation", () => {
        expect(formatEventDay("2026-03-07 10:00:00")).toBe(7)
        expect(typeof formatEventMonth("2026-03-07 10:00:00")).toBe("string")
        expect(formatEventMonth("2026-03-07 10:00:00").length).toBeGreaterThan(0)
    })
})

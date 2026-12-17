import { describe, expect, it } from "vitest"
import { eventSchema } from "./eventValidation"

function validPayload(overrides = {}) {
    return {
        event_category_id: 1,
        name: "Atelier photo",
        event_type: "presentiel",
        price_type: "gratuit",
        max_participants: 10,
        start_date: "2026-05-01T18:00",
        end_date: "2026-05-02T18:00",
        introduction: "Une présentation",
        ...overrides,
    }
}

describe("eventSchema", () => {
    it("accepts a fully valid free event", async () => {
        await expect(eventSchema.validate(validPayload())).resolves.toBeTruthy()
    })

    it("rejects a missing name", async () => {
        await expect(eventSchema.validate(validPayload({ name: "" }))).rejects.toThrow("Le nom est obligatoire")
    })

    it("does not require a price when the event is free", async () => {
        await expect(
            eventSchema.validate(validPayload({ price_type: "gratuit", price: undefined }))
        ).resolves.toBeTruthy()
    })

    it("requires a price greater than 0 when the event is paid", async () => {
        await expect(eventSchema.validate(validPayload({ price_type: "payant" }))).rejects.toThrow(
            "Indiquez un prix"
        )
        await expect(
            eventSchema.validate(validPayload({ price_type: "payant", price: 0 }))
        ).rejects.toThrow("Le prix doit être supérieur à 0")
        await expect(
            eventSchema.validate(validPayload({ price_type: "payant", price: 25 }))
        ).resolves.toBeTruthy()
    })

    it("rejects an end_date on the same calendar day as start_date", async () => {
        await expect(
            eventSchema.validate(
                validPayload({ start_date: "2026-05-01T09:00", end_date: "2026-05-01T18:00" })
            )
        ).rejects.toThrow("La date de fin ne peut pas être le même jour que la date de début")
    })

    it("accepts an end_date on a different calendar day than start_date", async () => {
        await expect(
            eventSchema.validate(
                validPayload({ start_date: "2026-05-01T09:00", end_date: "2026-05-02T09:00" })
            )
        ).resolves.toBeTruthy()
    })

    it("requires max_participants to be a positive integer", async () => {
        await expect(eventSchema.validate(validPayload({ max_participants: 0 }))).rejects.toThrow(
            "Au moins 1 participant"
        )
        await expect(eventSchema.validate(validPayload({ max_participants: 2.5 }))).rejects.toThrow(
            "Nombre entier requis"
        )
    })

    it("rejects an event_type outside the allowed enum", async () => {
        await expect(eventSchema.validate(validPayload({ event_type: "en ligne" }))).rejects.toThrow()
    })

    it("rejects a price_type outside the allowed enum", async () => {
        await expect(eventSchema.validate(validPayload({ price_type: "offert" }))).rejects.toThrow()
    })
})

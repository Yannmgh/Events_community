import { describe, expect, it } from "vitest"
import { extractList } from "./api"

describe("extractList", () => {
    it("returns a bare array unchanged", () => {
        const list = [{ id: 1 }]
        expect(extractList(list)).toBe(list)
    })

    it("reads a generic data key", () => {
        const list = [{ id: 1 }]
        expect(extractList({ success: true, data: list })).toBe(list)
    })

    it("reads a generic items key", () => {
        const list = [{ id: 1 }]
        expect(extractList({ success: true, items: list })).toBe(list)
    })

    it("falls back to the first array-valued property for a resource-named key", () => {
        const categories = [{ id: 1, name: "Sport" }]
        expect(extractList({ success: true, categories })).toBe(categories)

        const events = [{ id: 1, name: "Atelier" }]
        expect(extractList({ success: true, events })).toBe(events)
    })

    it("returns an empty array when nothing array-like is found", () => {
        expect(extractList({ success: true, message: "ok" })).toEqual([])
        expect(extractList(null)).toEqual([])
        expect(extractList(undefined)).toEqual([])
        expect(extractList("not an object")).toEqual([])
    })
})

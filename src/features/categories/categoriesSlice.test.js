import { describe, expect, it } from "vitest"
import reducer, { clearCreateStatus } from "./categoriesSlice"

const initialState = { items: [], status: "idle", error: null, createStatus: "idle", createError: null }

describe("categoriesSlice reducer", () => {
    it("returns the initial state", () => {
        expect(reducer(undefined, { type: "@@INIT" })).toEqual(initialState)
    })

    it("fetchCategories: pending/fulfilled/rejected", () => {
        expect(reducer(initialState, { type: "categories/fetch/pending" }).status).toBe("loading")

        const fulfilled = reducer(initialState, {
            type: "categories/fetch/fulfilled",
            payload: [{ id: 23, name: "Ateliers" }],
        })
        expect(fulfilled.status).toBe("succeeded")
        expect(fulfilled.items).toEqual([{ id: 23, name: "Ateliers" }])

        const rejected = reducer(initialState, { type: "categories/fetch/rejected", payload: "Erreur" })
        expect(rejected.status).toBe("failed")
        expect(rejected.error).toBe("Erreur")
    })

    it("createCategory: pending/fulfilled/rejected update createStatus", () => {
        expect(reducer(initialState, { type: "categories/create/pending" }).createStatus).toBe("loading")
        expect(reducer(initialState, { type: "categories/create/fulfilled" }).createStatus).toBe("succeeded")

        const rejected = reducer(initialState, {
            type: "categories/create/rejected",
            payload: "Réservé aux administrateurs",
        })
        expect(rejected.createStatus).toBe("failed")
        expect(rejected.createError).toBe("Réservé aux administrateurs")
    })

    it("clearCreateStatus resets createStatus/createError", () => {
        const state = reducer({ ...initialState, createStatus: "failed", createError: "x" }, clearCreateStatus())
        expect(state.createStatus).toBe("idle")
        expect(state.createError).toBeNull()
    })
})

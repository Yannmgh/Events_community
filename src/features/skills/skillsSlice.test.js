import { describe, expect, it } from "vitest"
import reducer, { clearCreateStatus } from "./skillsSlice"

const initialState = { mine: [], mineStatus: "idle", mineError: null, createStatus: "idle", createError: null }

describe("skillsSlice reducer", () => {
    it("returns the initial state", () => {
        expect(reducer(undefined, { type: "@@INIT" })).toEqual(initialState)
    })

    it("fetchMySkills: pending/fulfilled/rejected", () => {
        expect(reducer(initialState, { type: "skills/fetchMine/pending" }).mineStatus).toBe("loading")
        const fulfilled = reducer(initialState, {
            type: "skills/fetchMine/fulfilled",
            payload: [{ id: 1, title: "Design UX", price: 320 }],
        })
        expect(fulfilled.mineStatus).toBe("succeeded")
        expect(fulfilled.mine).toHaveLength(1)

        const rejected = reducer(initialState, { type: "skills/fetchMine/rejected", payload: "Erreur" })
        expect(rejected.mineStatus).toBe("failed")
        expect(rejected.mineError).toBe("Erreur")
    })

    it("createSkill: pending/fulfilled/rejected update createStatus", () => {
        expect(reducer(initialState, { type: "skills/create/pending" }).createStatus).toBe("loading")
        expect(reducer(initialState, { type: "skills/create/fulfilled" }).createStatus).toBe("succeeded")
        const rejected = reducer(initialState, { type: "skills/create/rejected", payload: "Erreur" })
        expect(rejected.createStatus).toBe("failed")
        expect(rejected.createError).toBe("Erreur")
    })

    it("clearCreateStatus resets createStatus/createError", () => {
        const state = reducer({ ...initialState, createStatus: "failed", createError: "x" }, clearCreateStatus())
        expect(state.createStatus).toBe("idle")
        expect(state.createError).toBeNull()
    })
})

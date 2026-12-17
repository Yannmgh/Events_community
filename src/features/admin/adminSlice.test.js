import { describe, expect, it } from "vitest"
import reducer, { clearUpdateStatus } from "./adminSlice"

const initialState = { updateStatus: "idle", updateError: null }

describe("adminSlice reducer", () => {
    it("returns the initial state", () => {
        expect(reducer(undefined, { type: "@@INIT" })).toEqual(initialState)
    })

    it("updateUserStatus: pending/fulfilled/rejected", () => {
        expect(reducer(initialState, { type: "admin/updateUserStatus/pending" })).toEqual({
            updateStatus: "loading",
            updateError: null,
        })
        expect(reducer(initialState, { type: "admin/updateUserStatus/fulfilled" }).updateStatus).toBe("succeeded")

        const rejected = reducer(initialState, {
            type: "admin/updateUserStatus/rejected",
            payload: "Vous ne pouvez pas modifier votre propre statut",
        })
        expect(rejected.updateStatus).toBe("failed")
        expect(rejected.updateError).toBe("Vous ne pouvez pas modifier votre propre statut")
    })

    it("clearUpdateStatus resets updateStatus/updateError", () => {
        const state = reducer({ updateStatus: "failed", updateError: "x" }, clearUpdateStatus())
        expect(state).toEqual(initialState)
    })
})

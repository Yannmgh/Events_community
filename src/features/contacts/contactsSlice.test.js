import { describe, expect, it } from "vitest"
import reducer, { clearActionStatus } from "./contactsSlice"

const initialState = {
    items: [],
    status: "idle",
    error: null,
    allUsers: [],
    allUsersStatus: "idle",
    allUsersError: null,
    actionStatus: "idle",
    actionError: null,
}

describe("contactsSlice reducer", () => {
    it("returns the initial state", () => {
        expect(reducer(undefined, { type: "@@INIT" })).toEqual(initialState)
    })

    it("fetchContacts: pending/fulfilled/rejected", () => {
        expect(reducer(initialState, { type: "contacts/fetch/pending" }).status).toBe("loading")
        const fulfilled = reducer(initialState, {
            type: "contacts/fetch/fulfilled",
            payload: [{ requester_id: 60, receiver_id: 61, status: "accepted" }],
        })
        expect(fulfilled.status).toBe("succeeded")
        expect(fulfilled.items).toHaveLength(1)

        const rejected = reducer(initialState, { type: "contacts/fetch/rejected", payload: "Erreur" })
        expect(rejected.status).toBe("failed")
        expect(rejected.error).toBe("Erreur")
    })

    it("fetchAllUsers: pending/fulfilled/rejected target allUsers*, independent of fetchContacts", () => {
        const withContacts = reducer(initialState, {
            type: "contacts/fetch/fulfilled",
            payload: [{ requester_id: 60 }],
        })
        const state = reducer(withContacts, {
            type: "contacts/fetchAllUsers/fulfilled",
            payload: [{ id: 59 }, { id: 60 }],
        })
        expect(state.allUsersStatus).toBe("succeeded")
        expect(state.allUsers).toHaveLength(2)
        expect(state.items).toHaveLength(1)

        const rejected = reducer(initialState, { type: "contacts/fetchAllUsers/rejected", payload: "Erreur" })
        expect(rejected.allUsersStatus).toBe("failed")
        expect(rejected.allUsersError).toBe("Erreur")
    })

    it("sendContactRequest and acceptContactRequest both report through actionStatus", () => {
        expect(reducer(initialState, { type: "contacts/send/pending" }).actionStatus).toBe("loading")
        expect(reducer(initialState, { type: "contacts/send/fulfilled" }).actionStatus).toBe("succeeded")
        expect(reducer(initialState, { type: "contacts/accept/fulfilled" }).actionStatus).toBe("succeeded")

        const rejected = reducer(initialState, { type: "contacts/accept/rejected", payload: "Déjà en contact" })
        expect(rejected.actionStatus).toBe("failed")
        expect(rejected.actionError).toBe("Déjà en contact")
    })

    it("clearActionStatus resets actionStatus/actionError", () => {
        const state = reducer({ ...initialState, actionStatus: "failed", actionError: "x" }, clearActionStatus())
        expect(state.actionStatus).toBe("idle")
        expect(state.actionError).toBeNull()
    })
})

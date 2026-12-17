import { describe, expect, it } from "vitest"
import reducer, { clearMessageStatus, clearRegisterStatus, clearSaveStatus } from "./eventsSlice"

const initialState = {
    lists: {},
    detail: { item: null, status: "idle", error: null },
    saveStatus: "idle",
    saveError: null,
    registerStatus: "idle",
    registerError: null,
    messageStatus: "idle",
    messageError: null,
    likeStatus: "idle",
    likeError: null,
}

describe("eventsSlice reducer", () => {
    it("returns the initial state", () => {
        expect(reducer(undefined, { type: "@@INIT" })).toEqual(initialState)
    })

    describe("fetchEvents target-keyed lists", () => {
        it("stores each target under its own key without clobbering the others", () => {
            let state = reducer(initialState, {
                type: "events/fetch/fulfilled",
                payload: { target: "list", items: [{ id: 1 }] },
            })
            state = reducer(state, {
                type: "events/fetch/fulfilled",
                payload: { target: "myRegistrations", items: [{ id: 2 }] },
            })

            expect(state.lists.list).toEqual({ items: [{ id: 1 }], status: "succeeded", error: null })
            expect(state.lists.myRegistrations).toEqual({ items: [{ id: 2 }], status: "succeeded", error: null })
        })

        it("marks only the pending target as loading, keeping its previous items", () => {
            const withList = reducer(initialState, {
                type: "events/fetch/fulfilled",
                payload: { target: "organizedUpcoming", items: [{ id: 5 }] },
            })
            const state = reducer(withList, {
                type: "events/fetch/pending",
                meta: { arg: { target: "organizedUpcoming" } },
            })

            expect(state.lists.organizedUpcoming).toEqual({ items: [{ id: 5 }], status: "loading", error: null })
        })

        it("defaults to the 'list' target when none is given", () => {
            const state = reducer(initialState, { type: "events/fetch/pending", meta: { arg: undefined } })
            expect(state.lists.list.status).toBe("loading")
        })

        it("captures a per-target error on rejection, without wiping unrelated targets", () => {
            const withList = reducer(initialState, {
                type: "events/fetch/fulfilled",
                payload: { target: "list", items: [{ id: 1 }] },
            })
            const state = reducer(withList, {
                type: "events/fetch/rejected",
                payload: { target: "myRegistrations", message: "Erreur réseau" },
            })

            expect(state.lists.myRegistrations).toEqual({ items: [], status: "failed", error: "Erreur réseau" })
            expect(state.lists.list.items).toEqual([{ id: 1 }])
        })
    })

    describe("fetchEventDetail", () => {
        it("fulfilled flattens {event, messages} into a single detail item (regression check)", () => {
            const state = reducer(initialState, {
                type: "events/fetchDetail/fulfilled",
                payload: { id: 19, name: "Randonnee peche en foret", messages: [{ id: 1, message: "Salut" }] },
            })

            expect(state.detail.status).toBe("succeeded")
            expect(state.detail.item).toEqual({
                id: 19,
                name: "Randonnee peche en foret",
                messages: [{ id: 1, message: "Salut" }],
            })
        })

        it("defaults messages to an empty array when none are returned", () => {
            const state = reducer(initialState, {
                type: "events/fetchDetail/fulfilled",
                payload: { id: 20, name: "Cours react", messages: [] },
            })
            expect(state.detail.item.messages).toEqual([])
        })

        it("rejected stores the error and pending sets loading", () => {
            const pending = reducer(initialState, { type: "events/fetchDetail/pending" })
            expect(pending.detail.status).toBe("loading")

            const rejected = reducer(initialState, { type: "events/fetchDetail/rejected", payload: "Not found" })
            expect(rejected.detail.status).toBe("failed")
            expect(rejected.detail.error).toBe("Not found")
        })
    })

    describe("createEvent / updateEvent share saveStatus", () => {
        it("createEvent fulfilled/rejected update saveStatus", () => {
            const fulfilled = reducer(initialState, { type: "events/create/fulfilled" })
            expect(fulfilled.saveStatus).toBe("succeeded")

            const rejected = reducer(initialState, { type: "events/create/rejected", payload: "Compte premium requis" })
            expect(rejected.saveStatus).toBe("failed")
            expect(rejected.saveError).toBe("Compte premium requis")
        })

        it("updateEvent fulfilled/rejected update saveStatus", () => {
            const fulfilled = reducer(initialState, { type: "events/update/fulfilled" })
            expect(fulfilled.saveStatus).toBe("succeeded")

            const rejected = reducer(initialState, {
                type: "events/update/rejected",
                payload: "Impossible de modifier un événement déjà commencé ou passé",
            })
            expect(rejected.saveStatus).toBe("failed")
        })

        it("clearSaveStatus resets saveStatus/saveError", () => {
            const state = reducer({ ...initialState, saveStatus: "failed", saveError: "x" }, clearSaveStatus())
            expect(state.saveStatus).toBe("idle")
            expect(state.saveError).toBeNull()
        })
    })

    describe("registerForEvent", () => {
        it("tracks pending/fulfilled/rejected under registerStatus", () => {
            expect(reducer(initialState, { type: "events/register/pending" }).registerStatus).toBe("loading")
            expect(reducer(initialState, { type: "events/register/fulfilled" }).registerStatus).toBe("succeeded")
            const rejected = reducer(initialState, { type: "events/register/rejected", payload: "Cet événement est complet" })
            expect(rejected.registerStatus).toBe("failed")
            expect(rejected.registerError).toBe("Cet événement est complet")
        })

        it("clearRegisterStatus resets registerStatus/registerError", () => {
            const state = reducer(
                { ...initialState, registerStatus: "failed", registerError: "x" },
                clearRegisterStatus()
            )
            expect(state.registerStatus).toBe("idle")
            expect(state.registerError).toBeNull()
        })
    })

    describe("postEventMessage", () => {
        it("tracks pending/fulfilled/rejected under messageStatus", () => {
            expect(reducer(initialState, { type: "events/postMessage/pending" }).messageStatus).toBe("loading")
            expect(reducer(initialState, { type: "events/postMessage/fulfilled" }).messageStatus).toBe("succeeded")
            const rejected = reducer(initialState, { type: "events/postMessage/rejected", payload: "Non autorisé" })
            expect(rejected.messageStatus).toBe("failed")
            expect(rejected.messageError).toBe("Non autorisé")
        })

        it("clearMessageStatus resets messageStatus/messageError", () => {
            const state = reducer(
                { ...initialState, messageStatus: "failed", messageError: "x" },
                clearMessageStatus()
            )
            expect(state.messageStatus).toBe("idle")
            expect(state.messageError).toBeNull()
        })
    })

    describe("likeOrganizer", () => {
        it("tracks pending/fulfilled/rejected under likeStatus", () => {
            expect(reducer(initialState, { type: "events/likeOrganizer/pending" }).likeStatus).toBe("loading")
            expect(reducer(initialState, { type: "events/likeOrganizer/fulfilled" }).likeStatus).toBe("succeeded")
            const rejected = reducer(initialState, {
                type: "events/likeOrganizer/rejected",
                payload: "Vous avez déjà aimé cet organisateur",
            })
            expect(rejected.likeStatus).toBe("failed")
            expect(rejected.likeError).toBe("Vous avez déjà aimé cet organisateur")
        })
    })
})

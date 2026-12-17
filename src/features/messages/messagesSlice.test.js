import { describe, expect, it } from "vitest"
import reducer, { clearSendStatus } from "./messagesSlice"

const initialState = {
    received: [],
    receivedStatus: "idle",
    receivedError: null,
    sent: [],
    sentStatus: "idle",
    sentError: null,
    sendStatus: "idle",
    sendError: null,
}

describe("messagesSlice reducer", () => {
    it("returns the initial state", () => {
        expect(reducer(undefined, { type: "@@INIT" })).toEqual(initialState)
    })

    it("fetchReceivedMessages and fetchSentMessages update independent fields", () => {
        const withReceived = reducer(initialState, {
            type: "messages/fetchReceived/fulfilled",
            payload: [{ id: 1 }],
        })
        expect(withReceived.receivedStatus).toBe("succeeded")
        expect(withReceived.received).toEqual([{ id: 1 }])
        expect(withReceived.sent).toEqual([])

        const withSent = reducer(withReceived, {
            type: "messages/fetchSent/fulfilled",
            payload: [{ id: 2 }],
        })
        expect(withSent.sentStatus).toBe("succeeded")
        expect(withSent.sent).toEqual([{ id: 2 }])
        expect(withSent.received).toEqual([{ id: 1 }])
    })

    it("fetchReceivedMessages/fetchSentMessages: rejected capture their own error field", () => {
        const receivedRejected = reducer(initialState, {
            type: "messages/fetchReceived/rejected",
            payload: "Erreur",
        })
        expect(receivedRejected.receivedStatus).toBe("failed")
        expect(receivedRejected.receivedError).toBe("Erreur")

        const sentRejected = reducer(initialState, { type: "messages/fetchSent/rejected", payload: "Erreur" })
        expect(sentRejected.sentStatus).toBe("failed")
        expect(sentRejected.sentError).toBe("Erreur")
    })

    it("sendMessage: pending/fulfilled/rejected", () => {
        expect(reducer(initialState, { type: "messages/send/pending" }).sendStatus).toBe("loading")
        expect(reducer(initialState, { type: "messages/send/fulfilled" }).sendStatus).toBe("succeeded")
        const rejected = reducer(initialState, { type: "messages/send/rejected", payload: "Erreur" })
        expect(rejected.sendStatus).toBe("failed")
        expect(rejected.sendError).toBe("Erreur")
    })

    it("clearSendStatus resets sendStatus/sendError", () => {
        const state = reducer({ ...initialState, sendStatus: "failed", sendError: "x" }, clearSendStatus())
        expect(state.sendStatus).toBe("idle")
        expect(state.sendError).toBeNull()
    })
})

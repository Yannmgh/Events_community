import { describe, expect, it } from "vitest"
import reducer, { clearPayStatus } from "./paymentsSlice"

const initialState = { items: [], listStatus: "idle", listError: null, payStatus: "idle", payError: null }

describe("paymentsSlice reducer", () => {
    it("returns the initial state", () => {
        expect(reducer(undefined, { type: "@@INIT" })).toEqual(initialState)
    })

    it("payPremium: pending/fulfilled/rejected", () => {
        expect(reducer(initialState, { type: "payments/payPremium/pending" })).toEqual({
            ...initialState,
            payStatus: "loading",
        })
        expect(reducer(initialState, { type: "payments/payPremium/fulfilled" }).payStatus).toBe("succeeded")
        const rejected = reducer(initialState, { type: "payments/payPremium/rejected", payload: "Paiement refusé" })
        expect(rejected.payStatus).toBe("failed")
        expect(rejected.payError).toBe("Paiement refusé")
    })

    it("fetchPayments: pending/fulfilled/rejected", () => {
        expect(reducer(initialState, { type: "payments/fetchPayments/pending" }).listStatus).toBe("loading")
        const fulfilled = reducer(initialState, {
            type: "payments/fetchPayments/fulfilled",
            payload: [{ id: 1, amount: 9.99 }],
        })
        expect(fulfilled.listStatus).toBe("succeeded")
        expect(fulfilled.items).toHaveLength(1)

        const rejected = reducer(initialState, { type: "payments/fetchPayments/rejected", payload: "Erreur" })
        expect(rejected.listStatus).toBe("failed")
        expect(rejected.listError).toBe("Erreur")
    })

    it("clearPayStatus resets payStatus/payError", () => {
        const state = reducer({ ...initialState, payStatus: "failed", payError: "x" }, clearPayStatus())
        expect(state.payStatus).toBe("idle")
        expect(state.payError).toBeNull()
    })
})

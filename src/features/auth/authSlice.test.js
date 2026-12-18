import { beforeEach, describe, expect, it } from "vitest"
import reducer, { clearAuthError, logoutUser } from "./authSlice"

const initialState = {
    user: null,
    token: null,
    status: "idle",
    error: null,
    registerStatus: "idle",
    registerError: null,
    updateStatus: "idle",
    updateError: null,
}

describe("authSlice reducer", () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it("returns the initial state", () => {
        expect(reducer(undefined, { type: "@@INIT" })).toEqual(initialState)
    })

    it("loginUser: pending sets loading status and clears the previous error", () => {
        const state = reducer(
            { ...initialState, error: "Erreur précédente" },
            { type: "auth/login/pending" }
        )
        expect(state.status).toBe("loading")
        expect(state.error).toBeNull()
    })

    it("loginUser: fulfilled stores the user and token", () => {
        const payload = { user: { id: 60, pseudo: "evtest02" }, token: "abc123" }
        const state = reducer(initialState, { type: "auth/login/fulfilled", payload })
        expect(state.status).toBe("succeeded")
        expect(state.user).toEqual(payload.user)
        expect(state.token).toBe("abc123")
    })

    it("loginUser: rejected captures the error message", () => {
        const state = reducer(initialState, { type: "auth/login/rejected", payload: "Identifiants invalides" })
        expect(state.status).toBe("failed")
        expect(state.error).toBe("Identifiants invalides")
    })

    it("registerUser: fulfilled stores the user and token under registerStatus", () => {
        const payload = { user: { id: 61, pseudo: "julien.perret" }, token: "def456" }
        const state = reducer(initialState, { type: "auth/register/fulfilled", payload })
        expect(state.registerStatus).toBe("succeeded")
        expect(state.user).toEqual(payload.user)
        expect(state.token).toBe("def456")
    })

    it("registerUser: rejected captures the error message under registerError", () => {
        const state = reducer(initialState, { type: "auth/register/rejected", payload: "Email déjà utilisé" })
        expect(state.registerStatus).toBe("failed")
        expect(state.registerError).toBe("Email déjà utilisé")
    })

    it("logoutUser: fulfilled clears the user, token and status", () => {
        const loggedIn = { ...initialState, user: { id: 60 }, token: "abc123", status: "succeeded" }
        const state = reducer(loggedIn, { type: "auth/logout/fulfilled" })
        expect(state.user).toBeNull()
        expect(state.token).toBeNull()
        expect(state.status).toBe("idle")
    })

    it("fetchMe: rejected with a 401 logs the user out locally (clears user and token)", () => {
        const loggedIn = { ...initialState, user: { id: 60 }, token: "abc123" }
        const state = reducer(loggedIn, {
            type: "auth/fetchMe/rejected",
            payload: { message: "Token invalide", status: 401 },
        })
        expect(state.user).toBeNull()
        expect(state.token).toBeNull()
    })

    it("fetchMe: rejected with a non-401 error (network/server hiccup) keeps the session", () => {
        const loggedIn = { ...initialState, user: { id: 60 }, token: "abc123" }
        const state = reducer(loggedIn, {
            type: "auth/fetchMe/rejected",
            payload: { message: "Une erreur est survenue. Veuillez réessayer.", status: 500 },
        })
        expect(state.user).toEqual({ id: 60 })
        expect(state.token).toBe("abc123")
    })

    it("updateProfile: fulfilled merges the returned fields into the current user", () => {
        const loggedIn = { ...initialState, user: { id: 60, pseudo: "evtest02", email: "old@example.com" } }
        const state = reducer(loggedIn, {
            type: "auth/updateProfile/fulfilled",
            payload: { email: "new@example.com" },
        })
        expect(state.updateStatus).toBe("succeeded")
        expect(state.user).toEqual({ id: 60, pseudo: "evtest02", email: "new@example.com" })
    })

    it("clearAuthError resets both auth error fields", () => {
        const state = reducer(
            { ...initialState, error: "a", registerError: "b" },
            clearAuthError()
        )
        expect(state.error).toBeNull()
        expect(state.registerError).toBeNull()
    })
})

describe("logoutUser thunk", () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it("clears localStorage even if the logout request fails", async () => {
        localStorage.setItem("ch_token", "abc123")
        localStorage.setItem("ch_user", JSON.stringify({ id: 60 }))
        globalThis.fetch = () => Promise.reject(new Error("network error"))

        const dispatch = (action) => (typeof action === "function" ? action(dispatch, () => ({}), undefined) : action)
        await logoutUser()(dispatch, () => ({}), undefined)

        expect(localStorage.getItem("ch_token")).toBeNull()
        expect(localStorage.getItem("ch_user")).toBeNull()
    })
})

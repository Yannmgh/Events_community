import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Route, Routes } from "react-router-dom"
import { renderWithProviders } from "../test/renderWithProviders"
import LoginPage from "./LoginPage"

function renderLoginPage() {
    return renderWithProviders(
        <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/dashboard" element={<div>Dashboard mock</div>} />
        </Routes>
    )
}

describe("LoginPage", () => {
    beforeEach(() => {
        localStorage.clear()
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it("shows validation errors when submitted empty", async () => {
        renderLoginPage()
        const user = userEvent.setup()

        await user.click(screen.getByRole("button", { name: /se connecter/i }))

        expect(await screen.findByText("Identifiez-vous avec votre pseudo ou votre email")).toBeInTheDocument()
        expect(screen.getByText("Le mot de passe est obligatoire")).toBeInTheDocument()
    })

    it("logs the user in and navigates to /dashboard on a valid submit", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ success: true, token: "abc123", user: { id: 60, pseudo: "evtest02" } }),
        })
        vi.stubGlobal("fetch", fetchMock)

        const { store } = renderLoginPage()
        const user = userEvent.setup()

        await user.type(screen.getByLabelText("Pseudo ou email"), "evtest02")
        await user.type(screen.getByLabelText("Mot de passe"), "Password123")
        await user.click(screen.getByRole("button", { name: /se connecter/i }))

        await waitFor(() => expect(store.getState().auth.user).toEqual({ id: 60, pseudo: "evtest02" }))
        expect(store.getState().auth.token).toBe("abc123")
        expect(await screen.findByText("Dashboard mock")).toBeInTheDocument()

        const [, requestOptions] = fetchMock.mock.calls[0]
        expect(JSON.parse(requestOptions.body)).toEqual({ login: "evtest02", password: "Password123" })
    })

    it("shows the server error message when login fails", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({
                ok: false,
                json: async () => ({ success: false, message: "Identifiants invalides" }),
            })
        )

        renderLoginPage()
        const user = userEvent.setup()

        await user.type(screen.getByLabelText("Pseudo ou email"), "evtest02")
        await user.type(screen.getByLabelText("Mot de passe"), "wrong")
        await user.click(screen.getByRole("button", { name: /se connecter/i }))

        expect(await screen.findByText("Identifiants invalides")).toBeInTheDocument()
    })
})

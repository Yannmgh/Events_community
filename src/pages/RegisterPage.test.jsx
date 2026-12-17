import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Route, Routes } from "react-router-dom"
import { renderWithProviders } from "../test/renderWithProviders"
import RegisterPage from "./RegisterPage"

function renderRegisterPage() {
    return renderWithProviders(
        <Routes>
            <Route path="/" element={<RegisterPage />} />
            <Route path="/dashboard" element={<div>Dashboard mock</div>} />
        </Routes>
    )
}

async function fillRequiredFields(user) {
    await user.type(screen.getByLabelText("Prénom"), "Marie")
    await user.type(screen.getByLabelText("Nom"), "Caron")
    await user.type(screen.getByLabelText("Date de naissance"), "1995-04-12")
    await user.type(screen.getByLabelText("Pseudo"), "marie.caron")
    await user.type(screen.getByLabelText("Email"), "marie.caron@example.fr")
    await user.type(screen.getByLabelText("Mot de passe"), "Password123")
    await user.type(screen.getByLabelText("Adresse"), "12 rue des Lilas")
    await user.type(screen.getByLabelText("Code postal"), "75020")
    await user.type(screen.getByLabelText("Ville"), "Paris")
}

describe("RegisterPage", () => {
    beforeEach(() => {
        localStorage.clear()
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it("shows validation errors when submitted empty", async () => {
        renderRegisterPage()
        const user = userEvent.setup()

        await user.click(screen.getByRole("button", { name: /créer mon compte/i }))

        expect(await screen.findByText("Le prénom est obligatoire")).toBeInTheDocument()
        expect(screen.getByText("Le nom est obligatoire")).toBeInTheDocument()
        expect(screen.getByText("Le pseudo est obligatoire")).toBeInTheDocument()
        expect(screen.getByText("L'email est obligatoire")).toBeInTheDocument()
    })

    it("registers the user and navigates to /dashboard on a valid submit", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({
                success: true,
                token: "tok456",
                user: { id: 62, pseudo: "marie.caron", email: "marie.caron@example.fr" },
            }),
        })
        vi.stubGlobal("fetch", fetchMock)

        const { store } = renderRegisterPage()
        const user = userEvent.setup()

        await fillRequiredFields(user)
        await user.click(screen.getByRole("button", { name: /créer mon compte/i }))

        await waitFor(() => expect(store.getState().auth.registerStatus).toBe("succeeded"))
        expect(store.getState().auth.token).toBe("tok456")
        expect(await screen.findByText("Dashboard mock")).toBeInTheDocument()

        const [, requestOptions] = fetchMock.mock.calls[0]
        const body = JSON.parse(requestOptions.body)
        expect(body.pseudo).toBe("marie.caron")
        expect(body.email).toBe("marie.caron@example.fr")
        expect(body.user_status_id).toBe(1)
    })

    it("flags the pseudo field when the server reports it's already used", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({
                ok: false,
                json: async () => ({ success: false, message: "Ce pseudo est déjà utilisé" }),
            })
        )

        renderRegisterPage()
        const user = userEvent.setup()

        await fillRequiredFields(user)
        await user.click(screen.getByRole("button", { name: /créer mon compte/i }))

        expect(await screen.findByText("Ce pseudo ou cet email est déjà utilisé")).toBeInTheDocument()
    })
})

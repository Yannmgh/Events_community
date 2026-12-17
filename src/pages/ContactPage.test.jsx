import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import ContactPage from "./ContactPage"

describe("ContactPage", () => {
    it("shows validation errors when submitted empty", async () => {
        render(<ContactPage />)
        const user = userEvent.setup()

        await user.click(screen.getByRole("button", { name: /envoyer le message/i }))

        expect(await screen.findByText("Le nom et prénom sont obligatoires")).toBeInTheDocument()
        expect(screen.getByText("Le sujet est obligatoire")).toBeInTheDocument()
        expect(screen.getByText("Le message est obligatoire")).toBeInTheDocument()
    })

    it("rejects a subject or message that's too short", async () => {
        render(<ContactPage />)
        const user = userEvent.setup()

        await user.type(screen.getByLabelText("Nom et prénom"), "Marie Caron")
        await user.type(screen.getByLabelText("Sujet"), "Hey")
        await user.type(screen.getByLabelText("Message"), "Trop court")
        await user.click(screen.getByRole("button", { name: /envoyer le message/i }))

        expect(await screen.findByText("5 caractères minimum")).toBeInTheDocument()
    })

    it("shows a success state after a valid submit — no network call (simulated client-side only)", async () => {
        render(<ContactPage />)
        const user = userEvent.setup()

        await user.type(screen.getByLabelText("Nom et prénom"), "Marie Caron")
        await user.type(screen.getByLabelText("Sujet"), "Question sur le premium")
        await user.type(screen.getByLabelText("Message"), "Bonjour, j'ai une question sur l'abonnement.")
        await user.click(screen.getByRole("button", { name: /envoyer le message/i }))

        expect(await screen.findByText("Message envoyé")).toBeInTheDocument()
        expect(screen.queryByRole("button", { name: /envoyer le message/i })).not.toBeInTheDocument()
    })
})

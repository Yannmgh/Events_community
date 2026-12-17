import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { renderWithProviders } from "../../test/renderWithProviders"
import EventForm from "./EventForm"

const DEFAULT_VALUES = {
    event_category_id: "",
    name: "",
    event_type: "presentiel",
    price_type: "gratuit",
    price: "",
    max_participants: 10,
    start_date: "",
    end_date: "",
    image: "",
    introduction: "",
}

function renderEventForm(props = {}) {
    const onSubmit = vi.fn()
    const utils = renderWithProviders(
        <EventForm
            defaultValues={DEFAULT_VALUES}
            onSubmit={onSubmit}
            submitLabel="Publier l'événement"
            saveStatus="idle"
            currentUserPseudo="evtest02"
            {...props}
        />
    )
    return { onSubmit, ...utils }
}

describe("EventForm", () => {
    beforeEach(() => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({ success: true, categories: [{ id: 23, name: "Ateliers" }] }),
            })
        )
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it("renders the four fieldsets", async () => {
        renderEventForm()
        expect(screen.getByText(/essentiel/i)).toBeInTheDocument()
        expect(screen.getByText(/tarif et places/i)).toBeInTheDocument()
        expect(screen.getByText(/^Dates$/)).toBeInTheDocument()
        expect(screen.getByText(/présentation/i)).toBeInTheDocument()
        await waitFor(() => expect(screen.getByText("Ateliers")).toBeInTheDocument())
    })

    it("rejects an end_date on the same calendar day as start_date", async () => {
        renderEventForm()
        const user = userEvent.setup()

        await user.type(screen.getByLabelText("Nom de l'événement"), "Atelier photo")
        await user.type(screen.getByLabelText("Introduction"), "Une présentation")
        await user.type(screen.getByLabelText("Date de début"), "2026-05-01T09:00")
        await user.type(screen.getByLabelText("Date de fin"), "2026-05-01T18:00")
        await user.click(screen.getByRole("button", { name: /publier l'événement/i }))

        expect(
            await screen.findByText("La date de fin ne peut pas être le même jour que la date de début")
        ).toBeInTheDocument()
    })

    it("requires a price when price_type is payant", async () => {
        renderEventForm()
        const user = userEvent.setup()

        await user.type(screen.getByLabelText("Nom de l'événement"), "Atelier photo")
        await user.type(screen.getByLabelText("Introduction"), "Une présentation")
        await user.type(screen.getByLabelText("Date de début"), "2026-05-01T09:00")
        await user.type(screen.getByLabelText("Date de fin"), "2026-05-02T09:00")
        await user.click(screen.getByRole("radio", { name: /payant/i }))
        await user.click(screen.getByRole("button", { name: /publier l'événement/i }))

        expect(await screen.findByText("Indiquez un prix")).toBeInTheDocument()
    })

    it("calls onSubmit with a correctly shaped payload on a valid submit", async () => {
        const { onSubmit } = renderEventForm()
        const user = userEvent.setup()
        await waitFor(() => expect(screen.getByText("Ateliers")).toBeInTheDocument())

        await user.type(screen.getByLabelText("Nom de l'événement"), "Atelier photo")
        await user.selectOptions(screen.getByLabelText("Catégorie"), "23")
        await user.type(screen.getByLabelText("Introduction"), "Une présentation")
        await user.type(screen.getByLabelText("Date de début"), "2026-05-01T09:00")
        await user.type(screen.getByLabelText("Date de fin"), "2026-05-02T09:00")
        await user.click(screen.getByRole("button", { name: /publier l'événement/i }))

        await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
        const submitted = onSubmit.mock.calls[0][0]
        expect(submitted).toMatchObject({
            event_category_id: 23,
            name: "Atelier photo",
            event_type: "presentiel",
            price_type: "gratuit",
            max_participants: 10,
            start_date: "2026-05-01T09:00",
            end_date: "2026-05-02T09:00",
            introduction: "Une présentation",
        })
    })
})

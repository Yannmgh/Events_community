import { useEffect } from "react"
import { yupResolver } from "@hookform/resolvers/yup"
import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import { FiCalendar, FiCreditCard, FiMapPin, FiMonitor } from "react-icons/fi"
import { fetchCategories } from "../../features/categories/categoriesSlice"
import { eventSchema } from "../../utils/eventValidation"
import FormField from "../FormField"
import EventCard from "./EventCard"

function defaultStart() {
    const date = new Date()
    date.setDate(date.getDate() + 14)
    date.setHours(18, 0, 0, 0)
    return date
}

function EventForm({ defaultValues, onSubmit, submitLabel, saveStatus, currentUserPseudo }) {
    const dispatch = useDispatch()
    const { items: categories, status: categoriesStatus } = useSelector((state) => state.categories)

    useEffect(() => {
        dispatch(fetchCategories())
    }, [dispatch])

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(eventSchema),
        defaultValues,
    })

    const isPaid = watch("price_type") === "payant"
    const previewEvent = {
        name: watch("name") || "Nom de votre événement",
        event_type: watch("event_type"),
        price_type: watch("price_type"),
        price: watch("price") || 0,
        max_participants: Number(watch("max_participants")) || 1,
        participants_count: 0,
        start_date: watch("start_date") || defaultStart().toISOString(),
        end_date: watch("end_date") || defaultStart().toISOString(),
        image: watch("image"),
        organizer_pseudo: currentUserPseudo,
    }

    return (
        <div className="cg2">
            <form className="pan form" onSubmit={handleSubmit(onSubmit)} noValidate>
                <fieldset className="grp">
                    <legend>
                        <i>1</i>L&rsquo;essentiel
                    </legend>
                    <FormField label="Nom de l'événement" error={errors.name?.message}>
                        <input className="in" type="text" placeholder="Ex. : Atelier photo de rue" {...register("name")} />
                    </FormField>
                    <FormField label="Catégorie" error={errors.event_category_id?.message}>
                        <select className="in" {...register("event_category_id")}>
                            <option value="">Choisir une catégorie…</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </FormField>
                    {categoriesStatus === "succeeded" && categories.length === 0 && (
                        <p className="sample">
                            Aucune catégorie n&rsquo;existe encore. Demandez à un administrateur d&rsquo;en créer une avant de publier
                            votre événement.
                        </p>
                    )}
                    <div className="f">
                        <span>Format</span>
                        <div className="choice" role="radiogroup" aria-label="Format">
                            <label>
                                <input type="radio" value="presentiel" {...register("event_type")} />
                                <FiMapPin size={20} />
                                <div>
                                    <b>Présentiel</b>
                                    <small>Sur place</small>
                                </div>
                            </label>
                            <label>
                                <input type="radio" value="distanciel" {...register("event_type")} />
                                <FiMonitor size={20} />
                                <div>
                                    <b>Distanciel</b>
                                    <small>En ligne</small>
                                </div>
                            </label>
                        </div>
                    </div>
                </fieldset>

                <fieldset className="grp">
                    <legend>
                        <i>2</i>Tarif et places
                    </legend>
                    <div className="f">
                        <span>Tarif</span>
                        <div className="choice" role="radiogroup" aria-label="Tarif">
                            <label>
                                <input type="radio" value="gratuit" {...register("price_type")} />
                                <div>
                                    <b>Gratuit</b>
                                    <small>Accès libre</small>
                                </div>
                            </label>
                            <label>
                                <input type="radio" value="payant" {...register("price_type")} />
                                <FiCreditCard size={20} />
                                <div>
                                    <b>Payant</b>
                                    <small>Prix par participant</small>
                                </div>
                            </label>
                        </div>
                    </div>
                    {isPaid && (
                        <FormField label="Prix par participant" error={errors.price?.message}>
                            <span className="affix">
                                <input className="in" type="number" min="0" step="0.01" placeholder="25" {...register("price")} />
                                <i>€</i>
                            </span>
                        </FormField>
                    )}
                    <FormField label="Nombre maximum de participants" error={errors.max_participants?.message}>
                        <input className="in" type="number" min="1" {...register("max_participants")} />
                    </FormField>
                </fieldset>

                <fieldset className="grp">
                    <legend>
                        <i>3</i>Dates
                    </legend>
                    <div className="row2">
                        <FormField label="Date de début" error={errors.start_date?.message}>
                            <input className="in" type="datetime-local" {...register("start_date")} />
                        </FormField>
                        <FormField label="Date de fin" error={errors.end_date?.message}>
                            <input className="in" type="datetime-local" {...register("end_date")} />
                        </FormField>
                    </div>
                </fieldset>

                <fieldset className="grp">
                    <legend>
                        <i>4</i>Présentation
                    </legend>
                    <FormField label="Image (URL)" optional error={errors.image?.message}>
                        <input className="in" type="url" placeholder="https://…" {...register("image")} />
                    </FormField>
                    <FormField label="Introduction" error={errors.introduction?.message}>
                        <textarea
                            className="in"
                            placeholder="Présentez l'événement : programme, public visé, ce qu'il faut prévoir…"
                            {...register("introduction")}
                        />
                    </FormField>
                </fieldset>

                <button type="submit" className="btn btn-p btn-full" disabled={saveStatus === "loading"}>
                    <FiCalendar size={18} /> {submitLabel}
                </button>
            </form>

            <aside className="prev">
                <p className="plab">Aperçu dans la liste</p>
                <div style={{ pointerEvents: "none" }}>
                    <EventCard event={previewEvent} mine />
                </div>
            </aside>
        </div>
    )
}

export default EventForm

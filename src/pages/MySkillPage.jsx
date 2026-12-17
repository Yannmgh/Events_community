import { useEffect } from "react"
import { yupResolver } from "@hookform/resolvers/yup"
import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import * as yup from "yup"
import { FiPlus } from "react-icons/fi"
import { createSkill, fetchMySkills } from "../features/skills/skillsSlice"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import { useToast } from "../hooks/useToast"
import FormField from "../components/FormField"

const skillSchema = yup.object({
    title: yup.string().required("Le titre est obligatoire"),
    description: yup.string().required("La description est obligatoire").min(10, "10 caractères minimum"),
    daily_price: yup
        .number()
        .typeError("Le prix doit être un nombre")
        .required("Le prix journalier est obligatoire")
        .positive("Le prix doit être positif"),
})

function MySkillPage() {
    useDocumentTitle("Mes compétences")
    const dispatch = useDispatch()
    const showToast = useToast()
    const user = useSelector((state) => state.auth.user)
    const { mine: skills, mineStatus, createStatus, createError } = useSelector((state) => state.skills)

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(skillSchema),
        defaultValues: { title: "", description: "", daily_price: "" },
    })

    useEffect(() => {
        if (user?.id) {
            dispatch(fetchMySkills(user.id))
        }
    }, [dispatch, user?.id])

    const onSubmit = async (data) => {
        try {
            await dispatch(createSkill({ ...data, daily_price: Number(data.daily_price) })).unwrap()
            reset()
            dispatch(fetchMySkills(user.id))
            showToast("Compétence ajoutée.")
        } catch {
            // l'erreur est déjà exposée via le state Redux (createError)
        }
    }

    return (
        <main className="wrap page">
            <div className="pagehead">
                <div>
                    <h1>Mes compétences</h1>
                    <p>Ce que vous proposez aux membres, avec votre tarif journalier.</p>
                </div>
            </div>
            <div className="kg">
                <section className="pan">
                    <div className="ph">
                        <h2>Ajouter une compétence</h2>
                    </div>
                    {createStatus === "failed" && <div className="alert alert-danger">{createError}</div>}
                    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                        <FormField label="Titre" error={errors.title?.message}>
                            <input className="in" type="text" placeholder="Ex. : Développement React" {...register("title")} />
                        </FormField>
                        <FormField label="Description" error={errors.description?.message}>
                            <textarea className="in" placeholder="Décrivez ce que vous proposez concrètement." {...register("description")} />
                        </FormField>
                        <FormField label="Prix journalier" error={errors.daily_price?.message}>
                            <span className="affix">
                                <input className="in" type="number" min="0" step="0.01" placeholder="300" {...register("daily_price")} />
                                <i>€ / jour</i>
                            </span>
                        </FormField>
                        <button type="submit" className="btn btn-p btn-full" disabled={createStatus === "loading"}>
                            <FiPlus size={18} /> Ajouter la compétence
                        </button>
                    </form>
                </section>
                <section>
                    <div className="ph">
                        <h2 style={{ fontSize: 20, display: "flex", gap: 10, alignItems: "center" }}>
                            Mes compétences <span className="cnt">{skills.length}</span>
                        </h2>
                    </div>
                    {mineStatus === "loading" && (
                        <div className="spin">
                            <i />
                        </div>
                    )}
                    {mineStatus === "succeeded" && skills.length === 0 && (
                        <div className="empty">Vous ne proposez encore aucune compétence. Ajoutez la première avec le formulaire.</div>
                    )}
                    {mineStatus === "succeeded" && skills.length > 0 && (
                        <div className="klist">
                            {skills.map((skill) => (
                                <article className="sk" key={skill.id}>
                                    <h3>{skill.title}</h3>
                                    <p>{skill.description}</p>
                                    <div className="pr">
                                        <b>{Number(skill.daily_price).toLocaleString("fr-FR")} €</b>
                                        <span>/ jour</span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    )
}

export default MySkillPage

import { useState } from "react"
import { useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from "yup"
import { FiCheck, FiSend } from "react-icons/fi"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import FormField from "../components/FormField"

// NOTE : aucun endpoint /contact n'est documenté dans l'API fournie par le prof.
// Ce formulaire est validé et fonctionnel côté front, mais la soumission reste
// locale pour l'instant (confirmation affichée sans appel réseau). À brancher
// sur un vrai endpoint dès que le prof en précise un.
const contactSchema = yup.object({
    name: yup.string().required("Le nom et prénom sont obligatoires"),
    subject: yup.string().required("Le sujet est obligatoire").min(5, "5 caractères minimum"),
    message: yup.string().required("Le message est obligatoire").min(10, "10 caractères minimum"),
})

function ContactPage() {
    useDocumentTitle("Contact")
    const [submitted, setSubmitted] = useState(false)

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(contactSchema),
        defaultValues: { name: "", subject: "", message: "" },
    })

    const onSubmit = () => {
        setSubmitted(true)
        reset()
    }

    return (
        <main className="wrap page">
            <div className="narrow">
                <div className="pagehead center" style={{ justifyContent: "center" }}>
                    <div>
                        <h1>Contactez-nous</h1>
                        <p style={{ marginInline: "auto" }}>
                            Une question sur la plateforme ? Écrivez-nous, nous vous répondrons par email.
                        </p>
                    </div>
                </div>
                <div className="pan">
                    {submitted ? (
                        <div className="done">
                            <span className="ok">
                                <FiCheck size={36} />
                            </span>
                            <h2>Message envoyé</h2>
                            <p>Merci, votre message a bien été envoyé. Nous revenons vers vous rapidement.</p>
                        </div>
                    ) : (
                        <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                            <FormField label="Nom et prénom" error={errors.name?.message}>
                                <input className="in" type="text" autoComplete="name" {...register("name")} />
                            </FormField>
                            <FormField label="Sujet" error={errors.subject?.message}>
                                <input className="in" type="text" placeholder="Ex. : question sur l’abonnement premium" {...register("subject")} />
                            </FormField>
                            <FormField label="Message" error={errors.message?.message}>
                                <textarea className="in" placeholder="Votre message…" {...register("message")} />
                            </FormField>
                            <button type="submit" className="btn btn-p btn-full">
                                <FiSend size={18} /> Envoyer le message
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </main>
    )
}

export default ContactPage

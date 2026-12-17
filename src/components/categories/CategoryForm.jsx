import { yupResolver } from "@hookform/resolvers/yup"
import { useForm } from "react-hook-form"
import * as yup from "yup"
import { FiPlus } from "react-icons/fi"
import FormField from "../FormField"

const categorySchema = yup.object({
    name: yup.string().required("Le nom est obligatoire"),
})

function CategoryForm({ onSubmit, submitting }) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({ resolver: yupResolver(categorySchema), defaultValues: { name: "" } })

    const submit = async (data) => {
        const ok = await onSubmit(data)
        if (ok) reset()
    }

    return (
        <form className="form" onSubmit={handleSubmit(submit)} noValidate>
            <FormField label="Nom de la catégorie" error={errors.name?.message}>
                <input className="in" type="text" placeholder="Ex. : Jeu de société" {...register("name")} />
            </FormField>
            <button type="submit" className="btn btn-p btn-full" disabled={submitting}>
                <FiPlus size={18} /> Ajouter la catégorie
            </button>
        </form>
    )
}

export default CategoryForm

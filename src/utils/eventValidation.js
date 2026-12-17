import * as yup from "yup"

function isSameCalendarDay(a, b) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    )
}

export const eventSchema = yup.object({
    event_category_id: yup.number().typeError("Choisissez une catégorie").required("Choisissez une catégorie"),
    name: yup.string().required("Le nom est obligatoire"),
    event_type: yup.string().oneOf(["distanciel", "presentiel"]).required(),
    price_type: yup.string().oneOf(["gratuit", "payant"]).required(),
    price: yup
        .number()
        .transform((value, original) => (original === "" ? undefined : value))
        .when("price_type", {
            is: "payant",
            then: (schema) => schema.required("Indiquez un prix").moreThan(0, "Le prix doit être supérieur à 0"),
            otherwise: (schema) => schema.notRequired(),
        }),
    max_participants: yup
        .number()
        .typeError("Indiquez un nombre")
        .integer("Nombre entier requis")
        .moreThan(0, "Au moins 1 participant")
        .required("Le nombre maximum de participants est obligatoire"),
    start_date: yup.string().required("La date de début est obligatoire"),
    end_date: yup
        .string()
        .required("La date de fin est obligatoire")
        .test(
            "not-same-day",
            "La date de fin ne peut pas être le même jour que la date de début",
            function (value) {
                const { start_date } = this.parent
                if (!start_date || !value) return true
                return !isSameCalendarDay(new Date(start_date), new Date(value))
            }
        ),
    image: yup.string().url("URL invalide").notRequired(),
    introduction: yup.string().required("L'introduction est obligatoire"),
})

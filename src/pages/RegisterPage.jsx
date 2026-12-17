import { useEffect, useState } from "react"
import { yupResolver } from "@hookform/resolvers/yup"
import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import { Link, useLocation, useNavigate } from "react-router-dom"
import * as yup from "yup"
import { FiCheck, FiShield } from "react-icons/fi"
import { clearAuthError, registerUser } from "../features/auth/authSlice"
import { passwordField } from "../utils/validation"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import FormField from "../components/FormField"
import Avatar from "../components/Avatar"

const registerSchema = yup.object({
    pseudo: yup.string().required("Le pseudo est obligatoire").min(3, "3 caractères minimum"),
    email: yup.string().required("L'email est obligatoire").email("L'email est invalide"),
    password: passwordField,
    avatar: yup.string().nullable().transform((value) => (value ? value : undefined)).url("L'URL de l'avatar est invalide"),
    firstname: yup.string().required("Le prénom est obligatoire"),
    lastname: yup.string().required("Le nom est obligatoire"),
    birthdate: yup.string().required("La date de naissance est obligatoire"),
    address: yup.string().required("L'adresse est obligatoire"),
    postal_code: yup.string().required("Le code postal est obligatoire"),
    city: yup.string().required("La ville est obligatoire"),
    phone: yup.string().nullable(),
    user_status_id: yup.number().required(),
})

const PASSWORD_RULES = [
    { label: "8 caractères minimum", test: (v) => /.{8,}/.test(v) },
    { label: "Une majuscule", test: (v) => /[A-Z]/.test(v) },
    { label: "Une minuscule", test: (v) => /[a-z]/.test(v) },
    { label: "Un chiffre", test: (v) => /[0-9]/.test(v) },
]

const STEPS = [
    { id: "g0", label: "Vous" },
    { id: "g1", label: "Votre compte" },
    { id: "g2", label: "Coordonnées" },
    { id: "g3", label: "Profil" },
]

function RegisterPage() {
    useDocumentTitle("Créer un compte")
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation()
    const { registerStatus, registerError } = useSelector((state) => state.auth)
    const [activeStep, setActiveStep] = useState("g0")

    const {
        register,
        handleSubmit,
        setError,
        watch,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(registerSchema),
        defaultValues: {
            pseudo: "",
            email: "",
            password: "",
            avatar: "",
            firstname: "",
            lastname: "",
            birthdate: "",
            address: "",
            postal_code: "",
            city: "",
            phone: "",
            user_status_id: 1,
        },
    })

    const password = watch("password")
    const avatarUrl = watch("avatar")
    const firstname = watch("firstname")
    const lastname = watch("lastname")

    useEffect(() => {
        dispatch(clearAuthError())
    }, [dispatch])

    const onSubmit = async (data) => {
        try {
            await dispatch(registerUser({ ...data, user_status_id: Number(data.user_status_id) })).unwrap()
            navigate(location.state?.from?.pathname ?? "/dashboard", { replace: true })
        } catch (message) {
            if (typeof message === "string" && (message.includes("pseudo") || message.includes("email"))) {
                setError("pseudo", { type: "server", message: "Ce pseudo ou cet email est déjà utilisé" })
            }
        }
    }

    const scrollToStep = (id) => {
        setActiveStep(id)
        document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "smooth" })
    }

    return (
        <main className="wrap page">
            <div className="split wide">
                <aside className="side">
                    <span className="ring" />
                    <span className="ring" />
                    <h1>Rejoignez la communauté.</h1>
                    <p>Quatre rubriques, quelques minutes, et votre profil est prêt.</p>
                    <ol className="steps">
                        {STEPS.map((step, index) => (
                            <li key={step.id}>
                                <button
                                    type="button"
                                    className={activeStep === step.id ? "on" : ""}
                                    onClick={() => scrollToStep(step.id)}
                                >
                                    <i>{index + 1}</i>
                                    {step.label}
                                </button>
                            </li>
                        ))}
                    </ol>
                    <div className="q">
                        <FiShield size={22} />
                        <span>Votre adresse et votre téléphone ne sont jamais affichés publiquement.</span>
                    </div>
                </aside>
                <div className="fbody">
                    <h2>Créer un compte</h2>
                    <p className="sub">Les champs sans mention « optionnel » sont requis.</p>

                    {registerError && <div className="alert alert-danger">{registerError}</div>}

                    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                        <fieldset className="grp" id="g0">
                            <legend>
                                <i>1</i>Vous
                            </legend>
                            <div className="row2">
                                <FormField label="Prénom" error={errors.firstname?.message}>
                                    <input className="in" type="text" autoComplete="given-name" {...register("firstname")} />
                                </FormField>
                                <FormField label="Nom" error={errors.lastname?.message}>
                                    <input className="in" type="text" autoComplete="family-name" {...register("lastname")} />
                                </FormField>
                            </div>
                            <FormField label="Date de naissance" error={errors.birthdate?.message}>
                                <input className="in" type="date" {...register("birthdate")} />
                            </FormField>
                        </fieldset>

                        <fieldset className="grp" id="g1">
                            <legend>
                                <i>2</i>Votre compte
                            </legend>
                            <div className="row2">
                                <FormField label="Pseudo" error={errors.pseudo?.message}>
                                    <input className="in" type="text" placeholder="lea.martin" autoComplete="username" {...register("pseudo")} />
                                </FormField>
                                <FormField label="Email" error={errors.email?.message}>
                                    <input className="in" type="email" placeholder="lea@exemple.fr" autoComplete="email" {...register("email")} />
                                </FormField>
                            </div>
                            <div>
                                <FormField label="Mot de passe" error={errors.password?.message}>
                                    <input className="in" type="password" autoComplete="new-password" {...register("password")} />
                                </FormField>
                                <div className="rules">
                                    {PASSWORD_RULES.map((rule) => (
                                        <span key={rule.label} className={rule.test(password || "") ? "ok" : ""}>
                                            <FiCheck size={14} /> {rule.label}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </fieldset>

                        <fieldset className="grp" id="g2">
                            <legend>
                                <i>3</i>Coordonnées
                            </legend>
                            <FormField label="Téléphone" optional error={errors.phone?.message}>
                                <input className="in" type="tel" placeholder="06 12 34 56 78" autoComplete="tel" {...register("phone")} />
                            </FormField>
                            <FormField label="Adresse" error={errors.address?.message}>
                                <input className="in" type="text" autoComplete="street-address" {...register("address")} />
                            </FormField>
                            <div className="row2">
                                <FormField label="Code postal" error={errors.postal_code?.message}>
                                    <input className="in" type="text" autoComplete="postal-code" {...register("postal_code")} />
                                </FormField>
                                <FormField label="Ville" error={errors.city?.message}>
                                    <input className="in" type="text" autoComplete="address-level2" {...register("city")} />
                                </FormField>
                            </div>
                        </fieldset>

                        <fieldset className="grp" id="g3">
                            <legend>
                                <i>4</i>Profil
                            </legend>
                            <div className="choice" role="radiogroup" aria-label="Statut">
                                <label>
                                    <input type="radio" value={1} {...register("user_status_id")} defaultChecked />
                                    <div>
                                        <b>Membre</b>
                                        <small>Je rejoins la communauté</small>
                                    </div>
                                </label>
                                <label>
                                    <input type="radio" value={2} {...register("user_status_id")} />
                                    <div>
                                        <b>Organisateur</b>
                                        <small>J&rsquo;organise des activités</small>
                                    </div>
                                </label>
                            </div>
                            <div className="avrow">
                                <Avatar name={`${firstname} ${lastname}`} src={avatarUrl} size={56} />
                                <FormField label="Avatar (URL)" optional error={errors.avatar?.message}>
                                    <input className="in" type="url" placeholder="https://…" {...register("avatar")} />
                                </FormField>
                            </div>
                        </fieldset>

                        <button type="submit" className="btn btn-p btn-full" disabled={registerStatus === "loading"}>
                            {registerStatus === "loading" ? "Création..." : "Créer mon compte"}
                        </button>
                    </form>
                    <p className="alt">
                        Déjà membre ?{" "}
                        <Link className="lnk" to="/login" state={location.state}>
                            Se connecter
                        </Link>
                    </p>
                </div>
            </div>
        </main>
    )
}

export default RegisterPage

import { useEffect } from "react"
import { yupResolver } from "@hookform/resolvers/yup"
import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import { Link, useLocation, useNavigate } from "react-router-dom"
import * as yup from "yup"
import { FiMessageCircle } from "react-icons/fi"
import { clearAuthError, loginUser } from "../features/auth/authSlice"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import FormField from "../components/FormField"

const loginSchema = yup.object({
    login: yup.string().required("Identifiez-vous avec votre pseudo ou votre email"),
    password: yup.string().required("Le mot de passe est obligatoire"),
})

function LoginPage() {
    useDocumentTitle("Connexion")
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation()
    const { status, error } = useSelector((state) => state.auth)

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(loginSchema),
        defaultValues: { login: "", password: "" },
    })

    useEffect(() => {
        dispatch(clearAuthError())
    }, [dispatch])

    const onSubmit = async (data) => {
        try {
            await dispatch(loginUser(data)).unwrap()
            navigate(location.state?.from?.pathname ?? "/dashboard", { replace: true })
        } catch {
            // l'erreur est déjà exposée via le state Redux (error)
        }
    }

    return (
        <main className="wrap page">
            <div className="split">
                <aside className="side">
                    <span className="ring" />
                    <span className="ring" />
                    <h1>Content de vous revoir.</h1>
                    <p>Retrouvez vos contacts, vos messages et les compétences que vous proposez.</p>
                    <div className="q">
                        <FiMessageCircle size={22} />
                        <span>Vos conversations vous attendent là où vous les avez laissées.</span>
                    </div>
                </aside>
                <div className="fbody">
                    <h2>Connexion</h2>
                    <p className="sub">Connectez-vous avec votre pseudo ou votre adresse email.</p>

                    {error && <div className="alert alert-danger">{error}</div>}

                    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                        <FormField label="Pseudo ou email" error={errors.login?.message}>
                            <input
                                className="in"
                                type="text"
                                placeholder="lea.martin ou lea@exemple.fr"
                                autoComplete="username"
                                {...register("login")}
                            />
                        </FormField>
                        <FormField label="Mot de passe" error={errors.password?.message}>
                            <input
                                className="in"
                                type="password"
                                placeholder="Votre mot de passe"
                                autoComplete="current-password"
                                {...register("password")}
                            />
                        </FormField>
                        <button type="submit" className="btn btn-p btn-full" disabled={status === "loading"}>
                            {status === "loading" ? "Connexion..." : "Se connecter"}
                        </button>
                    </form>
                    <p className="alt">
                        Pas encore de compte ?{" "}
                        <Link className="lnk" to="/register" state={location.state}>
                            Créer un compte
                        </Link>
                    </p>
                </div>
            </div>
        </main>
    )
}

export default LoginPage

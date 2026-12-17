import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { FiTag } from "react-icons/fi"
import { createCategory, fetchCategories } from "../../features/categories/categoriesSlice"
import { useDocumentTitle } from "../../hooks/useDocumentTitle"
import { useToast } from "../../hooks/useToast"
import CategoryForm from "../../components/categories/CategoryForm"

function CategoryAdminPage() {
    useDocumentTitle("Catégories")
    const dispatch = useDispatch()
    const showToast = useToast()
    const { items: categories, status, createStatus, createError } = useSelector((state) => state.categories)

    useEffect(() => {
        dispatch(fetchCategories())
    }, [dispatch])

    const handleSubmit = async (data) => {
        try {
            await dispatch(createCategory(data)).unwrap()
            dispatch(fetchCategories())
            showToast("Catégorie créée.")
            return true
        } catch {
            // l'erreur est déjà exposée via createError
            return false
        }
    }

    return (
        <main className="wrap page">
            <div className="pagehead">
                <div>
                    <h1>Catégories d&rsquo;événements</h1>
                    <p>Gestion réservée aux administrateurs. Les organisateurs choisissent une catégorie à la création d&rsquo;un événement.</p>
                </div>
            </div>
            <div className="kg">
                <section className="pan">
                    <div className="ph">
                        <h2>Ajouter une catégorie</h2>
                    </div>
                    {createStatus === "failed" && <div className="alert alert-danger">{createError}</div>}
                    <CategoryForm onSubmit={handleSubmit} submitting={createStatus === "loading"} />
                </section>
                <section>
                    <div className="ph">
                        <h2 style={{ fontSize: 20, display: "flex", gap: 10, alignItems: "center" }}>
                            <FiTag size={20} /> Catégories <span className="cnt">{categories.length}</span>
                        </h2>
                    </div>
                    {status === "loading" && (
                        <div className="spin">
                            <i />
                        </div>
                    )}
                    {status === "succeeded" && categories.length === 0 && (
                        <div className="empty">Aucune catégorie pour le moment. Ajoutez-en une avec le formulaire.</div>
                    )}
                    {categories.length > 0 && (
                        <ul className="plist">
                            {categories.map((category) => (
                                <li key={category.id}>
                                    <div className="prow">
                                        <span className="ib" style={{ width: 36, height: 36, borderRadius: 10 }}>
                                            <FiTag size={16} />
                                        </span>
                                        <div className="who2">
                                            <b>{category.name}</b>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </main>
    )
}

export default CategoryAdminPage

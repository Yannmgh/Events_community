import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { FiFilter, FiPlus, FiSearch } from "react-icons/fi"
import { fetchCategories } from "../features/categories/categoriesSlice"
import { fetchEvents } from "../features/events/eventsSlice"
import { useDocumentTitle } from "../hooks/useDocumentTitle"
import EventCard from "../components/events/EventCard"

const DEFAULT_FILTERS = { q: "", category_id: "", type: "tous", price_type: "tous", date_filter: "actifs" }

const PERIOD_OPTIONS = [
    ["actifs", "En cours et à venir"],
    ["upcoming", "À venir"],
    ["past", "Passés"],
]
const FORMAT_OPTIONS = [
    ["tous", "Tous"],
    ["presentiel", "Présentiel"],
    ["distanciel", "Distanciel"],
]
const PRICE_OPTIONS = [
    ["tous", "Tous"],
    ["gratuit", "Gratuit"],
    ["payant", "Payant"],
]
const SORT_OPTIONS = [
    ["date", "Date la plus proche"],
    ["price_asc", "Prix croissant"],
    ["price_desc", "Prix décroissant"],
]

function EventsPage() {
    useDocumentTitle("Événements")
    const dispatch = useDispatch()
    const { items: categories } = useSelector((state) => state.categories)
    const list = useSelector((state) => state.events.lists.list) ?? { items: [], status: "idle" }
    const [filters, setFilters] = useState(DEFAULT_FILTERS)
    const [sort, setSort] = useState("date")
    const [onlyAvailable, setOnlyAvailable] = useState(false)
    const [filtersOpen, setFiltersOpen] = useState(false)

    useEffect(() => {
        dispatch(fetchCategories())
    }, [dispatch])

    useEffect(() => {
        // "actifs" (en cours et à venir) n'est pas un filtre serveur documenté :
        // l'API ne connaît que date_filter=upcoming|past. On demande "upcoming"
        // et on laisse passer les événements en cours côté client (voir ci-dessous).
        const apiFilters = {
            q: filters.q,
            category_id: filters.category_id,
            type: filters.type === "tous" ? "" : filters.type,
            price_type: filters.price_type === "tous" ? "" : filters.price_type,
            date_filter: filters.date_filter === "past" ? "past" : filters.date_filter === "actifs" ? "upcoming" : "",
        }
        dispatch(fetchEvents({ target: "list", filters: apiFilters }))
    }, [dispatch, filters])

    const results = useMemo(() => {
        let items = list.items ?? []
        if (onlyAvailable) {
            items = items.filter((event) => Number(event.max_participants ?? 0) > (event.participants_count ?? 0))
        }
        const sorted = [...items]
        if (sort === "price_asc") sorted.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0))
        else if (sort === "price_desc") sorted.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0))
        else sorted.sort((a, b) => new Date(a.start_date) - new Date(b.start_date))
        return sorted
    }, [list.items, onlyAvailable, sort])

    const setFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }))
    const resetFilters = () => {
        setFilters(DEFAULT_FILTERS)
        setOnlyAvailable(false)
    }

    const activeCount =
        Object.entries(filters).filter(([key, value]) => value !== DEFAULT_FILTERS[key] && key !== "q").length +
        (onlyAvailable ? 1 : 0)

    return (
        <main className="wrap page">
            <div className="pagehead">
                <div>
                    <h1>Événements</h1>
                    <p>Ateliers, rencontres et formations proposés par les membres de la communauté.</p>
                </div>
                <Link className="btn btn-p" to="/events/create">
                    <FiPlus size={18} /> Créer un événement
                </Link>
            </div>

            <div className="evl">
                <button
                    type="button"
                    className="btn btn-s ftg"
                    aria-expanded={filtersOpen}
                    onClick={() => setFiltersOpen((open) => !open)}
                >
                    <FiFilter size={18} /> Filtres{activeCount > 0 && <span className="cnt">{activeCount}</span>}
                </button>

                <aside className={`flt pan${filtersOpen ? " open" : ""}`} aria-label="Filtres">
                    <label className="srch">
                        <span className="si">
                            <FiSearch size={19} />
                        </span>
                        <input
                            className="in"
                            type="search"
                            placeholder="Nom ou organisateur"
                            aria-label="Rechercher un événement"
                            value={filters.q}
                            onChange={(event) => setFilter("q", event.target.value)}
                        />
                    </label>

                    <div>
                        <h3>Catégorie</h3>
                        <select
                            className="sel"
                            value={filters.category_id}
                            onChange={(event) => setFilter("category_id", event.target.value)}
                        >
                            <option value="">Toutes</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <h3>Période</h3>
                        <div className="opts-r">
                            {PERIOD_OPTIONS.map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    className="opt"
                                    aria-pressed={filters.date_filter === value}
                                    onClick={() => setFilter("date_filter", value)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3>Format</h3>
                        <div className="opts-r">
                            {FORMAT_OPTIONS.map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    className="opt"
                                    aria-pressed={filters.type === value}
                                    onClick={() => setFilter("type", value)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3>Tarif</h3>
                        <div className="opts-r">
                            {PRICE_OPTIONS.map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    className="opt"
                                    aria-pressed={filters.price_type === value}
                                    onClick={() => setFilter("price_type", value)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <label className="sw">
                        <input type="checkbox" checked={onlyAvailable} onChange={(event) => setOnlyAvailable(event.target.checked)} />
                        Places disponibles uniquement
                    </label>

                    <button type="button" className="btn btn-g btn-sm" onClick={resetFilters}>
                        Réinitialiser les filtres
                    </button>
                </aside>

                <section>
                    <div className="rbar">
                        <span>
                            <b>{results.length}</b> événement{results.length > 1 ? "s" : ""}
                        </span>
                        <label className="srt">
                            <span>Trier par</span>
                            <select className="sel" value={sort} onChange={(event) => setSort(event.target.value)}>
                                {SORT_OPTIONS.map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {list.status === "loading" && (
                        <div className="spin">
                            <i />
                        </div>
                    )}
                    {list.status === "succeeded" && results.length === 0 && (
                        <div className="empty">
                            Aucun événement ne correspond à ces filtres.
                            <br />
                            <button type="button" className="btn btn-s btn-sm" style={{ marginTop: 14 }} onClick={resetFilters}>
                                Réinitialiser les filtres
                            </button>
                        </div>
                    )}
                    {results.length > 0 && (
                        <div className="evg">
                            {results.map((event) => (
                                <EventCard key={event.id} event={event} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    )
}

export default EventsPage

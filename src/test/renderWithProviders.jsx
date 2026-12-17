import { configureStore } from "@reduxjs/toolkit"
import { Provider } from "react-redux"
import { MemoryRouter } from "react-router-dom"
import { render } from "@testing-library/react"
import authReducer from "../features/auth/authSlice"
import categoriesReducer from "../features/categories/categoriesSlice"

const REDUCERS = {
    auth: authReducer,
    categories: categoriesReducer,
}

export function renderWithProviders(ui, { preloadedState } = {}) {
    const store = configureStore({ reducer: REDUCERS, preloadedState })
    return {
        store,
        ...render(
            <Provider store={store}>
                <MemoryRouter>{ui}</MemoryRouter>
            </Provider>
        ),
    }
}

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { apiRequest, extractList } from "../../services/api"

export const fetchCategories = createAsyncThunk(
    "categories/fetch",
    async (_, { rejectWithValue }) => {
        try {
            const data = await apiRequest("/categories/index.php")
            return extractList(data)
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const createCategory = createAsyncThunk(
    "categories/create",
    async (payload, { rejectWithValue }) => {
        try {
            return await apiRequest("/categories/store.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const categoriesSlice = createSlice({
    name: "categories",
    initialState: {
        items: [],
        status: "idle",
        error: null,
        createStatus: "idle",
        createError: null,
    },
    reducers: {
        clearCreateStatus(state) {
            state.createStatus = "idle"
            state.createError = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCategories.pending, (state) => {
                state.status = "loading"
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.status = "succeeded"
                state.items = action.payload
            })
            .addCase(fetchCategories.rejected, (state, action) => {
                state.status = "failed"
                state.error = action.payload
            })
            .addCase(createCategory.pending, (state) => {
                state.createStatus = "loading"
                state.createError = null
            })
            .addCase(createCategory.fulfilled, (state) => {
                state.createStatus = "succeeded"
            })
            .addCase(createCategory.rejected, (state, action) => {
                state.createStatus = "failed"
                state.createError = action.payload
            })
    },
})

export const { clearCreateStatus } = categoriesSlice.actions
export default categoriesSlice.reducer

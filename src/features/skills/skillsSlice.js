import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { apiRequest, extractList } from "../../services/api"

export const fetchMySkills = createAsyncThunk(
    "skills/fetchMine",
    async (userId, { rejectWithValue }) => {
        try {
            const data = await apiRequest(`/skills/index.php?user_id=${userId}`)
            return extractList(data)
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const createSkill = createAsyncThunk(
    "skills/create",
    async (payload, { rejectWithValue }) => {
        try {
            return await apiRequest("/skills/store.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const skillsSlice = createSlice({
    name: "skills",
    initialState: {
        mine: [],
        mineStatus: "idle",
        mineError: null,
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
            .addCase(fetchMySkills.pending, (state) => {
                state.mineStatus = "loading"
            })
            .addCase(fetchMySkills.fulfilled, (state, action) => {
                state.mineStatus = "succeeded"
                state.mine = action.payload
            })
            .addCase(fetchMySkills.rejected, (state, action) => {
                state.mineStatus = "failed"
                state.mineError = action.payload
            })
            .addCase(createSkill.pending, (state) => {
                state.createStatus = "loading"
                state.createError = null
            })
            .addCase(createSkill.fulfilled, (state) => {
                state.createStatus = "succeeded"
            })
            .addCase(createSkill.rejected, (state, action) => {
                state.createStatus = "failed"
                state.createError = action.payload
            })
    },
})

export const { clearCreateStatus } = skillsSlice.actions
export default skillsSlice.reducer

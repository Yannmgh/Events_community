import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { apiRequest } from "../../services/api"

export const updateUserStatus = createAsyncThunk(
    "admin/updateUserStatus",
    async (payload, { rejectWithValue }) => {
        try {
            return await apiRequest("/users/update-status.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const adminSlice = createSlice({
    name: "admin",
    initialState: {
        updateStatus: "idle",
        updateError: null,
    },
    reducers: {
        clearUpdateStatus(state) {
            state.updateStatus = "idle"
            state.updateError = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(updateUserStatus.pending, (state) => {
                state.updateStatus = "loading"
                state.updateError = null
            })
            .addCase(updateUserStatus.fulfilled, (state) => {
                state.updateStatus = "succeeded"
            })
            .addCase(updateUserStatus.rejected, (state, action) => {
                state.updateStatus = "failed"
                state.updateError = action.payload
            })
    },
})

export const { clearUpdateStatus } = adminSlice.actions
export default adminSlice.reducer

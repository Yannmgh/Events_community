import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { apiRequest, extractList } from "../../services/api"

export const payPremium = createAsyncThunk(
    "payments/payPremium",
    async (payload, { rejectWithValue }) => {
        try {
            return await apiRequest("/payments/premium.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const fetchPayments = createAsyncThunk(
    "payments/fetchPayments",
    async (_, { rejectWithValue }) => {
        try {
            const data = await apiRequest("/payments/index.php")
            return extractList(data)
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const paymentsSlice = createSlice({
    name: "payments",
    initialState: {
        items: [],
        listStatus: "idle",
        listError: null,
        payStatus: "idle",
        payError: null,
    },
    reducers: {
        clearPayStatus(state) {
            state.payStatus = "idle"
            state.payError = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(payPremium.pending, (state) => {
                state.payStatus = "loading"
                state.payError = null
            })
            .addCase(payPremium.fulfilled, (state) => {
                state.payStatus = "succeeded"
            })
            .addCase(payPremium.rejected, (state, action) => {
                state.payStatus = "failed"
                state.payError = action.payload
            })
            .addCase(fetchPayments.pending, (state) => {
                state.listStatus = "loading"
            })
            .addCase(fetchPayments.fulfilled, (state, action) => {
                state.listStatus = "succeeded"
                state.items = action.payload
            })
            .addCase(fetchPayments.rejected, (state, action) => {
                state.listStatus = "failed"
                state.listError = action.payload
            })
    },
})

export const { clearPayStatus } = paymentsSlice.actions
export default paymentsSlice.reducer

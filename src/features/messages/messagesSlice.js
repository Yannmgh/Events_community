import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { apiRequest, extractList } from "../../services/api"

export const fetchReceivedMessages = createAsyncThunk(
    "messages/fetchReceived",
    async (_, { rejectWithValue }) => {
        try {
            const data = await apiRequest("/messages/index.php")
            return extractList(data)
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const fetchSentMessages = createAsyncThunk(
    "messages/fetchSent",
    async (_, { rejectWithValue }) => {
        try {
            const data = await apiRequest("/messages/index.php?type=sent")
            return extractList(data)
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const sendMessage = createAsyncThunk(
    "messages/send",
    async (payload, { rejectWithValue }) => {
        try {
            return await apiRequest("/messages/send.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const messagesSlice = createSlice({
    name: "messages",
    initialState: {
        received: [],
        receivedStatus: "idle",
        receivedError: null,
        sent: [],
        sentStatus: "idle",
        sentError: null,
        sendStatus: "idle",
        sendError: null,
    },
    reducers: {
        clearSendStatus(state) {
            state.sendStatus = "idle"
            state.sendError = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchReceivedMessages.pending, (state) => {
                state.receivedStatus = "loading"
            })
            .addCase(fetchReceivedMessages.fulfilled, (state, action) => {
                state.receivedStatus = "succeeded"
                state.received = action.payload
            })
            .addCase(fetchReceivedMessages.rejected, (state, action) => {
                state.receivedStatus = "failed"
                state.receivedError = action.payload
            })
            .addCase(fetchSentMessages.pending, (state) => {
                state.sentStatus = "loading"
            })
            .addCase(fetchSentMessages.fulfilled, (state, action) => {
                state.sentStatus = "succeeded"
                state.sent = action.payload
            })
            .addCase(fetchSentMessages.rejected, (state, action) => {
                state.sentStatus = "failed"
                state.sentError = action.payload
            })
            .addCase(sendMessage.pending, (state) => {
                state.sendStatus = "loading"
                state.sendError = null
            })
            .addCase(sendMessage.fulfilled, (state) => {
                state.sendStatus = "succeeded"
            })
            .addCase(sendMessage.rejected, (state, action) => {
                state.sendStatus = "failed"
                state.sendError = action.payload
            })
    },
})

export const { clearSendStatus } = messagesSlice.actions
export default messagesSlice.reducer

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { apiRequest, extractList } from "../../services/api"

export const fetchContacts = createAsyncThunk(
    "contacts/fetch",
    async (_, { rejectWithValue }) => {
        try {
            const data = await apiRequest("/contacts/index.php")
            return extractList(data)
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const fetchAllUsers = createAsyncThunk(
    "contacts/fetchAllUsers",
    async (_, { rejectWithValue }) => {
        try {
            const data = await apiRequest("/users/index.php")
            return extractList(data)
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const sendContactRequest = createAsyncThunk(
    "contacts/send",
    async (payload, { rejectWithValue }) => {
        try {
            return await apiRequest("/contacts/store.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const acceptContactRequest = createAsyncThunk(
    "contacts/accept",
    async (payload, { rejectWithValue }) => {
        try {
            return await apiRequest("/contacts/accept.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const contactsSlice = createSlice({
    name: "contacts",
    initialState: {
        items: [],
        status: "idle",
        error: null,
        allUsers: [],
        allUsersStatus: "idle",
        allUsersError: null,
        actionStatus: "idle",
        actionError: null,
    },
    reducers: {
        clearActionStatus(state) {
            state.actionStatus = "idle"
            state.actionError = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchContacts.pending, (state) => {
                state.status = "loading"
            })
            .addCase(fetchContacts.fulfilled, (state, action) => {
                state.status = "succeeded"
                state.items = action.payload
            })
            .addCase(fetchContacts.rejected, (state, action) => {
                state.status = "failed"
                state.error = action.payload
            })
            .addCase(fetchAllUsers.pending, (state) => {
                state.allUsersStatus = "loading"
            })
            .addCase(fetchAllUsers.fulfilled, (state, action) => {
                state.allUsersStatus = "succeeded"
                state.allUsers = action.payload
            })
            .addCase(fetchAllUsers.rejected, (state, action) => {
                state.allUsersStatus = "failed"
                state.allUsersError = action.payload
            })
            .addCase(sendContactRequest.pending, (state) => {
                state.actionStatus = "loading"
                state.actionError = null
            })
            .addCase(sendContactRequest.fulfilled, (state) => {
                state.actionStatus = "succeeded"
            })
            .addCase(sendContactRequest.rejected, (state, action) => {
                state.actionStatus = "failed"
                state.actionError = action.payload
            })
            .addCase(acceptContactRequest.fulfilled, (state) => {
                state.actionStatus = "succeeded"
            })
            .addCase(acceptContactRequest.rejected, (state, action) => {
                state.actionStatus = "failed"
                state.actionError = action.payload
            })
    },
})

export const { clearActionStatus } = contactsSlice.actions
export default contactsSlice.reducer

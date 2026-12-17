import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { apiRequest, extractList } from "../../services/api"

// Un seul thunk de listing, paramétré par une clé "target" (dashboard a besoin de
// plusieurs listes simultanées : inscriptions en cours/passées, événements organisés
// en cours/passés, en plus de la liste publique filtrée de /events). Chaque appel
// range son résultat sous state.lists[target] au lieu de s'écraser mutuellement.
export const fetchEvents = createAsyncThunk(
    "events/fetch",
    async ({ target = "list", filters = {} } = {}, { rejectWithValue }) => {
        try {
            const params = new URLSearchParams()
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== "") {
                    params.set(key, value)
                }
            })
            const query = params.toString()
            const data = await apiRequest(`/events/index.php${query ? `?${query}` : ""}`)
            return { target, items: extractList(data) }
        } catch (error) {
            return rejectWithValue({ target, message: error.message })
        }
    }
)

export const fetchEventDetail = createAsyncThunk(
    "events/fetchDetail",
    async (eventId, { rejectWithValue }) => {
        try {
            const data = await apiRequest(`/events/show.php?id=${eventId}`)
            // Vérifié en direct : /events/show.php renvoie {success, event:{...}, messages:[...]}
            // (contrairement à /events/index.php qui renvoie les événements à plat) — on aplatit
            // ici pour que le reste du code manipule un seul objet événement + ses messages.
            return { ...data.event, messages: data.messages ?? [] }
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const createEvent = createAsyncThunk(
    "events/create",
    async (payload, { rejectWithValue }) => {
        try {
            return await apiRequest("/events/store.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const updateEvent = createAsyncThunk(
    "events/update",
    async (payload, { rejectWithValue }) => {
        try {
            return await apiRequest("/events/update.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const registerForEvent = createAsyncThunk(
    "events/register",
    async (payload, { rejectWithValue }) => {
        try {
            return await apiRequest("/events/register.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const postEventMessage = createAsyncThunk(
    "events/postMessage",
    async (payload, { rejectWithValue }) => {
        try {
            return await apiRequest("/events/message.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const likeOrganizer = createAsyncThunk(
    "events/likeOrganizer",
    async (liked_user_id, { rejectWithValue }) => {
        try {
            return await apiRequest("/users/like.php", {
                method: "POST",
                body: JSON.stringify({ liked_user_id }),
            })
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const eventsSlice = createSlice({
    name: "events",
    initialState: {
        lists: {},
        detail: { item: null, status: "idle", error: null },
        saveStatus: "idle",
        saveError: null,
        registerStatus: "idle",
        registerError: null,
        messageStatus: "idle",
        messageError: null,
        likeStatus: "idle",
        likeError: null,
    },
    reducers: {
        clearSaveStatus(state) {
            state.saveStatus = "idle"
            state.saveError = null
        },
        clearRegisterStatus(state) {
            state.registerStatus = "idle"
            state.registerError = null
        },
        clearMessageStatus(state) {
            state.messageStatus = "idle"
            state.messageError = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchEvents.pending, (state, action) => {
                const target = action.meta.arg?.target ?? "list"
                state.lists[target] = { items: state.lists[target]?.items ?? [], status: "loading", error: null }
            })
            .addCase(fetchEvents.fulfilled, (state, action) => {
                const { target, items } = action.payload
                state.lists[target] = { items, status: "succeeded", error: null }
            })
            .addCase(fetchEvents.rejected, (state, action) => {
                const target = action.payload?.target ?? "list"
                state.lists[target] = {
                    items: state.lists[target]?.items ?? [],
                    status: "failed",
                    error: action.payload?.message,
                }
            })
            .addCase(fetchEventDetail.pending, (state) => {
                state.detail.status = "loading"
            })
            .addCase(fetchEventDetail.fulfilled, (state, action) => {
                state.detail.status = "succeeded"
                state.detail.item = action.payload
                state.detail.error = null
            })
            .addCase(fetchEventDetail.rejected, (state, action) => {
                state.detail.status = "failed"
                state.detail.error = action.payload
            })
            .addCase(createEvent.pending, (state) => {
                state.saveStatus = "loading"
                state.saveError = null
            })
            .addCase(createEvent.fulfilled, (state) => {
                state.saveStatus = "succeeded"
            })
            .addCase(createEvent.rejected, (state, action) => {
                state.saveStatus = "failed"
                state.saveError = action.payload
            })
            .addCase(updateEvent.pending, (state) => {
                state.saveStatus = "loading"
                state.saveError = null
            })
            .addCase(updateEvent.fulfilled, (state) => {
                state.saveStatus = "succeeded"
            })
            .addCase(updateEvent.rejected, (state, action) => {
                state.saveStatus = "failed"
                state.saveError = action.payload
            })
            .addCase(registerForEvent.pending, (state) => {
                state.registerStatus = "loading"
                state.registerError = null
            })
            .addCase(registerForEvent.fulfilled, (state) => {
                state.registerStatus = "succeeded"
            })
            .addCase(registerForEvent.rejected, (state, action) => {
                state.registerStatus = "failed"
                state.registerError = action.payload
            })
            .addCase(postEventMessage.pending, (state) => {
                state.messageStatus = "loading"
                state.messageError = null
            })
            .addCase(postEventMessage.fulfilled, (state) => {
                state.messageStatus = "succeeded"
            })
            .addCase(postEventMessage.rejected, (state, action) => {
                state.messageStatus = "failed"
                state.messageError = action.payload
            })
            .addCase(likeOrganizer.pending, (state) => {
                state.likeStatus = "loading"
                state.likeError = null
            })
            .addCase(likeOrganizer.fulfilled, (state) => {
                state.likeStatus = "succeeded"
            })
            .addCase(likeOrganizer.rejected, (state, action) => {
                state.likeStatus = "failed"
                state.likeError = action.payload
            })
    },
})

export const { clearSaveStatus, clearRegisterStatus, clearMessageStatus } = eventsSlice.actions
export default eventsSlice.reducer

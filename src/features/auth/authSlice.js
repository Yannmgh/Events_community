import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { apiRequest, setToken, getToken } from "../../services/api"

const USER_KEY = "ch_user"

function loadStoredUser() {
    try {
        const raw = localStorage.getItem(USER_KEY)
        return raw ? JSON.parse(raw) : null
    } catch {
        return null
    }
}

function persistUser(user) {
    if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user))
    } else {
        localStorage.removeItem(USER_KEY)
    }
}

// La doc API ne précise pas le nom exact du champ token dans la réponse de login ;
// on reste tolérant tant que ce n'est pas vérifié en direct.
function extractToken(data) {
    return data?.token ?? data?.auth_token ?? data?.accessToken ?? null
}

function extractUser(data) {
    return data?.user ?? data
}

export const registerUser = createAsyncThunk(
    "auth/register",
    async (payload, { rejectWithValue }) => {
        try {
            const data = await apiRequest("/auth/register.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
            // L'inscription renvoie directement un token (vérifié en direct) :
            // on connecte l'utilisateur sans lui redemander ses identifiants.
            const { password: _password, ...payloadWithoutPassword } = payload
            const token = extractToken(data)
            const user = { ...payloadWithoutPassword, ...extractUser(data) }
            setToken(token)
            persistUser(user)
            return { user, token }
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const loginUser = createAsyncThunk(
    "auth/login",
    async (payload, { rejectWithValue }) => {
        try {
            const data = await apiRequest("/auth/login.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
            const token = extractToken(data)
            const user = extractUser(data)
            setToken(token)
            persistUser(user)
            return { user, token }
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const logoutUser = createAsyncThunk("auth/logout", async () => {
    try {
        await apiRequest("/auth/logout.php", { method: "POST" })
    } catch {
        // on déconnecte localement même si l'appel échoue
    }
    setToken(null)
    persistUser(null)
})

export const fetchMe = createAsyncThunk(
    "auth/fetchMe",
    async (_, { rejectWithValue }) => {
        try {
            const data = await apiRequest("/users/me.php")
            const user = extractUser(data)
            persistUser(user)
            return user
        } catch (error) {
            // On ne déconnecte localement que si le token est réellement invalide (401) :
            // une panne réseau/serveur passagère ne doit pas effacer la session de l'utilisateur
            // (vérifié en direct : un simple aléa de disponibilité de l'API suffisait sinon à
            // vider le token en pleine navigation).
            return rejectWithValue({ message: error.message, status: error.status })
        }
    }
)

export const updateProfile = createAsyncThunk(
    "auth/updateProfile",
    async (payload, { rejectWithValue }) => {
        try {
            const data = await apiRequest("/users/update.php", {
                method: "POST",
                body: JSON.stringify(payload),
            })
            return extractUser(data)
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const initialState = {
    user: loadStoredUser(),
    token: getToken(),
    status: "idle",
    error: null,
    registerStatus: "idle",
    registerError: null,
    updateStatus: "idle",
    updateError: null,
}

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        clearAuthError(state) {
            state.error = null
            state.registerError = null
        },
        clearUpdateStatus(state) {
            state.updateStatus = "idle"
            state.updateError = null
        },
        patchUser(state, action) {
            state.user = { ...state.user, ...action.payload }
            persistUser(state.user)
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(registerUser.pending, (state) => {
                state.registerStatus = "loading"
                state.registerError = null
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.registerStatus = "succeeded"
                state.user = action.payload.user
                state.token = action.payload.token
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.registerStatus = "failed"
                state.registerError = action.payload
            })
            .addCase(loginUser.pending, (state) => {
                state.status = "loading"
                state.error = null
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.status = "succeeded"
                state.user = action.payload.user
                state.token = action.payload.token
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.status = "failed"
                state.error = action.payload
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null
                state.token = null
                state.status = "idle"
            })
            .addCase(fetchMe.fulfilled, (state, action) => {
                state.user = action.payload
            })
            .addCase(fetchMe.rejected, (state, action) => {
                if (action.payload?.status === 401) {
                    state.user = null
                    state.token = null
                    setToken(null)
                    persistUser(null)
                }
            })
            .addCase(updateProfile.pending, (state) => {
                state.updateStatus = "loading"
                state.updateError = null
            })
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.updateStatus = "succeeded"
                state.user = { ...state.user, ...action.payload }
                persistUser(state.user)
            })
            .addCase(updateProfile.rejected, (state, action) => {
                state.updateStatus = "failed"
                state.updateError = action.payload
            })
    },
})

export const { clearAuthError, clearUpdateStatus, patchUser } = authSlice.actions
export default authSlice.reducer

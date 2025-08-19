import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";


// GET USERS DATA FROM DATABASE
export const get_user = createAsyncThunk(
    'user/get_user',
    async ({ perPage, page, searchValue }, { rejectWithValue, fulfillWithValue }) => {

        try {

            // userReducer.js
            const { data } = await api.get(`/dashboard/users/user-get?page=${page}&searchValue=${searchValue}&perPage=${perPage}`, { withCredentials: true })
            // console.log(data)
            return fulfillWithValue(data)
        } catch (error) {
            // console.log(error.response.data)
            return rejectWithValue(error.response.data)
        }
    }
)
// End Method 



// HOSPITAL EDIT PAGE
export const user_detail = createAsyncThunk(
    'user/user_detail',
    async (Id, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data } = await api.get(
                `/dashboard/users/user-detail/${Id}`,
                { withCredentials: true }
            );
            return fulfillWithValue(data);
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);
// End Method 


// UPDATE HOSPITAL
export const update_user = createAsyncThunk(
    'user/update_user',
    async ({ Id, data }, { rejectWithValue, fulfillWithValue }) => {
        try {
            const { data: resp } = await api.put(
                `/dashboard/users/edit/${Id}`,
                data,
                { withCredentials: true }
            );
            return fulfillWithValue(resp);
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);
// End Method 




export const userReducer = createSlice({
    name: 'user',
    initialState: {
        successMessage: '',
        errorMessage: '',
        totalUser: 0,
        user: {},
        myUsers: [],
        loader: false,
        error: null,
        fetching: false,
        creating: false,
        updating: false,
        deletingId: null,
    },
    reducers: {

        messageClear: (state) => {
            state.errorMessage = "";
            state.successMessage = "";
        }

    },
    extraReducers: (builder) => {
        builder

            .addCase(get_user.pending, (state) => {
                state.fetching = true;
                // state.error = null;
            })

            .addCase(get_user.fulfilled, (state, { payload }) => {
                state.myUsers = payload.users;
                state.totalUser = payload.totalUser;
            })

            .addCase(get_user.rejected, (state, payload) => {
                state.loader = false;
                state.error = payload.error.message;
            })


            // ── user_detail By ID ──────────────────────────────────────────────────
            .addCase(user_detail.pending, (state) => {
                state.loader = true;
                state.user = {};
                state.errorMessage = "";
            })
            .addCase(user_detail.fulfilled, (state, { payload }) => {
                state.loader = false;
                state.user = payload.user;
            })
            .addCase(user_detail.rejected, (state, action) => {
                state.loader = false;
                state.errorMessage = action.payload?.error || "Failed to fetch user";
            })


            // ── user_update ──────────────────────────────────────────────────
            .addCase(update_user.pending, (state) => {
                state.updating = true;
            })
            .addCase(update_user.fulfilled, (state, { payload }) => {
                state.updating = false;
                state.successMessage = payload.message;
                state.myUsers = state.myUsers.map(u => 
                    u.id === payload.user.id ? { ...u, status: payload.user.status } : u
                );
            })
            .addCase(update_user.rejected, (state, { payload }) => {
                state.updating = false;
                state.errorMessage = payload.error;
            })





    }

})
export const { messageClear } = userReducer.actions
export default userReducer.reducer
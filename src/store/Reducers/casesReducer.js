
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

// GET CASES DATA FROM DATABASE
export const get_cases = createAsyncThunk(
    'cases/get_cases',
    async ({ perPage, page, searchValue }, { rejectWithValue }) => {
        try {
            const { data } = await api.get(
                `/dashboard/cases/cases-get?page=${page}&searchValue=${searchValue}&perPage=${perPage}`,
                { withCredentials: true }
            );
            return data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
)
// End Method 



// CREATE CASES INTO DATABASE
export const create_cases = createAsyncThunk(
    "cases/create_cases",
    async ({ office_id, level, received_at, status }, { rejectWithValue }) => {
        try {
            const { data } = await api.post(
                "/dashboard/cases/create",
                { office_id, level, received_at, status },
                { withCredentials: true }
            );
            return data;  // { message, case, caseResponse }
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);
// End Method 


// CASE EDIT PAGE
export const cases_detail = createAsyncThunk(
    "cases/cases_detail",
    async (Id, { rejectWithValue }) => {
        try {
            const { data } = await api.get(`/dashboard/cases/cases-detail/${Id}`, {
                withCredentials: true,
            });
            return data.case; // return the case object
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

// CASE EDIT PAGE
// src/store/Reducers/casesReducer.js
// src/store/Reducers/casesReducer.js
export const update_case = createAsyncThunk(
  'cases/update_case',
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/dashboard/cases/cases/${id}`, payload, { withCredentials: true });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);



// End Method 



// DELETE CASE
export const delete_cases = createAsyncThunk(
    "cases/delete_cases",
    async (Id, { rejectWithValue }) => {
        try {
            const { data } = await api.delete(`/dashboard/cases/delete/${Id}`, {
                withCredentials: true,
            });
            return { ...data, deletedId: Id }; // include Id so we can filter
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);



export const casesReducer = createSlice({
    name: 'cases',
    initialState: {
        successMessage: '',
        errorMessage: '',
        totalCase: 0,
        case: {},
        myCases: [],
        cases: [],
        loading: false,
        pagination: null,
        kpis: { rt10Count: 0, rt60Count: 0 },
        error: null,
        loader: false,
        case: {},
        fetching: false,
        creating: false,
        updating: false,
        deletingId: null,
    },
    reducers: {

        messageClear: (state) => {
            state.errorMessage = "";
            state.successMessage = "";
            state.error = null;
        },
        resetFetching: (state) => {
            state.fetching = false; // Add this new reducer
        }

    },
    extraReducers: (builder) => {
        builder

            .addCase(get_cases.pending, state => {
                state.loading = true;
            })
            .addCase(get_cases.fulfilled, (state, { payload }) => {
                state.loading = false;
                state.cases = payload.cases;
                state.pagination = payload.pagination;
                state.kpis = payload.kpis;
            })
            .addCase(get_cases.rejected, (state, { payload }) => {
                state.loading = false;
                state.error = payload.error || payload;
            })


            // CREATE CASES INTO DATABASE
            .addCase(create_cases.pending, state => {
                state.creating = true;
            })
            .addCase(create_cases.fulfilled, (state, { payload }) => {
                state.creating = false;
                state.successMessage = payload.message;
            })
            .addCase(create_cases.rejected, (state, { payload }) => {
                state.creating = false;
                state.errorMessage = payload.error || payload;
            })


            // ── case_detail By ID ──────────────────────────────────────────────────
            // ── case_detail By ID ──────────────────────────────────────────────────
            .addCase(cases_detail.pending, (state) => {
                state.loader = true;
                state.case = {};
                state.errorMessage = "";
            })
            .addCase(cases_detail.fulfilled, (state, { payload }) => {
                state.loader = false;
                state.case = payload;
            })
            .addCase(cases_detail.rejected, (state, { payload }) => {
                state.loader = false;
                state.errorMessage = payload.error || payload;
            })
            // inside extraReducers builder
            // inside extraReducers builder
            .addCase(update_case.pending, state => {
                state.updating = true;
                state.error = null;
            })
            .addCase(update_case.fulfilled, (state, { payload }) => {
                state.updating = false;
                state.successMessage = payload?.message || 'Updated';
                const updated = payload?.case;
                if (updated && state.cases) {
                    state.cases = state.cases.map(c => (c.id === updated.id ? { ...c, ...updated } : c));
                }
            })
            .addCase(update_case.rejected, (state, { payload }) => {
                state.updating = false;
                state.error = payload;
            });





    }

})
export const { messageClear, resetFetching } = casesReducer.actions
export default casesReducer.reducer
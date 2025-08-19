import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

// GET ALERTS DATA FROM DATABASE
// src/store/Reducers/alertReducer.js (thunk)
export const get_alerts = createAsyncThunk(
  "alert/get_alerts",
  async (_args = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/dashboard/alerts/alerts-get`, { withCredentials: true });
      return data; // { totalAlerts, breakdown }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// End Method 


// 3️⃣ Create thunk
// src/store/Reducers/alertReducer.js (or where your thunks live)
export const update_alerts = createAsyncThunk(
  'alert/update_alerts',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.put('/dashboard/alerts/alerts-update', payload, { withCredentials: true });
      return data; // expected { totalAlerts, breakdown }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);



export const alertReducer = createSlice({
  name: 'alert',
  initialState: {
    successMessage: '',
    errorMessage: '',
    list: [],
    totalAlerts: 0,
    loading: false,
    error: null,
    pagination: null,
    error: null,
    fetching: false,
    creating: false,
    updating: false,
    deletingId: null,
    severities: [],
    severitiesLoading: false,
    severitiesError: null,
  },
  reducers: {

    messageClear: (state) => {
      state.errorMessage = "";
      state.successMessage = "";
    },
    resetFetching: (state) => {
      state.fetching = false;
    }

  },
  extraReducers: (builder) => {
    builder

      // ── get_alerts ─────────────────────────────
      .addCase(get_alerts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // inside createSlice.extraReducers
      .addCase(get_alerts.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.list = Array.isArray(payload?.breakdown) ? payload.breakdown : [];
        state.totalAlerts = Number(payload?.totalAlerts ?? 0);
        state.pagination = null; // not used for aggregate
      })


      .addCase(get_alerts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to fetch alerts";
      })


      // inside extraReducers builder
      .addCase(update_alerts.pending, (state) => {
        state.loading = true; // or a separate updating flag if you prefer
        state.error = null;
      })
      .addCase(update_alerts.fulfilled, (state, { payload }) => {
        state.loading = false;
        // payload: { totalAlerts, breakdown }
        state.totalAlerts = Number(payload?.totalAlerts ?? 0);
        // turn breakdown into the list expected by the component (I used `list` earlier for alerts; adjust if your slice uses a different property)
        state.list = Array.isArray(payload?.breakdown) ? payload.breakdown : [];
      })
      .addCase(update_alerts.rejected, (state, { payload, error }) => {
        state.loading = false;
        state.error = payload || error?.message;
      });



  }

})
export const { messageClear, resetFetching } = alertReducer.actions
export default alertReducer.reducer
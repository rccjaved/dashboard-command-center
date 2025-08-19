// src/store/Reducers/teamEventsReducer.js
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";


export const get_team_metrics = createAsyncThunk(
  'teamEvents/get_team_metrics',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/dashboard/team-events/team-metrics', { withCredentials: true });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);



// add near other thunks
export const update_team_metrics = createAsyncThunk(
  'teamEvents/update_team_metrics',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.put('/dashboard/team-events/team-metrics', payload, { withCredentials: true });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);






export const teamEventsSlice = createSlice({
  name: 'teamEvents',
  initialState: {
    loading: false,
    error: null,
    totalTeams: 0,

    recoveryCount: 0,
    recoveryPct: 0,
    recoveryChange: 0,
    monthlyRecovery: [],

    reworkCount: 0,
    reworkPct: 0,
    reworkChange: 0,
    monthlyRework: [],

    rejectionCount: 0,
    rejectionPct: 0,
    rejectionChange: 0,
    monthlyRejection: []
  },
  reducers: {
    clearMessage(state) { state.successMessage = ''; state.error = null; state.errorMessage = ""; }
  },
  extraReducers: builder => {
    builder

      .addCase(get_team_metrics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(get_team_metrics.fulfilled, (state, { payload }) => {
        state.loading = false;
        // map payload defensively
        state.totalTeams = Number(payload?.totalTeams ?? 0);

        state.recoveryCount = Number(payload?.recoveryCount ?? 0);
        state.recoveryPct = Number(payload?.recoveryPct ?? 0);
        state.recoveryChange = Number(payload?.recoveryChange ?? 0);
        state.monthlyRecovery = Array.isArray(payload?.monthlyRecovery) ? payload.monthlyRecovery : [];

        state.reworkCount = Number(payload?.reworkCount ?? 0);
        state.reworkPct = Number(payload?.reworkPct ?? 0);
        state.reworkChange = Number(payload?.reworkChange ?? 0);
        state.monthlyRework = Array.isArray(payload?.monthlyRework) ? payload.monthlyRework : [];

        state.rejectionCount = Number(payload?.rejectionCount ?? 0);
        state.rejectionPct = Number(payload?.rejectionPct ?? 0);
        state.rejectionChange = Number(payload?.rejectionChange ?? 0);
        state.monthlyRejection = Array.isArray(payload?.monthlyRejection) ? payload.monthlyRejection : [];
      })
      .addCase(get_team_metrics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message;
      })


      // inside builder
      .addCase(update_team_metrics.pending, (state) => {
        state.loading = true;          // or use a separate updating flag
        state.error = null;
      })
      .addCase(update_team_metrics.fulfilled, (state, { payload }) => {
        state.loading = false;
        // copy payload fields into state
        state.totalTeams = Number(payload?.totalTeams ?? 0);

        state.recoveryCount = Number(payload?.recoveryCount ?? 0);
        state.recoveryPct = Number(payload?.recoveryPct ?? 0);
        state.recoveryChange = Number(payload?.recoveryChange ?? 0);
        state.monthlyRecovery = Array.isArray(payload?.monthlyRecovery) ? payload.monthlyRecovery : [];

        state.reworkCount = Number(payload?.reworkCount ?? 0);
        state.reworkPct = Number(payload?.reworkPct ?? 0);
        state.reworkChange = Number(payload?.reworkChange ?? 0);
        state.monthlyRework = Array.isArray(payload?.monthlyRework) ? payload.monthlyRework : [];

        state.rejectionCount = Number(payload?.rejectionCount ?? 0);
        state.rejectionPct = Number(payload?.rejectionPct ?? 0);
        state.rejectionChange = Number(payload?.rejectionChange ?? 0);
        state.monthlyRejection = Array.isArray(payload?.monthlyRejection) ? payload.monthlyRejection : [];
      })
      .addCase(update_team_metrics.rejected, (state, { payload, error }) => {
        state.loading = false;
        state.error = payload || error?.message;
      });

  }
});

export const { clearMessage } = teamEventsSlice.actions;
export default teamEventsSlice.reducer;

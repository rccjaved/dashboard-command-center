import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";



export const get_pending_report = createAsyncThunk(
  'pendingEvents/get_pending_report',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/dashboard/pending/pending-report', { withCredentials: true });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);


// add near other thunks
export const update_pending_report = createAsyncThunk(
  'pendingEvents/update_pending_report',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.put('/dashboard/pending/pending-report', payload, { withCredentials: true });
      return data; // expected full payload returned from server
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);



export const pendingEventsSlice = createSlice({
  name: 'pendingEvents',
  initialState: {
    loading: false,
    error: null,
    totalPending: 0,
    firstTime: 0,
    monthlyFirstTime: [],
    repeat: 0,
    monthlyRepeat: []
  },
  reducers: {
    clearPendingError(state) {
      state.error = null;
    },

    clearSuccessMessage(state) {
      state.successMessage = null;
    }
  },
  extraReducers: builder => {
    builder

      .addCase(get_pending_report.pending, (state) => {
        state.loading = true; state.error = null;
      })
      .addCase(get_pending_report.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.totalPending = Number(payload?.totalPending ?? 0);
        state.firstTime = Number(payload?.firstTime ?? 0);
        state.monthlyFirstTime = Array.isArray(payload?.monthlyFirstTime) ? payload.monthlyFirstTime : [];
        state.repeat = Number(payload?.repeat ?? 0);
        state.monthlyRepeat = Array.isArray(payload?.monthlyRepeat) ? payload.monthlyRepeat : [];
      })
      .addCase(get_pending_report.rejected, (state, { payload, error }) => {
        state.loading = false;
        state.error = payload || error?.message;
      })


      // update pending report handlers
    .addCase(update_pending_report.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(update_pending_report.fulfilled, (state, { payload }) => {
      state.loading = false;
      state.totalPending = Number(payload?.totalPending ?? 0);
      state.firstTime = Number(payload?.firstTime ?? 0);
      state.monthlyFirstTime = Array.isArray(payload?.monthlyFirstTime) ? payload.monthlyFirstTime : [];
      state.repeat = Number(payload?.repeat ?? 0);
      state.monthlyRepeat = Array.isArray(payload?.monthlyRepeat) ? payload.monthlyRepeat : [];
    })
    
    .addCase(update_pending_report.rejected, (state, { payload, error }) => {
      state.loading = false;
      state.error = payload || error?.message;
    });


  }
});

export const { clearPendingError, clearSuccessMessage } = pendingEventsSlice.actions;
export default pendingEventsSlice.reducer;

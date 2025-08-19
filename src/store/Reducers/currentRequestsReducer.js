import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

// src/store/Reducers/currentRequestsReducer.js
export const get_current_requests = createAsyncThunk(
  'dashboard/current/get_current_requests',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/dashboard/current/get_current_requests', { withCredentials: true });
      return data; // expected { totalCurrent, byLevel: [{ level, count, monthly: [{month,count}, ...] }, ...] }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);


export const update_current_requests = createAsyncThunk(
  'dashboard/current/update_current_requests',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.put('/dashboard/current/update_current_requests', payload, { withCredentials: true });
      return data; // expected { totalCurrent, byLevel }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);


export const currentRequestReducer = createSlice({
  name: 'currentRequests',
  initialState: {
    loading: false,
    error: null,
    totalCurrent: 0,
    byLevel: []
  },
  reducers: {
    clearCurrentError(state) {
      state.error = null;
    }
  },
  extraReducers: builder => {
    builder
      .addCase(get_current_requests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(get_current_requests.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.totalCurrent = Number(payload?.totalCurrent ?? 0);
        state.byLevel = Array.isArray(payload?.byLevel) ? payload.byLevel : [];
      })
      .addCase(get_current_requests.rejected, (state, { payload, error }) => {
        state.loading = false;
        state.error = payload || error?.message;
      })


      .addCase(update_current_requests.pending, (state) => {
        state.loading = true;         // reuse loading or have separate updateLoading if preferred
        state.error = null;
      })
      .addCase(update_current_requests.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.totalCurrent = Number(payload?.totalCurrent ?? 0);
        state.byLevel = Array.isArray(payload?.byLevel) ? payload.byLevel : [];
      })
      .addCase(update_current_requests.rejected, (state, { payload, error }) => {
        state.loading = false;
        state.error = payload || error?.message;
      });
  }
});

export const { clearCurrentError } = currentRequestReducer.actions;
export default currentRequestReducer.reducer;

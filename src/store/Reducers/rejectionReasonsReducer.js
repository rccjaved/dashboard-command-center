// src/store/Reducers/caseRejectionsReducer.js
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

// 1️⃣ List (with optional pagination & search)
export const fetchRejectionReasons = createAsyncThunk(
  "reasons/fetchList",
  async ({ page = 1, perPage = 10, search = "" } = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get(
        `/dashboard/rejections/reasons/list?page=${page}&perPage=${perPage}&search=${encodeURIComponent(search)}`,
        { withCredentials: true }
      );
      return data; // { reasons: [...], pagination: {...} }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// 2️⃣ Detail
export const fetchReason = createAsyncThunk(
  "reasons/fetchOne",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/dashboard/rejections/reasons/${id}`, { withCredentials: true });
      return data.reason;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// 3️⃣ Create
export const createReason = createAsyncThunk(
  "reasons/create",
  async ({ name, category }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(
        "/dashboard/rejections/reasons",
        { name, category },
        { withCredentials: true }
      );
      return data; // { reason, message }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// 4️⃣ Update
export const updateReason = createAsyncThunk(
  "reasons/update",
  async ({ id, name, category }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(
        `/dashboard/rejections/reasons/${id}`,
        { name, category },
        { withCredentials: true }
      );
      return data; // { reason, message }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// 5️⃣ Delete
export const deleteReason = createAsyncThunk(
  "reasons/delete",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/dashboard/rejections/reasons/${id}`, { withCredentials: true });
      return { id, message: data.message };
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);


export const rejectionReasonsSlice = createSlice({
  name: "rejectionReasons",
  initialState: {
    list: [],
    pagination: null,
    current: null,
    loading: false,
    error: null,
    creating: false,
    updating: false,
    deletingId: null,
    successMessage: null,
  },
  reducers: {

    messageClear: (state) => {
      state.successMessage = null;
      state.error = null;
    },
    clearRejectionsError(state) {
      state.error = null;
    },
    clearCurrentReason: (state) => {  // Add this new action
      state.current = null;
    },
  },
  extraReducers: (builder) => {
    builder

      // list
    .addCase(fetchRejectionReasons.pending, state => { state.loading = true; state.error = null; })
    .addCase(fetchRejectionReasons.fulfilled, (state, { payload }) => {
      state.loading = false;
      state.list = payload.reasons;
      state.pagination = payload.pagination;
    })
    .addCase(fetchRejectionReasons.rejected, (state, { payload }) => {
      state.loading = false; state.error = payload;
    })
    // detail
    .addCase(fetchReason.pending, state => { state.loading = true; state.current = null; })
    .addCase(fetchReason.fulfilled, (state, { payload }) => {
      state.loading = false; state.current = payload;
    })
    .addCase(fetchReason.rejected, (state, { payload }) => {
      state.loading = false; state.error = payload;
    })
    // create
    .addCase(createReason.pending, state => { state.creating = true; })
    .addCase(createReason.fulfilled, (state, { payload }) => {
      state.creating = false;
      state.list.unshift(payload.reason);
      state.successMessage = payload.message;
    })
    .addCase(createReason.rejected, (state, { payload }) => {
      state.creating = false; state.error = payload;
    })
    // update
    .addCase(updateReason.pending, state => { state.updating = true; })
    .addCase(updateReason.fulfilled, (state, { payload }) => {
      state.updating = false;
      const idx = state.list.findIndex(r => r.id === payload.reason.id);
      if (idx > -1) state.list[idx] = payload.reason;
      state.current = payload.reason;
      state.successMessage = payload.message;
    })
    .addCase(updateReason.rejected, (state, { payload }) => {
      state.updating = false; state.error = payload;
    })
    // delete
    .addCase(deleteReason.pending, (state, { meta }) => {
      state.deletingId = meta.arg;
    })
    .addCase(deleteReason.fulfilled, (state, { payload }) => {
      state.list = state.list.filter(r => r.id !== payload.id);
      state.deletingId = null;
      state.successMessage = payload.message;
    })
    .addCase(deleteReason.rejected, (state, { payload }) => {
      state.deletingId = null; state.error = payload;
    });
  },
});

export const { messageClear, clearRejectionsError, clearCurrentReason  } = rejectionReasonsSlice.actions;
export default rejectionReasonsSlice.reducer;

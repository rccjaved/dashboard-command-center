// src/store/Reducers/caseRejectionsReducer.js
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";


// src/store/Reducers/caseRejectionsReducer.js
export const get_all_rejections = createAsyncThunk(
  'caseRejections/get_all_rejections',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/dashboard/rejections/cases-rejections`, { withCredentials: true });
      // API returns { totalRejected, breakdown } — return the whole payload
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);




// src/store/Reducers/caseRejectionsReducer.js (add near get_all_rejections)
export const update_case_rejections = createAsyncThunk(
  'caseRejections/update_case_rejections',
  async ({ totalRejected, breakdown }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(
        '/dashboard/rejections/cases-rejections',
        { totalRejected, breakdown },
        { withCredentials: true }
      );
      return data; // expected { totalRejected, breakdown }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);



const caseRejectionsSlice = createSlice({
  name: "caseRejections",
  initialState: {
    list: [],
    totalRejected: 0,
    loading: false,
    error: null,
    pagination: null
  },
  reducers: {

    messageClear: (state) => {
      state.errorMessage = "";
      state.successMessage = "";
      state.error = null;
    },

    clearRejectionsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(get_all_rejections.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(get_all_rejections.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.totalRejected = payload?.totalRejected ?? 0;
        state.list = Array.isArray(payload?.breakdown) ? payload.breakdown : [];
      })
      .addCase(get_all_rejections.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      })


      // detail
      // add to builder in extraReducers
      .addCase(update_case_rejections.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(update_case_rejections.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.totalRejected = Number(payload?.totalRejected ?? 0);
        state.list = Array.isArray(payload?.breakdown) ? payload.breakdown : [];
      })
      .addCase(update_case_rejections.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      });

  },
});

export const { messageClear, clearRejectionsError } = caseRejectionsSlice.actions;
export default caseRejectionsSlice.reducer;

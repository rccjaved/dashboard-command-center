// src/store/Reducers/systemEventsReducer.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/api";


export const get_medicalcareunit = createAsyncThunk(
  'systemEvents/get_medicalcareunit',
  async (_, { rejectWithValue }) => {
    try {
      // adjust URL to match how your router is mounted; example below assumes:
      // router path: /dashboard/systems/medical-care-unit or /dashboard/system/medical-care-unit
      const { data } = await api.get('/dashboard/systems/medical-care-unit', { withCredentials: true });
      return data; // { ascPercentage, breakdown }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);


// src/store/Reducers/systemEventsReducer.js (add)
export const update_medicalcareunit = createAsyncThunk(
  'systemEvents/update_medicalcareunit',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.put('/dashboard/systems/medical-care-unit', payload, { withCredentials: true });
      return data; // expected: { ascPercentage, breakdown }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);


export const systemEventsSlice = createSlice({
  name: "systemEvents",
  initialState: {
    list: [],
    current: null,
    pagination: null,
    loading: false,
    error: null,
    updating: false,
    successMessage: "",
    medical: { ascPercentage: '0.0', breakdown: [] },
    medicalLoading: false,
    medicalError: null,

  },
  reducers: {
    messageClear: (state) => {
      state.errorMessage = "";
      state.successMessage = "";
    },
    resetFetching: (state) => {
      state.fetching = false; // Add this new reducer
    }
  },
  extraReducers: builder =>
    builder
      


      .addCase(get_medicalcareunit.pending, (state) => {
        state.medicalLoading = true;
        state.medicalError = null;
      })
      .addCase(get_medicalcareunit.fulfilled, (state, { payload }) => {
        state.medicalLoading = false;
        state.medicalError = null;
        state.medical = {
          ascPercentage: payload?.ascPercentage ?? '0.0',
          breakdown: Array.isArray(payload?.breakdown) ? payload.breakdown : []
        };
      })
      .addCase(get_medicalcareunit.rejected, (state, action) => {
        state.medicalLoading = false;
        state.medicalError = action.payload || action.error?.message;
      })


      // get one
      // inside extraReducers builder
    .addCase(update_medicalcareunit.pending, (state) => {
      state.medicalLoading = true;
      state.medicalError = null;
    })
    .addCase(update_medicalcareunit.fulfilled, (state, { payload }) => {
      state.medicalLoading = false;
      state.medical = {
        ascPercentage: String(payload?.ascPercentage ?? '0.0'),
        breakdown: Array.isArray(payload?.breakdown) ? payload.breakdown : []
      };
    })
    .addCase(update_medicalcareunit.rejected, (state, { payload, error }) => {
      state.medicalLoading = false;
      state.medicalError = payload || error?.message;
    })

});


export const { messageClear, resetFetching } = systemEventsSlice.actions
export default systemEventsSlice.reducer

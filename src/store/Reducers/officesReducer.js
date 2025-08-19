import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

// GET CASES DATA FROM DATABASE
export const get_offices = createAsyncThunk(
  "offices/get_offices",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/dashboard/offices/list", {
        withCredentials: true,
      });
      // data = { offices: [...] }
      return data.offices;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);
// End Method 


export const get_regions = createAsyncThunk(
  "offices/get_regions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/dashboard/offices/list-regions", {
        withCredentials: true,
      });
      return data.regions;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);


export const get_office = createAsyncThunk(
  "offices/get_office",
  async ({ page, perPage, searchValue }, { rejectWithValue }) => {
    try {
      const { data } = await api.get(
        `/dashboard/offices/get-offices?page=${page}&searchValue=${searchValue}&perPage=${perPage}`,
        { withCredentials: true }
      );
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);


// 2️⃣ create
export const create_office = createAsyncThunk(
  "offices/create_office",
  async ({ region_id, name, address, lat, lng }, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/dashboard/offices/create-offices", {
        region_id, name, address, lat, lng
      }, { withCredentials: true });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);


export const get_single_office = createAsyncThunk(
  "offices/get_single_office",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/dashboard/offices/office-detail/${id}`, {
        withCredentials: true,
      });
      return data.office;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// 3️⃣ update
export const update_office = createAsyncThunk(
  "offices/update_office",
  async ({ id, ...rest }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/dashboard/offices/office-update/${id}`, rest, {
        withCredentials: true
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// 4️⃣ delete
export const delete_office = createAsyncThunk(
  "offices/delete_office",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/dashboard/offices/office-delete/${id}`, {
        withCredentials: true
      });
      return { id, message: data.message };
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);




export const officesReducer = createSlice({
  name: 'offices',
  initialState: {
    successMessage: '',
    errorMessage: '',
    list: [],
    loading: false,
    pagination: null,
    error: null,
    fetching: false,
    creating: false,
    updating: false,
    deletingId: null,
    currentOffice: null,
    loadingSingle: false,
    regions: [],       
    regionsLoading: false,
    regionsError: null,
  },
  reducers: {

    messageClear: (state) => {
      state.errorMessage = "";
      state.successMessage = "";
    },


  },
  extraReducers: (builder) => {
    builder
      //get offices in cases
      .addCase(get_offices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(get_offices.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.list = payload;
      })
      .addCase(get_offices.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      })


      .addCase(get_regions.pending, state => {
        state.regionsLoading = true;
        state.regionsError = null;
      })
      .addCase(get_regions.fulfilled, (state, { payload }) => {
        state.regionsLoading = false;
        state.regions = payload;
      })
      .addCase(get_regions.rejected, (state, { payload }) => {
        state.regionsLoading = false;
        state.regionsError = payload;
      })

      // get_offices in Table
      .addCase(get_office.pending, state => { state.loading = true; state.error = null; })
      .addCase(get_office.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.list = payload.offices;
        state.pagination = payload.pagination;
      })
      .addCase(get_office.rejected, (state, { payload }) => {
        state.loading = false; state.error = payload;
      })

      // create_office
      .addCase(create_office.pending, state => { state.creating = true; })
      .addCase(create_office.fulfilled, (state, { payload }) => {
        state.creating = false;
        // state.list.unshift(payload.office);
        state.successMessage = payload.message;
      })
      .addCase(create_office.rejected, (state, { payload }) => {
        state.creating = false; state.error = payload;
      })

      .addCase(get_single_office.pending, (state) => {
        state.loadingSingle = true;
        state.currentOffice = null;
      })
      .addCase(get_single_office.fulfilled, (state, { payload }) => {
        state.loadingSingle = false;
        state.currentOffice = payload;
      })
      .addCase(get_single_office.rejected, (state, { payload }) => {
        state.loadingSingle = false;
        state.error = payload;
      })

      // update_office
      .addCase(update_office.pending, state => { state.updating = true; })
      // Update this case
      .addCase(update_office.fulfilled, (state, { payload }) => {
        state.updating = false;
        // Instead of updating the list directly, just set success message
        state.successMessage = payload.message;
        // Clear currentOffice to force reload
        state.currentOffice = null;
      })
      .addCase(update_office.rejected, (state, { payload }) => {
        state.updating = false; state.error = payload;
      })

      // delete_office
      .addCase(delete_office.pending, (state, { meta }) => {
        state.deletingId = meta.arg;
      })
      .addCase(delete_office.fulfilled, (state, { payload }) => {
        state.list = state.list.filter(o => o.id !== payload.id);
        state.deletingId = null;
        state.successMessage = payload.message;
      })
      .addCase(delete_office.rejected, (state, { payload }) => {
        state.deletingId = null;
        state.error = payload;
      })



  }

})
export const { messageClear } = officesReducer.actions
export default officesReducer.reducer
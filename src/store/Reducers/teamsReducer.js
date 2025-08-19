import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/api";

export const get_teamss  = createAsyncThunk(
  "team/get_teamss ",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/dashboard/teams/get_teamss", { withCredentials: true });
      return data.teams;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// 1️⃣ Fetch paginated teams
export const get_teams = createAsyncThunk(
  "teams/get_teams",
  async ({ page, perPage, searchValue }, { rejectWithValue }) => {
    try {
      const { data } = await api.get(
        `/dashboard/teams?` +
        `page=${page}&perPage=${perPage}&searchValue=${encodeURIComponent(searchValue)}`,
        { withCredentials: true }
      );
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// 2️⃣ Create a team
export const create_team = createAsyncThunk(
  "teams/create_team",
  async ({ name, description }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(
        "/dashboard/teams",
        { name, description },
        { withCredentials: true }
      );
      return data; // { team, message }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// 3️⃣ Get detail
export const get_team = createAsyncThunk(
  "teams/get_team",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(
        `/dashboard/teams/${id}`,
        { withCredentials: true }
      );
      return data.team;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// 4️⃣ Update
export const update_team = createAsyncThunk(
  "teams/update_team",
  async ({ id, name, description }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(
        `/dashboard/teams/${id}`,
        { name, description },
        { withCredentials: true }
      );
      return data; // { team, message }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// 5️⃣ Delete
export const delete_team = createAsyncThunk(
  "teams/delete_team",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(
        `/dashboard/teams/${id}`,
        { withCredentials: true }
      );
      return { id, message: data.message };
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

export const teamsReducer = createSlice({
  name: "teams",
  initialState: {
    list: [],
    pagination: null,
    loading: false,
    error: null,
    creating: false,
    updating: false,
    deletingId: null,
    successMessage: "",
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
  extraReducers: (b) => {
    b
      // get_teams
      .addCase(get_teams.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(get_teams.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.list = payload.teams;
        s.pagination = payload.pagination;
      })
      .addCase(get_teams.rejected, (s, { payload }) => {
        s.loading = false; s.error = payload;
      })


      .addCase(get_teamss.pending, (s) => {
        s.loading = true;
      })
      .addCase(get_teamss.fulfilled, (s, { payload }) => {
        s.teams = payload.teams;
        s.loading = false;
      })
      .addCase(get_teamss.rejected, (s, { payload }) => {
        s.error = payload;
        s.loading = false;
      })

      // create_team
      .addCase(create_team.pending, (s) => { s.creating = true; })
      .addCase(create_team.fulfilled, (s, { payload }) => {
        s.creating = false;
        s.list.unshift(payload.team);
        s.successMessage = payload.message;
      })
      .addCase(create_team.rejected, (s, { payload }) => {
        s.creating = false; s.error = payload;
      })
      // update_team
      .addCase(update_team.pending, (s) => { s.updating = true; })
      .addCase(update_team.fulfilled, (s, { payload }) => {
        s.updating = false;
        const idx = s.list.findIndex(t => t.id === payload.team.id);
        if (idx > -1) s.list[idx] = payload.team;
        s.successMessage = payload.message;
      })
      .addCase(update_team.rejected, (s, { payload }) => {
        s.updating = false; s.error = payload;
      })
      // delete_team
      .addCase(delete_team.pending, (s, { meta }) => {
        s.deletingId = meta.arg;
      })
      .addCase(delete_team.fulfilled, (s, { payload }) => {
        s.list = s.list.filter(t => t.id !== payload.id);
        s.deletingId = null;
        s.successMessage = payload.message;
      })
      .addCase(delete_team.rejected, (s, { payload }) => {
        s.deletingId = null; s.error = payload;
      });
  }
});

export const { messageClear, resetFetching } = teamsReducer.actions
export default teamsReducer.reducer

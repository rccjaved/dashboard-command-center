// dashboard/src/store/Reducers/authReducer.js

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";
import { jwtDecode } from "jwt-decode";

// ——————————————————————————————————————————————
// THUNKS
// ——————————————————————————————————————————————
export const admin_login = createAsyncThunk(
  "auth/admin_login",
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/dashboard/auth/admin-login", credentials, {
        withCredentials: true,
      });
      localStorage.setItem("accessToken", data.token);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { error: err.message });
    }
  }
);

export const get_user_info = createAsyncThunk(
  "auth/get_user_info",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/dashboard/auth/get-user", { withCredentials: true });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { error: err.message });
    }
  }
);




export const update_user = createAsyncThunk(
  "auth/update_user",
  // payload should be an object like { name, email, avatarUrl, password? }
  async (userPayload, { rejectWithValue }) => {
    try {
      const { data } = await api.put("/dashboard/auth/update-user", userPayload, { withCredentials: true });
      // expect backend to return { message, userInfo }
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { error: err.message });
    }
  }
);



// ——————————————————————————————————————————————
// HELPERS
// ——————————————————————————————————————————————
const mapRoleIdToString = (role_id) => {
  switch (role_id) {
    case 1:
      return "admin";
    default:
      return "";
  }
};

const decodeTokenRole = (token) => {
  if (!token) return "";
  try {
    const { exp, role_id } = jwtDecode(token);
    if (Date.now() >= exp * 1000) {
      localStorage.removeItem("accessToken");
      return "";
    }
    return mapRoleIdToString(role_id);
  } catch {
    return "";
  }
};

// ——————————————————————————————————————————————
// SLICE
// ——————————————————————————————————————————————
const initialState = {
  loader: false,
  errorMessage: "",
  successMessage: "",
  userInfo: '',
  token: localStorage.getItem("accessToken") || "",
  role: decodeTokenRole(localStorage.getItem("accessToken")),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    messageClear(state) {
      state.errorMessage = "";
      state.successMessage = "";
    },
    logout(state) {
      localStorage.removeItem("accessToken");
      state.token = "";
      state.role = "";
      state.userInfo = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(admin_login.pending, (state) => {
        state.loader = true;
        state.errorMessage = "";
      })
      .addCase(admin_login.rejected, (state, { payload }) => {
        state.loader = false;
        state.errorMessage = payload.error;
      })
      .addCase(admin_login.fulfilled, (state, { payload }) => {
        state.loader = false;
        state.successMessage = payload.message;
        state.token = payload.token;
        state.role = decodeTokenRole(payload.token);
      })
      .addCase(get_user_info.pending, (state) => {
        state.loader = true;
      })
      .addCase(get_user_info.rejected, (state, { payload }) => {
        state.loader = false;
        state.errorMessage = payload.error;
      })
      .addCase(get_user_info.fulfilled, (state, { payload }) => {
        state.loader = false;
        state.userInfo = payload.userInfo;
        if (payload.userInfo?.role_id) {
          state.role = mapRoleIdToString(payload.userInfo.role_id);
        }
      })
      
      .addCase(update_user.pending, (state) => {
        state.loader = true;
        state.errorMessage = "";
        state.successMessage = "";
      })
      .addCase(update_user.fulfilled, (state, { payload }) => {
        state.loader = false;
        state.successMessage = payload.message || "Profile updated";
        // replace userInfo in store with returned userInfo if present
        if (payload.userInfo) state.userInfo = payload.userInfo;
      })
      .addCase(update_user.rejected, (state, { payload }) => {
        state.loader = false;
        state.errorMessage = payload.error || "Failed to update profile";
      });
  },
});

export const { messageClear, logout } = authSlice.actions;
export default authSlice.reducer;
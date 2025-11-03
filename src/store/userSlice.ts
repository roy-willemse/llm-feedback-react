import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import { getApiUrl, API_ENDPOINTS } from "../config/api";
import apiClient from "../utils/apiClient";

const calculateInitials = (email: string): string => {
  const localPart = email.split("@")[0];

  if (!localPart) {
    return "UN";
  }

  if (localPart.includes(".")) {
    const parts = localPart.split(".");
    const firstInitial = parts[0]?.charAt(0).toUpperCase() ?? "";
    const secondInitial = parts[1]?.charAt(0).toUpperCase() ?? "";
    return firstInitial + secondInitial;
  }

  return localPart.substring(0, 2).toUpperCase();
};

const processAccessToken = (accessToken: string): UserData => {
  const tokenParts = accessToken.split(".");

  if (tokenParts.length !== 3) {
    throw new Error("Invalid token format");
  }

  const payloadBase64 = tokenParts[1];
  if (!payloadBase64) {
    throw new Error("Invalid token format");
  }
  const payload: { sub: string; exp: number; type: string; initials?: string } =
    JSON.parse(atob(payloadBase64));

  const initials = calculateInitials(payload.sub);
  return {
    initials,
    email: payload.sub,
    accessToken,
  };
};

interface UserData {
  initials: string;
  email: string;
  accessToken: string;
}

interface UserState {
  data: UserData | null;
  accessToken: string | null;
  loading: boolean;
  hasFetched: boolean;
  intendedDestination: string | null;
  error: string | null;
}

const initialState: UserState = {
  data: null,
  accessToken: null,
  loading: false,
  hasFetched: false,
  intendedDestination: null,
  error: null,
};

// Async thunk for fetching user data
export const fetchUserData = createAsyncThunk<
  UserData | null,
  void,
  { rejectValue: string }
>("user/fetchUserData", async (_) => {
  const response = await apiClient().post<{ accessToken: string }>(
    getApiUrl(API_ENDPOINTS.AUTH_REFRESH),
    {}
  );

  const { accessToken } = response.data;
  return processAccessToken(accessToken);
});

// Async thunk for login
export const loginUser = createAsyncThunk<
  UserData,
  { username: string; password: string },
  { rejectValue: string }
>("user/loginUser", async (credentials, { rejectWithValue }) => {
  try {
    const response = await apiClient().post<{ accessToken: string }>(
      getApiUrl(API_ENDPOINTS.AUTH_LOGIN),
      {
        username: credentials.username.trim().toLowerCase(),
        password: credentials.password,
      }
    );

    const { accessToken } = response.data;
    return processAccessToken(accessToken);
  } catch (_error) {
    return rejectWithValue("Invalid username or password. Please try again.");
  }
});

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserData: (state, action: PayloadAction<UserData>) => {
      state.data = action.payload;
    },

    logoutUser: (state) => {
      state.data = null;
      state.hasFetched = true;
      state.loading = false;
    },
    setIntendedDestination: (state, action: PayloadAction<string>) => {
      state.intendedDestination = action.payload;
    },
    clearIntendedDestination: (state) => {
      state.intendedDestination = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserData.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserData.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.hasFetched = true;
      })
      .addCase(fetchUserData.rejected, (state, action) => {
        state.loading = false;
        state.hasFetched = true;
        state.error = action.payload ?? null;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.hasFetched = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? null;
      });
  },
});

export const {
  setUserData,
  logoutUser,
  setIntendedDestination,
  clearIntendedDestination,
  clearError,
} = userSlice.actions;
export default userSlice.reducer;

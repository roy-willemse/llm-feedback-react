import { configureStore } from "@reduxjs/toolkit";

import userReducer, {
  setUserData,
  logoutUser,
  setIntendedDestination,
  clearIntendedDestination,
  clearError,
  fetchUserData,
  loginUser,
} from "../userSlice";

const mockApiClient = {
  post: jest.fn(),
};

jest.mock("../../utils/apiClient", () => ({
  __esModule: true,
  default: () => mockApiClient,
}));

const createTestStore = (initialState?: any) => {
  return configureStore({
    reducer: {
      user: userReducer,
    },
    preloadedState: {
      user: {
        data: null,
        accessToken: null,
        loading: false,
        hasFetched: false,
        intendedDestination: null,
        error: null,
        ...initialState,
      },
    },
  });
};

const mockUserData = {
  initials: "JD",
  email: "john.doe@example.com",
  accessToken: "mock-access-token",
};

const createMockToken = (email: string) => {
  const payload = { sub: email, exp: Date.now() + 3600, type: "access" };
  const base64Payload = btoa(JSON.stringify(payload));
  return `header.${base64Payload}.signature`;
};

describe("userSlice", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("reducers", () => {
    describe("setUserData", () => {
      it("should set user data", () => {
        const store = createTestStore();

        store.dispatch(setUserData(mockUserData));

        const state = store.getState().user;
        expect(state.data).toEqual(mockUserData);
      });
    });

    describe("logoutUser", () => {
      it("should clear user data and set flags", () => {
        const store = createTestStore({
          data: mockUserData,
          loading: true,
          hasFetched: false,
        });

        store.dispatch(logoutUser());

        const state = store.getState().user;
        expect(state.data).toBeNull();
        expect(state.hasFetched).toBe(true);
        expect(state.loading).toBe(false);
      });
    });

    describe("setIntendedDestination", () => {
      it("should set intended destination", () => {
        const store = createTestStore();

        store.dispatch(setIntendedDestination("/dashboard"));

        const state = store.getState().user;
        expect(state.intendedDestination).toBe("/dashboard");
      });
    });

    describe("clearIntendedDestination", () => {
      it("should clear intended destination", () => {
        const store = createTestStore({
          intendedDestination: "/dashboard",
        });

        store.dispatch(clearIntendedDestination());

        const state = store.getState().user;
        expect(state.intendedDestination).toBeNull();
      });
    });

    describe("clearError", () => {
      it("should clear error", () => {
        const store = createTestStore({
          error: "Some error message",
        });

        store.dispatch(clearError());

        const state = store.getState().user;
        expect(state.error).toBeNull();
      });
    });
  });

  describe("async thunks", () => {
    describe("fetchUserData", () => {
      it("should fetch user data successfully", async () => {
        const mockToken = createMockToken("john.doe@example.com");
        mockApiClient.post.mockResolvedValueOnce({
          data: { accessToken: mockToken },
        });

        const store = createTestStore();
        const result = await store.dispatch(fetchUserData());

        expect(result.type).toBe("user/fetchUserData/fulfilled");
        if (
          result.type === "user/fetchUserData/fulfilled" &&
          result.payload &&
          typeof result.payload === "object"
        ) {
          expect((result.payload as any).email).toBe("john.doe@example.com");
          expect((result.payload as any).initials).toBe("JD");
        }

        const state = store.getState().user;
        expect(state.loading).toBe(false);
        expect(state.hasFetched).toBe(true);
        expect(state.data?.email).toBe("john.doe@example.com");
      });

      it("should handle fetch user data error properly", async () => {
        mockApiClient.post.mockRejectedValueOnce(new Error("Network error"));

        const store = createTestStore();
        const result = await store.dispatch(fetchUserData());

        expect(result.type).toBe("user/fetchUserData/rejected");

        const state = store.getState().user;
        expect(state.loading).toBe(false);
        expect(state.hasFetched).toBe(true);
        expect(state.data).toBe(null);
      });

      it("should set loading state during fetch", async () => {
        mockApiClient.post.mockImplementation(() => new Promise(() => {}));

        const store = createTestStore();
        store.dispatch(fetchUserData());

        const state = store.getState().user;
        expect(state.loading).toBe(true);
      });
    });

    describe("loginUser", () => {
      it("should login user successfully", async () => {
        const mockToken = createMockToken("john.doe@example.com");
        mockApiClient.post.mockResolvedValueOnce({
          data: { accessToken: mockToken },
        });

        const store = createTestStore();
        const result = await store.dispatch(
          loginUser({
            username: "john.doe@example.com",
            password: "password123",
          })
        );

        expect(result.type).toBe("user/loginUser/fulfilled");
        if (result.type === "user/loginUser/fulfilled") {
          expect((result.payload as any).email).toBe("john.doe@example.com");
          expect((result.payload as any).initials).toBe("JD");
        }

        const state = store.getState().user;
        expect(state.loading).toBe(false);
        expect(state.hasFetched).toBe(true);
        expect(state.error).toBeNull();
        expect(state.data?.email).toBe("john.doe@example.com");
      });

      it("should handle login error", async () => {
        mockApiClient.post.mockRejectedValueOnce(
          new Error("Invalid credentials")
        );

        const store = createTestStore();
        const result = await store.dispatch(
          loginUser({
            username: "john.doe@example.com",
            password: "wrongpassword",
          })
        );

        expect(result.type).toBe("user/loginUser/rejected");
        if (result.type === "user/loginUser/rejected") {
          expect(result.payload).toBe(
            "Invalid username or password. Please try again."
          );
        }

        const state = store.getState().user;
        expect(state.loading).toBe(false);
        expect(state.error).toBe(
          "Invalid username or password. Please try again."
        );
        expect(state.data).toBeNull();
      });

      it("should set loading state during login", async () => {
        mockApiClient.post.mockImplementation(() => new Promise(() => {}));

        const store = createTestStore();
        store.dispatch(
          loginUser({
            username: "john.doe@example.com",
            password: "password123",
          })
        );

        const state = store.getState().user;
        expect(state.loading).toBe(true);
      });
    });
  });

  describe("token processing", () => {
    it("should calculate initials from email with dot separator", () => {
      const mockToken = createMockToken("john.doe@example.com");
      mockApiClient.post.mockResolvedValueOnce({
        data: { accessToken: mockToken },
      });

      const store = createTestStore();
      return store.dispatch(fetchUserData()).then(() => {
        const state = store.getState().user;
        expect(state.data?.initials).toBe("JD");
      });
    });

    it("should calculate initials from email without dot separator", () => {
      const mockToken = createMockToken("johndoe@example.com");
      mockApiClient.post.mockResolvedValueOnce({
        data: { accessToken: mockToken },
      });

      const store = createTestStore();
      return store.dispatch(fetchUserData()).then(() => {
        const state = store.getState().user;
        expect(state.data?.initials).toBe("JO");
      });
    });

    it("should handle empty email gracefully", () => {
      const mockToken = createMockToken("@example.com");
      mockApiClient.post.mockResolvedValueOnce({
        data: { accessToken: mockToken },
      });

      const store = createTestStore();
      return store.dispatch(fetchUserData()).then(() => {
        const state = store.getState().user;
        expect(state.data?.initials).toBe("UN");
      });
    });

    it("should handle single character email", () => {
      const mockToken = createMockToken("a@example.com");
      mockApiClient.post.mockResolvedValueOnce({
        data: { accessToken: mockToken },
      });

      const store = createTestStore();
      return store.dispatch(fetchUserData()).then(() => {
        const state = store.getState().user;
        expect(state.data?.initials).toBe("A");
      });
    });

    it("should handle email with multiple dots", () => {
      const mockToken = createMockToken("john.middle.doe@example.com");
      mockApiClient.post.mockResolvedValueOnce({
        data: { accessToken: mockToken },
      });

      const store = createTestStore();
      return store.dispatch(fetchUserData()).then(() => {
        const state = store.getState().user;
        expect(state.data?.initials).toBe("JM");
      });
    });
  });

  describe("error handling", () => {
    it("should handle invalid token format", async () => {
      mockApiClient.post.mockResolvedValueOnce({
        data: { accessToken: "invalid-token" },
      });

      const store = createTestStore();
      const result = await store.dispatch(fetchUserData());

      expect(result.type).toBe("user/fetchUserData/rejected");

      const state = store.getState().user;
      expect(state.loading).toBe(false);
      expect(state.hasFetched).toBe(true);
      expect(state.data).toBe(null);
    });

    it("should handle token with missing payload", async () => {
      mockApiClient.post.mockResolvedValueOnce({
        data: { accessToken: "header..signature" },
      });

      const store = createTestStore();
      const result = await store.dispatch(fetchUserData());

      expect(result.type).toBe("user/fetchUserData/rejected");

      const state = store.getState().user;
      expect(state.loading).toBe(false);
      expect(state.hasFetched).toBe(true);
      expect(state.data).toBe(null);
    });
  });

  describe("state management", () => {
    it("should maintain state consistency across multiple actions", () => {
      const store = createTestStore();

      store.dispatch(setIntendedDestination("/dashboard"));
      store.dispatch(setUserData(mockUserData));

      let state = store.getState().user;
      expect(state.data).toEqual(mockUserData);
      expect(state.intendedDestination).toBe("/dashboard");

      store.dispatch(clearIntendedDestination());

      state = store.getState().user;
      expect(state.data).toEqual(mockUserData);
      expect(state.intendedDestination).toBeNull();

      store.dispatch(logoutUser());

      state = store.getState().user;
      expect(state.data).toBeNull();
      expect(state.hasFetched).toBe(true);
      expect(state.loading).toBe(false);
    });
  });
});

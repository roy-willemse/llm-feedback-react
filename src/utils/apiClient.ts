import type { Store } from "@reduxjs/toolkit";
import axios from "axios";

let axiosInstance: ReturnType<typeof axios.create> | null = null;
let storeRef: Store | null = null;

const setStoreRef = (store: Store) => {
  storeRef = store;
};

const getAxiosInstance = () => {
  if (!axiosInstance) {
    axiosInstance = axios.create({
      withCredentials: true,
    });

    axiosInstance.interceptors.request.use(
      (config) => {
        if (storeRef) {
          const state = storeRef.getState();
          const accessToken = state.user.data?.accessToken;

          if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
          }
        }

        return config;
      },
      (error) => {
        return Promise.reject(new Error(error.message ?? "Request failed"));
      }
    );
  }

  return axiosInstance;
};

export default getAxiosInstance;
export { setStoreRef };

import axios from "axios";
import useAuthStore from "../store/authStore.js";

const api = axios.create({
    baseURL: "http://localhost:5000/api"
});

api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token
    if (token && config.url !== "/auth/login") {
        config.headers.Authorization = `Bearer ${token}`;
    };
    return config;
});

api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            useAuthStore.getState().logout();
        };
        return Promise.reject(error);
    }
);

export default api;
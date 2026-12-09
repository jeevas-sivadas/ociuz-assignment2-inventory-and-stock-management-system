import { create } from "zustand";

const useAuthStore = create((set) => {
    return {
        user: null,
        token: null,
        isAuthenticated: false,
        login(user, token) {
            set({ user, token, isAuthenticated: true });
        },
        logout() {
            set({ user:null, token:null, isAuthenticated: false });
        }
    };
});

export default useAuthStore;
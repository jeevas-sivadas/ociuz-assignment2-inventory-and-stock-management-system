import { useState } from "react";
import api from "../services/api.js";
import useAuthStore from "../store/authStore.js"

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const login = useAuthStore((state) => state.login);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    async function handleSubmit(event) {
        event.preventDefault();
        try {
            const response = await api.post("/auth/login", { email, password });
            login(response.data.user, response.data.token);
            console.log(response.data);
        }

        catch (error) {
            console.log(error.response.data);
        }
    };
    return (
        <>
            <h1>Login</h1>
            <form onSubmit={handleSubmit}>
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); }} />
                <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); }} />
                <button>Login</button>
            </form>
            {isAuthenticated}

        </>
    )
};
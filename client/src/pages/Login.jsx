import { useState } from "react";
import api from "../services/api.js";
import useAuthStore from "../store/authStore.js";
import { useNavigate } from "react-router-dom";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState(null);
    const login = useAuthStore((state) => state.login);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        setErrorMessage(null);
        try {
            const response = await api.post("/auth/login", { email, password });
            login(response.data.user, response.data.token);
            if (response.data.user.role === "admin") {
                navigate("/dashboard")
            }
            else {
                navigate("/staff-dashboard")
            }
            console.log(response.data);
        }

        catch (error) {
            console.log(error.response.data);
            setErrorMessage(error.response.data.message);
        }
    };
    return (
        <>
            <h1>Login</h1>
            <form onSubmit={handleSubmit}>
                <input type="email" value={email} placeholder="Enter your email" onChange={(e) => { setEmail(e.target.value); }} />
                <input type="password" value={password} placeholder="Enter your password" onChange={(e) => { setPassword(e.target.value); }} />
                <button>Login</button>
            </form>
            {errorMessage}
            {isAuthenticated}

        </>
    )
};
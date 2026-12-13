import useAuthStore from "../store/authStore.js";
import { useNavigate } from "react-router-dom"

export default function Topbar() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);
    const navigate = useNavigate();
    return (
        <div>
            <h1>Dashboard</h1>
            <p>{user?.name}</p>
            <p>{user?.role}</p>
            <button onClick={() => {
                logout();
                navigate("/login");
            }}>Logout</button>
        </div>
    )
};

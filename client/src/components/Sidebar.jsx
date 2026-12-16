import { Link } from "react-router-dom";
import useAuthStore from "../store/authStore.js";

export default function Sidebar() {
    const user = useAuthStore((state) => state.user);
    return (
        <>
            <aside className=" bg-slate-900	text-white w-64	min-h-screen p-5">
                <div className="mb-10">
                    <h1 className="text-2xl font-bold tracking-wide">Ociuz</h1>
                    <p className="text-xs text-slate-400 mt-1">Inventory & Stock Management System</p>
                </div>
                <nav>
                    {user?.role === "admin" ?
                        <>
                            <Link to="/dashboard">Dashboard</Link>
                            <Link to="/categories">Categories</Link>
                            <Link to="/products">Products</Link>
                            <Link to="/suppliers">Suppliers</Link>
                            <Link to="/staff">Staff Management</Link>
                        </>
                        :
                        <>
                            <Link to="/staff-dashboard">Staff Dashboard</Link>
                            <Link to="/suppliers">Suppliers</Link>
                        </>}

                </nav>
            </aside>
        </>
    )
};

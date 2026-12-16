import DashboardLayout from "../layouts/DashboardLayout.jsx";
import { useEffect, useState } from "react";
import api from "../services/api.js";
import useAuthStore from "../store/authStore.js";

export default function Suppliers() {
    const user = useAuthStore((state) => state.user);
    const [suppliers, setSuppliers] = useState([]);
    const [name, setName] = useState("");
    const [contactPerson, setContactPerson] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");
    const [editingSupplierId, setEditingSupplierId] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        async function fetchSuppliers() {
            const response = await api.get("/suppliers");
            setSuppliers(response.data.suppliers);
        }
        fetchSuppliers();
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();
        setErrorMessage("");
        try {
            if (editingSupplierId) {
                const response = await api.put(`/suppliers/${editingSupplierId}`, { name, contactPerson, phone, email, address });
                console.log(response.data);
                const suppliersResponse = await api.get("/suppliers");
                setSuppliers(suppliersResponse.data.suppliers);
                setName("");
                setContactPerson("");
                setPhone("");
                setEmail("");
                setAddress("");
                setEditingSupplierId(null);
            }
            else {
                const response = await api.post("/suppliers", { name, contactPerson, phone, email, address });
                console.log(response.data);
                const suppliersResponse = await api.get("/suppliers");
                setSuppliers(suppliersResponse.data.suppliers);
                setName("");
                setContactPerson("");
                setPhone("");
                setEmail("");
                setAddress("");
            }
        }
        catch (error) {
            console.log(error.response?.data);
            setErrorMessage(error.response?.data?.message || "Something went wrong");
            console.log("Error message:", error.response?.data?.message);
        }
    };

    function handleEdit(supplier) {
        setErrorMessage("");
        setName(supplier.name);
        setContactPerson(supplier.contactPerson);
        setPhone(supplier.phone);
        setEmail(supplier.email);
        setAddress(supplier.address);
        setEditingSupplierId(supplier._id);
    };

    function handleCancelEdit() {
        setName("");
        setContactPerson("");
        setPhone("");
        setEmail("");
        setAddress("");
        setEditingSupplierId(null);
        setErrorMessage("");
    };

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this supplier?")) {
            return;
        }
        setErrorMessage("");
        try {
            const response = await api.delete(`/suppliers/${id}`);
            console.log(response.data);
            const suppliersResponse = await api.get("/suppliers");
            setSuppliers(suppliersResponse.data.suppliers);
        }
        catch (error) {
            console.log(error.response?.data);
            setErrorMessage(error.response?.data?.message || "Something went wrong");
            console.log("Error message:", error.response?.data?.message);
        }
    };
    return (
        <DashboardLayout>
            <h1>Suppliers</h1>
            {user?.role === "admin" && (
                <form onSubmit={handleSubmit}>
                    <input type="text" value={name} placeholder="Enter supplier name" onChange={(e) => { setName(e.target.value); }} />
                    <input type="text" value={contactPerson} placeholder="Enter contact person" onChange={(e) => { setContactPerson(e.target.value); }} />
                    <input type="tel" value={phone} placeholder="Enter phone number" onChange={(e) => { setPhone(e.target.value); }} />
                    <input type="email" value={email} placeholder="Enter email address" onChange={(e) => { setEmail(e.target.value); }} />
                    <textarea value={address} placeholder="Enter supplier address" onChange={(e) => { setAddress(e.target.value); }} />
                    <button type="submit">{editingSupplierId ? "Update Supplier" : "Add Supplier"}</button>
                    {editingSupplierId && (
                        <button type="button" onClick={handleCancelEdit}>
                            Cancel
                        </button>
                    )}
                </form>
            )}
            {errorMessage && (<p>{errorMessage}</p>)}
            {suppliers.map((supplier) => (
                <div key={supplier._id}>
                    {supplier.name},
                    {supplier.contactPerson},
                    {supplier.phone},
                    {supplier.email},
                    {supplier.address}
                    {user?.role === "admin" && (
                        <>
                            <button onClick={() => handleEdit(supplier)}>Edit</button>
                            <button onClick={() => handleDelete(supplier._id)}>Delete</button>
                        </>
                    )}
                </div>
            ))}
        </DashboardLayout>
    )
};
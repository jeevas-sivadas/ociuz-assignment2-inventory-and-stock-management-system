import DashboardLayout from "../layouts/DashboardLayout.jsx";
import { useEffect, useState } from "react";
import api from "../services/api.js";

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [editingCategoryId, setEditingCategoryId] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        async function fetchCategories() {
            const response = await api.get("/categories");
            setCategories(response.data.categories);
        }
        fetchCategories();
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();
        setErrorMessage("");
        try {
            if (editingCategoryId) {
                const response = await api.put(`/categories/${editingCategoryId}`, { name, description });
                console.log(response.data);
                const categoriesResponse = await api.get("/categories");
                setCategories(categoriesResponse.data.categories);
                setName("");
                setDescription("");
                setEditingCategoryId(null);
            }
            else {
                const response = await api.post("/categories", { name, description });
                console.log(response.data);
                const categoriesResponse = await api.get("/categories");
                setCategories(categoriesResponse.data.categories);
                setName("");
                setDescription("");
            }

        }
        catch (error) {
            console.log(error.response.data);
            setErrorMessage(error.response.data.message);
            console.log("Error message:", error.response.data.message);
        }
    };

    function handleEdit(category) {
        setErrorMessage("");
        setName(category.name);
        setDescription(category.description);
        setEditingCategoryId(category._id);
    };

    function handleCancelEdit() {
        setName("");
        setDescription("");
        setEditingCategoryId(null);
    };

    async function handleDelete(id) {
        setErrorMessage("");
        try {
            const response = await api.delete(`/categories/${id}`);
            console.log(response.data);
            const categoriesResponse = await api.get("/categories");
            setCategories(categoriesResponse.data.categories);
        }
        catch (error) {
            console.log(error.response.data);
            setErrorMessage(error.response.data.message);
            console.log("Error message:", error.response.data.message);
        }
    };
    return (
        <>
            <DashboardLayout>
                <h1>Categories</h1>
                <form onSubmit={handleSubmit}>
                    <input type="text" value={name} placeholder="Enter category name" onChange={(e) => { setName(e.target.value); }} />
                    <textarea value={description} placeholder="Enter description" onChange={(e) => { setDescription(e.target.value); }} />
                    <button>{editingCategoryId ? "Update Category" : "Add Category"}</button>
                    {editingCategoryId && (
                        <button type="button" onClick={handleCancelEdit}>Cancel</button>
                    )}
                </form>
                {errorMessage && <p>{errorMessage}</p>}
                {categories.map((category) => (
                    <div key={category._id}>
                        {category.name},
                        {category.description}
                        <button onClick={() => handleEdit(category)}>Edit</button>
                        <button onClick={() => handleDelete(category._id)}>Delete</button>
                    </div>
                ))}
            </DashboardLayout >
        </>
    )

};
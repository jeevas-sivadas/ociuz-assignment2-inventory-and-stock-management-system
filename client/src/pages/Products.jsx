import DashboardLayout from "../layouts/DashboardLayout.jsx";
import { useEffect, useState } from "react";
import api from "../services/api.js";

export default function Products() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [sku, setSku] = useState("");
    const [price, setPrice] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [minimumStockLevel, setMinimumStockLevel] = useState(5);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        async function fetchProducts() {
            try {
                const response = await api.get("/products");
                setProducts(response.data.products);
            }
            catch (error) {
                setErrorMessage(error.response?.data?.message);
            }
        }
        fetchProducts();
    }, []);

    useEffect(() => {
        async function fetchCategories() {
            try {
                const response = await api.get("/categories");
                setCategories(response.data.categories);
            }
            catch (error) {
                setErrorMessage(error.response?.data?.message);
            }

        }
        fetchCategories();
    }, []);

    return (
        <DashboardLayout>
            <h1>Products</h1>
            {errorMessage && <p>{errorMessage}</p>}
            <form>
                <input type="text" value={name} placeholder="Enter product name" onChange={(e) => { setName(e.target.value); }} />
                <input type="text" value={sku} placeholder="Enter product SKU" onChange={(e) => { setSku(e.target.value); }} />
                <input type="number" value={price} placeholder="Enter product price" onChange={(e) => { setPrice(e.target.value); }} />
                <textarea value={description} placeholder="Enter product description" onChange={(e) => { setDescription(e.target.value); }} />
                <button type="submit">Add Product</button>
            </form>
            {products.map((product) => (
                <div key={product._id}>
                    {product.name},
                    {product.description}
                </div>
            ))}
        </DashboardLayout >
    )
};
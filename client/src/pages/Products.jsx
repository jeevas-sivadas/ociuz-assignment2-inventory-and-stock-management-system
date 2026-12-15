import DashboardLayout from "../layouts/DashboardLayout.jsx";
import { useEffect, useRef, useState } from "react";
import api from "../services/api.js";

export default function Products() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [sku, setSku] = useState("");
    const [price, setPrice] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [editingId, setEditingId] = useState("");
    const [subcategoryId, setSubcategoryId] = useState("");
    const [minimumStockLevel, setMinimumStockLevel] = useState(5);
    const [selectedImages, setSelectedImages] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    const [imageUrls, setImageUrls] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const fileInputRef = useRef(null);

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

    useEffect(() => {
        async function fetchSubcategories() {
            try {
                const response = await api.get("/subcategories");
                setSubcategories(response.data.subcategories);
            }
            catch (error) {
                setErrorMessage(error.response?.data?.message);
            }

        }
        fetchSubcategories();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage("");
        const formData = new FormData();
        formData.append("name", name);
        formData.append("sku", sku);
        formData.append("description", description);
        formData.append("price", price);
        formData.append("categoryId", categoryId);
        formData.append("subcategoryId", subcategoryId);
        formData.append("minimumStockLevel", minimumStockLevel);
        formData.append("imageUrls", JSON.stringify(imageUrls ? [imageUrls] : []));
        formData.append("existingImages", JSON.stringify(existingImages));
        selectedImages.forEach((image) => {
            formData.append("images", image);
        });
        try {
            if (editingId) {
                const response = await api.put(`/products/${editingId}`, formData);
                console.log(response.data);
                const productsResponse = await api.get("/products");
                setProducts(productsResponse.data.products);
                setName("");
                setSku("");
                setDescription("");
                setPrice("");
                setCategoryId("");
                setSubcategoryId("");
                setMinimumStockLevel(5);
                setEditingId("");
                setSelectedImages([]);
                setImageUrls("");
                fileInputRef.current.value = "";
                setExistingImages([]);
            }
            else {
                const response = await api.post("/products", formData);
                console.log(response.data);
                const productsResponse = await api.get("/products");
                setProducts(productsResponse.data.products);
                setName("");
                setSku("");
                setDescription("");
                setPrice("");
                setCategoryId("");
                setSubcategoryId("");
                setMinimumStockLevel(5);
                setSelectedImages([]);
                setImageUrls("");
                fileInputRef.current.value = "";
                setExistingImages([]);
            };

        }
        catch (error) {
            console.log(error.response?.data);
            setErrorMessage(error.response?.data?.message);
            console.log("Error message:", error.response?.data?.message);
        };
    };

    function handleEdit(product) {
        setErrorMessage("");
        setName(product.name);
        setDescription(product.description);
        setEditingId(product._id);
        setSku(product.sku);
        setPrice(product.price);
        setCategoryId(product.categoryId._id);
        setSubcategoryId(product.subcategoryId?._id);
        setMinimumStockLevel(product.minimumStockLevel);
        setSelectedImages([]);
        setImageUrls("");
        fileInputRef.current.value = "";
        setExistingImages(product.images || []);
    };

    function handleCancelEdit() {
        setName("");
        setDescription("");
        setSku("");
        setPrice("");
        setCategoryId("");
        setSubcategoryId("");
        setMinimumStockLevel(5);
        setEditingId("");
        setErrorMessage("");
        setSelectedImages([]);
        setImageUrls("");
        fileInputRef.current.value = "";
        setExistingImages([]);
    };

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this product?")) {
            return;
        };
        setErrorMessage("");
        try {
            const response = await api.delete(`/products/${id}`);
            console.log(response.data);
            const productsResponse = await api.get("/products");
            setProducts(productsResponse.data.products);
        }
        catch (error) {
            console.log(error.response?.data);
            setErrorMessage(error.response?.data?.message);
            console.log("Error message:", error.response?.data?.message);
        }
    };

    return (
        <DashboardLayout>
            <h1>Products</h1>
            {errorMessage && <p>{errorMessage}</p>}
            <form onSubmit={handleSubmit}>
                <input type="text" value={name} required placeholder="Enter product name" onChange={(e) => { setName(e.target.value); }} />
                <input type="text" value={sku} required placeholder="Enter product SKU" onChange={(e) => { setSku(e.target.value); }} />
                <input type="number" value={price} required placeholder="Enter product price" onChange={(e) => { setPrice(e.target.value); }} />
                <input type="number" value={minimumStockLevel} placeholder="Enter minimum stock level" onChange={(e) => { setMinimumStockLevel(e.target.value); }} />
                <textarea value={description} placeholder="Enter product description" onChange={(e) => { setDescription(e.target.value); }} />
                <input type="file" ref={fileInputRef} accept="image/*" multiple onChange={(e) => setSelectedImages(Array.from(e.target.files))} />
                {existingImages.map((image, index) => (
                    <div key={index}> <img src={image.url} alt="Existing product" width="100" />
                        <button type="button" onClick={() => {
                            setExistingImages((prev) =>
                                prev.filter((_, i) => i !== index));
                        }} > Remove</button>
                    </div>
                ))}
                {selectedImages.map((image, index) => (
                    <div key={index}>
                        <img
                            src={URL.createObjectURL(image)}
                            alt="Product preview"
                            width="100"
                        />
                    </div>
                ))}
                <input type="text" value={imageUrls} placeholder="Enter image URL" onChange={(e) => { setImageUrls(e.target.value); }} />
                <select required value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setSubcategoryId(""); }} >
                    <option value="">Select Category</option>
                    {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                            {category.name}
                        </option>
                    ))}
                </select>
                <select required value={subcategoryId} onChange={(e) => { setSubcategoryId(e.target.value); }} >
                    <option value="">Select Subcategory</option>
                    {subcategories
                        .filter((subcategory) => subcategory.categoryId._id === categoryId)
                        .map((subcategory) => (
                            <option key={subcategory._id} value={subcategory._id}>
                                {subcategory.name}
                            </option>
                        ))}
                </select>
                <button type="submit">{editingId ? "Update Product" : "Add Product"}</button>
                {editingId && (
                    <button type="button" onClick={handleCancelEdit}>Cancel</button>
                )}
            </form>
            {
                products.map((product) => (
                    <div key={product._id}>
                        {product.images?.map((image, index) => (
                            <img
                                key={index}
                                src={image.url}
                                alt={product.name}
                                width="100"
                            />
                        ))}
                        {product.name},
                        {product.description},
                        {product.sku},
                        {product.price},
                        {product.currentStock},
                        {product.minimumStockLevel},
                        {product.categoryId?.name},
                        {product.subcategoryId?.name}
                        <button onClick={() => handleEdit(product)}>Edit</button>
                        <button onClick={() => handleDelete(product._id)}>Delete</button>
                    </div>
                ))
            }
        </DashboardLayout >
    )
};
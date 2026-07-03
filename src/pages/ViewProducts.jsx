import { useEffect, useState } from "react";
import API_URL from "../api";
import "../styles/adminProducts.css";

const emptyForm = {
  name: "",
  category: "",
  brand: "",
  price: "",
  description: "",
  image: "",
  stock: "",
};

function ViewProducts() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingProductId, setEditingProductId] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/products`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load products");
      }

      setProducts(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (product) => {
    setEditingProductId(product._id);
    setMessage("");
    setError("");
    setFormData({
      name: product.name,
      category: product.category,
      brand: product.brand,
      price: product.price,
      description: product.description,
      image: product.image,
      stock: product.stock,
    });
  };

  const cancelEditing = () => {
    setEditingProductId("");
    setFormData(emptyForm);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setMessage("");
      setError("");

      const response = await fetch(`${API_URL}/api/products/${editingProductId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update product");
      }

      setMessage(data.message);
      cancelEditing();
      fetchProducts();
    } catch (error) {
      setError(error.message);
    }
  };

  const handleDelete = async (productId) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!shouldDelete) return;

    try {
      setMessage("");
      setError("");

      const response = await fetch(`${API_URL}/api/products/${productId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete product");
      }

      setMessage(data.message);
      fetchProducts();
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className="admin-products-page">
      <div className="admin-products-header">
        <div>
          <p className="admin-eyebrow">Product Management</p>
          <h1>View Products</h1>
        </div>
        <p className="admin-count">{products.length} products</p>
      </div>

      {message && <p className="admin-alert success">{message}</p>}
      {error && <p className="admin-alert error">{error}</p>}

      {editingProductId && (
        <form className="edit-product-form" onSubmit={handleUpdate}>
          <h2>Edit Product</h2>

          <div className="edit-product-grid">
            <input
              type="text"
              name="name"
              placeholder="Product Name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="category"
              placeholder="Category"
              value={formData.category}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="brand"
              placeholder="Brand"
              value={formData.brand}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="price"
              placeholder="Price"
              value={formData.price}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="image"
              placeholder="Image URL"
              value={formData.image}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="stock"
              placeholder="Stock Quantity"
              value={formData.stock}
              onChange={handleChange}
              required
            />
          </div>

          <textarea
            name="description"
            placeholder="Description"
            rows="4"
            value={formData.description}
            onChange={handleChange}
            required
          />

          <div className="edit-actions">
            <button type="submit" className="save-btn">
              Save Changes
            </button>
            <button type="button" className="cancel-btn" onClick={cancelEditing}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="admin-empty">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="admin-empty">No products added yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-products-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>
                    <img src={product.image} alt={product.name} />
                  </td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>{product.brand}</td>
                  <td>Rs. {product.price}</td>
                  <td>
                    <span className="stock-pill">{product.stock}</span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="edit-btn"
                        onClick={() => startEditing(product)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => handleDelete(product._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ViewProducts;

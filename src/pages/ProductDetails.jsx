import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API_URL from "../api";
import localProducts from "../data/product";
import "../styles/productDetails.css";

function ProductDetails({ addToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`${API_URL}/api/products/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load product");
        }

        setProduct(data);
      } catch (error) {
        const localProduct = localProducts.find(
          (item) => String(item.id) === String(id)
        );

        if (localProduct) {
          setProduct(localProduct);
        } else {
          setError(error.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return <h2 className="not-found">Loading product...</h2>;
  }

  if (error || !product) {
    return <h2 className="not-found">{error || "Product Not Found"}</h2>;
  }

  const handleAddToCart = () => {
    if (localStorage.getItem("isLoggedIn") !== "true") {
      alert("Please login first to add items to your cart.");
      return;
    }

    if (addToCart) {
      addToCart(product);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  return (
    <div className="product-details">
      <div className="product-image">
        <img src={product.image} alt={product.name} />
      </div>

      <div className="product-info">
        <h1>{product.name}</h1>

        {product.rating && <p className="rating">Rating: {product.rating} / 5</p>}

        <h2>Rs. {product.price}</h2>

        <p className="description">{product.description}</p>

        <h3>Category</h3>
        <p className="detail-text">{product.category}</p>

        <h3>Brand</h3>
        <p className="detail-text">{product.brand}</p>

        <h3>Stock</h3>
        <p className="status-text">{product.stock} available</p>

        <button onClick={handleAddToCart} className={added ? "added-btn" : "add-btn"}>
          {added ? "Added to Cart!" : "Add To Cart"}
        </button>
      </div>
    </div>
  );
}

export default ProductDetails;

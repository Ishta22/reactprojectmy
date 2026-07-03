import { Link } from "react-router-dom";

function ProductCard({ product, addToCart }) {
  if (!product) return null;

  const productId = product._id || product.id;

  return (
    <Link to={`/product/${productId}`} className="product-link">
      <div className="product-card">
        <img src={product.image} alt={product.name} />
        <h2>{product.name}</h2>
        <p>Rs. {product.price}</p>
        <button
          onClick={(e) => {
            e.preventDefault();
          
            const isLoggedIn = localStorage.getItem("isLoggedIn");
          
            if (!isLoggedIn) {
              alert("Please login first to add items to your cart.");
              return;
            }
          
            if (addToCart) {
              addToCart(product);
              alert("Product added to cart!");
            }
          }}
        >
          Add To Cart
        </button>
      </div>
    </Link>
  );
}

export default ProductCard;

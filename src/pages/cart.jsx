import { Link, useNavigate } from "react-router-dom";
import "../styles/cart.css";

function Cart({ cart, increaseQuantity, decreaseQuantity, removeFromCart, clearCart }) {
  const navigate = useNavigate();

  // Calculate cart total amount
  const total = cart.reduce((sum, item) => {
    return sum + item.product.price * item.quantity;
  }, 0);

  const handleCheckoutRedirect = () => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
      alert("Please login before checkout.");
      navigate("/login");
      return;
    }
    navigate("/checkout");
  };

  if (cart.length === 0) {
    return (
      <div className="empty-cart-container">
        <h2>Your Cart is Empty</h2>
        <p>Explore our premium skincare range and find your perfect glow!</p>
        <Link to="/products" className="shop-btn">
          Go to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page-wrapper">
      <h1>Shopping Cart</h1>

      <div className="cart-content">
        {/* Cart Items List */}
        <div className="cart-items-section">
          <h2>Your Products</h2>

          {cart.map((item) => {
            const product = item.product;
            const productId = product._id || product.id;
            
            return (
              <div key={productId} className="cart-item-row">
                <img src={product.image} alt={product.name} width="70" />
                <div className="item-details">
                  <h3>{product.name}</h3>
                  <p className="item-spec">{product.brand} | {product.category}</p>
                  <p className="item-price">Rs. {product.price}</p>
                </div>

                <div className="item-qty-controls">
                  <button
                    type="button"
                    onClick={() => decreaseQuantity(productId)}
                    className="qty-btn"
                  >
                    −
                  </button>
                  <span className="qty-val">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => increaseQuantity(productId)}
                    className="qty-btn"
                  >
                    +
                  </button>
                </div>

                <div className="item-subtotal">
                  Rs. {product.price * item.quantity}
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(productId)}
                  className="remove-btn"
                  title="Remove item"
                >
                  ✕
                </button>
              </div>
            );
          })}

          <button onClick={clearCart} className="clear-cart-btn">
            Empty Cart
          </button>
        </div>

        {/* Order Summary Checkout Card */}
        <div className="cart-summary-section">
          <h2>Order Summary</h2>
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>Rs. {total}</span>
          </div>
          <button onClick={handleCheckoutRedirect} className="checkout-btn">
            Proceed to Checkout
          </button>
          
          <div className="continue-shopping">
            <Link to="/products">← Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;

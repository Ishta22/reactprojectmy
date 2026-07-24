import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "../api";
import "../styles/checkout.css";

const Checkout = ({ cart = [], clearCart }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: localStorage.getItem("userName") || "",
    email: localStorage.getItem("userEmail") || "",
    phone: "",
    address: "",
    city: "",
    postalCode: "N/A",
    paymentMethod: "Esewa",
  });

  const subtotal = cart.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0
  );
  const deliveryCharge = 50;
  const grandTotal = subtotal + deliveryCharge;

  useEffect(() => {
    if (cart.length === 0) {
      navigate("/cart");
    }
  }, [cart.length, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    const { name, email, phone, address, city, paymentMethod } = formData;

    if (!name.trim()) {
      setError("Please enter your full name");
      return false;
    }
    if (!email.trim()) {
      setError("Please enter your email address");
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address");
      return false;
    }
    if (!phone.trim()) {
      setError("Please enter your phone number");
      return false;
    }
    if (!address.trim()) {
      setError("Please enter your delivery address");
      return false;
    }
    if (!city.trim()) {
      setError("Please enter your city");
      return false;
    }
    if (!paymentMethod) {
      setError("Please select a payment method");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    if (localStorage.getItem("isLoggedIn") !== "true") {
      setError("Please login to place an order");
      setLoading(false);
      navigate("/login");
      return;
    }

    try {
      

      // If user selected eSewa
// =======================
// Official eSewa Sandbox
// =======================
if (formData.paymentMethod === "Esewa") {

  const orderData = {
    customer: {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      city: formData.city,
      postalCode: formData.postalCode,
    },
    products: cart.map((item) => ({
      productId: item.product._id || item.product.id,
      name: item.product.name,
      price: Number(item.product.price),
      quantity: item.quantity,
      image: item.product.image,
    })),
    paymentMethod: "",
    subtotal,
    deliveryCharge,
    total: grandTotal,
    userId: localStorage.getItem("userId"),
    userEmail: localStorage.getItem("userEmail"),
  };

  // Save temporarily
  localStorage.setItem(
    "pendingOrder",
    JSON.stringify(orderData)
  );

  // Get signature from backend
  const response = await fetch(`${API_URL}/api/esewa/signature`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      total_amount: grandTotal,
    }),
  });

  const esewa = await response.json();

  // Create official eSewa form
  const form = document.createElement("form");
  form.method = "POST";
  form.action =
    "https://rc-epay.esewa.com.np/api/epay/main/v2/form";

  Object.keys(esewa).forEach((key) => {
    if (key === "success") return;
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = esewa[key];
    form.appendChild(input);
  });

  document.body.appendChild(form);

  form.submit();

  return;
}
if (formData.paymentMethod === "Cash on Delivery") {
  alert(
    "Your order has been placed successfully. Payment will be collected on delivery."
  );
}

      const orderData = {
        customer: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode
        },
        products: cart.map((item) => ({
          productId: item.product._id || item.product.id,
          name: item.product.name,
          price: Number(item.product.price),
          quantity: item.quantity,
          image: item.product.image
        })),
        paymentMethod: formData.paymentMethod,
        subtotal,
        deliveryCharge,
        total: grandTotal,
        userId: localStorage.getItem("userId"),
        userEmail: localStorage.getItem("userEmail"),
      };

      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to place order");
      }

      if (data.order) {
        clearCart(); // Empty cart after successful order
        navigate("/order-success", {
          state: {
            orderId: data.order._id,
            order: data.order,
          },
        });
      }
    } catch (error) {
      setError(error.message || "Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return null;
  }

  return (
    <div className="checkout-page-wrapper">
      <h1>Checkout</h1>

      <div className="checkout-container">
        <div className="checkout-form-section">
          <h2>Shipping Information</h2>
          <form onSubmit={handleSubmit} className="checkout-form">
            <div className="form-group-row">
              <div>
                <label htmlFor="name">Full Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>
              <div>
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="phone">Phone Number *</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                required
              />
            </div>

            <div>
              <label htmlFor="address">Delivery Address *</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter your complete address"
                rows="3"
                required
              />
            </div>

            <div className="form-group-row">
              <div style={{ width: "100%" }}>
                <label htmlFor="city">City *</label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter your city"
                  required
                />
              </div>
            </div>

            <h2>Payment</h2>

<div className="payment-method-container" style={{ margin: "15px 0" }}>

<label 
style={{ 
display: "block",
marginBottom: "8px",
fontWeight: "bold",
color: "#4a1c24"
}}>
Payment Method
</label>


<div style={{
display:"flex",
flexDirection:"column",
gap:"12px"
}}>

<label>

<input
type="radio"
name="paymentMethod"
value="Esewa"
checked={formData.paymentMethod === "Esewa"}
onChange={handleChange}
/>

<span style={{marginLeft:"8px"}}>
eSewa Mobile Wallet
</span>

</label>


<label>

<input
type="radio"
name="paymentMethod"
value="Cash on Delivery"
checked={formData.paymentMethod === "Cash on Delivery"}
onChange={handleChange}
/>

<span style={{marginLeft:"8px"}}>
Cash on Delivery
</span>

</label>


</div>

</div>

            {error && <div className="error-message">{error}</div>}

            <button
              type="submit"
              className="place-order-btn"
              disabled={loading}
            >
              {loading ? "Placing Order..." : "Place Order"}
            </button>
          </form>
        </div>

        <div className="order-summary-sidebar">
          <h2>Order Summary</h2>
          <div className="summary-items-list">
            {cart.map((item) => {
              const productId = item.product._id || item.product.id;
              return (
              <div key={productId} className="summary-item-card">
                <img src={item.product.image} alt={item.product.name} width="58" height="58" />
                <div className="summary-item-info">
                  <h4>{item.product.name}</h4>
                  <span>Qty: {item.quantity}</span>
                </div>
                <strong>Rs. {Number(item.product.price) * item.quantity}</strong>
              </div>
            );
            })}
          </div>

          <div className="summary-pricing">
            <div className="pricing-row">
              <span>Subtotal</span>
              <span>Rs. {subtotal}</span>
            </div>
            <div className="pricing-row">
              <span>Delivery Charge</span>
              <span>Rs. {deliveryCharge}</span>
            </div>
            <hr />
            <div className="pricing-row grand-total">
              <span>Grand Total</span>
              <span>Rs. {grandTotal}</span>
            </div>
          </div>

          <div className="back-link">
            <Link to="/cart">Back to Cart</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
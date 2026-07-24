import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API_URL from "../api";
import "../styles/profile.css";

function Profile() {
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    if (!isLoggedIn || !userId) {
      alert("Please login to view your profile.");
      navigate("/login");
      return;
    }
    fetchProfileAndOrders();
  }, [isLoggedIn, userId, navigate]);

  const fetchProfileAndOrders = async () => {
    try {
      setLoading(true);
      setError("");

      // 1. Fetch user data from backend
      const userResponse = await fetch(`${API_URL}/api/users/${userId}`);
      if (!userResponse.ok) {
        throw new Error("Failed to fetch user details.");
      }
      const userData = await userResponse.json();
      setUser(userData);

      // 2. Fetch user orders from backend
      const ordersResponse = await fetch(`${API_URL}/api/orders/user/${userId}`);
      if (!ordersResponse.ok) {
        throw new Error("Failed to fetch order history.");
      }
      const ordersData = await ordersResponse.json();
      setOrders(ordersData.orders || []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Error loading profile details.");
    } finally {
      setLoading(false);
    }
  };

  const toggleOrderDetails = (orderId) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
    } else {
      setExpandedOrder(orderId);
    }
  };

  if (loading) {
    return (
      <div className="profile-page-container">
        <div className="profile-loading">
          <div className="spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-page-container">
        <div className="profile-error-box">
          <h2>Error Loading Profile</h2>
          <p>{error}</p>
          <button onClick={fetchProfileAndOrders} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page-container">
      <div className="profile-layout">
        {/* User Card */}
        <div className="profile-card">
          <div className="profile-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
          </div>
          <h2 className="profile-name">{user?.name}</h2>
          <p className="profile-role">Registered Customer</p>

          <div className="profile-info-details">
            <div className="info-row">
              <span className="info-label">Email:</span>
              <span className="info-value">{user?.email}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Phone:</span>
              <span className="info-value">{user?.phone || "N/A"}</span>
            </div>
            <div className="info-row">
              <span className="info-label">User ID:</span>
              <span className="info-value id-code">{user?._id}</span>
            </div>
          </div>
        </div>

        {/* Order History */}
        <div className="order-history-section">
          <h2>Order History & Invoices</h2>
          {orders.length === 0 ? (
            <div className="no-orders-box">
              <p>You haven't placed any orders yet.</p>
              <Link to="/products" className="shop-now-btn">
                Shop Now
              </Link>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <div key={order._id} className="order-card">
                  <div 
                    className="order-header"
                    onClick={() => toggleOrderDetails(order._id)}
                  >
                    <div className="order-main-info">
                      <span className="order-id">Order ID: <span className="id-code">{order._id}</span></span>
                      <span className="order-date">Date: {new Date(order.orderDate).toLocaleDateString()}</span>
                    </div>
                    <div className="order-pricing-info">
                      <span className="order-total">Rs. {order.total}</span>
                      <span className="expand-indicator">
                        {expandedOrder === order._id ? "▲ Hide Details" : "▼ Show Details"}
                      </span>
                    </div>
                  </div>

                  {/* Order summary bar (always visible) */}
                  <div className="order-summary-tags">
                    <span className="payment-method-tag">
                      Method: <strong>{order.paymentMethod}</strong>
                    </span>
                    <span className={`status-badge payment-${(order.paymentStatus || 'Pending').toLowerCase()}`}>
                      Payment: {order.paymentStatus || "Pending"}
                    </span>
                    <span className={`status-badge order-${order.orderStatus.toLowerCase()}`}>
                      Shipment: {order.orderStatus}
                    </span>
                  </div>

                  {/* Expanded Items details & Invoice view */}
                  {expandedOrder === order._id && (
                    <div className="order-expanded-details">
                      <hr />
                      {order.transactionId && (
                        <div className="transaction-banner">
                          <span>eSewa Transaction ID:</span>
                          <code>{order.transactionId}</code>
                        </div>
                      )}

                      <h4>Items Purchased</h4>
                      <div className="expanded-products-list">
                        {order.products.map((item, idx) => (
                          <div key={idx} className="expanded-product-item">
                            <img src={item.image} alt={item.name} className="prod-img" />
                            <div className="prod-info">
                              <h5>{item.name}</h5>
                              <span className="prod-qty">Qty: {item.quantity}</span>
                            </div>
                            <span className="prod-price">Rs. {item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="expanded-shipping-address">
                        <h4>Shipping Address</h4>
                        <p>{order.customer.address}, {order.customer.city}</p>
                        <p>Recipient: {order.customer.name} ({order.customer.phone})</p>
                      </div>

                      <div className="order-invoice-actions">
                        <Link 
                          to={`/esewa-success?data=${window.btoa(JSON.stringify({
                            status: "COMPLETE",
                            transaction_code: order.transactionId || "N/A",
                            total_amount: order.total,
                            transaction_uuid: order._id,
                            product_code: "EPAYTEST"
                          }))}`}
                          className="view-invoice-link"
                        >
                          📄 View Official Invoice
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;

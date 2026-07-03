import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../styles/orderSuccess.css";

const OrderSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const order = location.state?.order;
  const orderId = location.state?.orderId;

  useEffect(() => {
    // If no order data, redirect to home
    if (!order && !orderId) {
      navigate('/');
    }
  }, [order, orderId, navigate]);

  if (!order) {
    return null;
  }

  return (
    <div className="order-success-page">
      <div className="order-success-box">
        <div className="success-icon">✓</div>
        <h1>Order Placed Successfully!</h1>
        <p className="success-message">
          Thank you for your order! We'll send you a confirmation email shortly.
        </p>

        <div className="order-success-details">
          <div>
            <span>Order ID</span>
            <strong>{order._id}</strong>
          </div>
          <div>
            <span>Payment Method</span>
            <strong>{order.paymentMethod}</strong>
          </div>
          <div>
            <span>Total Amount</span>
            <strong>Rs. {order.total}</strong>
          </div>
          <div>
            <span>Order Status</span>
            <strong>{order.orderStatus}</strong>
          </div>
        </div>

        <Link to="/products" className="continue-shopping-btn">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;

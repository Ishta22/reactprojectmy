import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../api";
import "../styles/adminOrders.css";

function ViewOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const validStatuses = ["Pending", "Packed", "Shipped", "Delivered"];

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/orders`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders");
      }

      setOrders(Array.isArray(data) ? data : data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setMessage("");
      setError("");

      const response = await fetch(`${API_URL}/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update status");
      }

      setMessage("Order status updated to " + newStatus);
      
      // Update local state dynamically without refetching
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId ? { ...order, orderStatus: newStatus } : order
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-orders-page">
      <div className="admin-orders-header">
        <div>
          <p className="admin-eyebrow">Order Management</p>
          <h1>View Customer Orders</h1>
        </div>
        <button onClick={() => navigate("/admin/dashboard")} className="back-dash-btn">
          Dashboard
        </button>
      </div>

      {message && <p className="admin-alert success">{message}</p>}
      {error && <p className="admin-alert error">{error}</p>}

      {loading ? (
        <p className="admin-empty">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="admin-empty">No orders placed yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-orders-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer Details</th>
                <th>Address</th>
                <th>Payment</th>
                <th>Ordered Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  {/* Date */}
                  <td>
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>

                  {/* Customer Details */}
                  <td>
                    <div className="customer-cell">
                      <strong>{order.customer?.name}</strong>
                      <span>{order.customer?.email}</span>
                      <span>{order.customer?.phone}</span>
                    </div>
                  </td>

                  {/* Address */}
                  <td>
                    <p className="address-cell">
                      {order.customer?.address}, {order.customer?.city} {order.customer?.postalCode}
                    </p>
                  </td>

                  {/* Payment */}
                  <td>{order.paymentMethod}</td>

                  {/* Ordered Items */}
                  <td>
                    <div className="items-list-cell">
                      {order.products.map((item, idx) => (
                        <div key={idx} className="item-detail-row">
                          <span>{item.name}</span>
                          <strong>x{item.quantity}</strong>
                        </div>
                      ))}
                    </div>
                  </td>

                  {/* Total */}
                  <td className="total-amount-cell">Rs. {order.total}</td>

                  {/* Status Dropdown */}
                  <td>
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className={`status-select ${order.orderStatus.toLowerCase()}`}
                    >
                      {validStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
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

export default ViewOrders;

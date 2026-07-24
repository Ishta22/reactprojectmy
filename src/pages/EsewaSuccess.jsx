import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import API_URL from "../api";
import "../styles/orderSuccess.css";

function EsewaSuccess({ clearCart }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [message, setMessage] = useState("Verifying Payment...");
  const [loading, setLoading] = useState(true);
  const [isVerified, setIsVerified] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [transactionId, setTransactionId] = useState("");

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    try {
      // 1. Get eSewa response data
      const encodedData = searchParams.get("data");

      if (!encodedData) {
        setMessage("Payment data not found");
        setLoading(false);
        return;
      }

      // Decode Base64 data from eSewa
      const decodedData = JSON.parse(window.atob(encodedData));
      console.log("eSewa Response:", decodedData);

      const {
        product_code,
        total_amount,
        transaction_uuid,
        status,
        transaction_code,
      } = decodedData;

      // Check eSewa status first
      if (status !== "COMPLETE") {
        setMessage("Payment was not completed by eSewa");
        setLoading(false);
        return;
      }

      // 2. Verify payment with backend status check
      const verifyResponse = await fetch(
        `${API_URL}/api/esewa/verify?product_code=${product_code}&total_amount=${total_amount}&transaction_uuid=${transaction_uuid}`
      );

      const verifyData = await verifyResponse.json();
      console.log("Verify Result:", verifyData);

      if (verifyData.status !== "COMPLETE") {
        setMessage("Payment verification failed at status check");
        setLoading(false);
        return;
      }

      // 3. Get pending order details saved on Checkout
      const pendingOrder = JSON.parse(localStorage.getItem("pendingOrder"));

      if (!pendingOrder) {
        setMessage("Order information missing from session");
        setLoading(false);
        return;
      }

      // Add payment and transaction details
      pendingOrder.paymentMethod = "Esewa";
      pendingOrder.paymentStatus = "Paid";
      pendingOrder.transactionId = transaction_code || transaction_uuid;

      // 4. Save order in MongoDB
      const orderResponse = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(pendingOrder),
      });

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(orderData.message || "Order creation failed");
      }

      // 5. Clear cart and session storage
      clearCart();
      localStorage.removeItem("pendingOrder");

      // Update local state to render Invoice
      setCreatedOrder(orderData.order);
      setTransactionId(transaction_code || transaction_uuid);
      setIsVerified(true);
      setLoading(false);
      setMessage("Payment Successful!");
    } catch (error) {
      console.error("Esewa Verification Error:", error);
      setMessage(error.message || "Something went wrong while verifying payment");
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="order-success-page">
        <div className="order-success-box">
          <div className="loading-spinner-container">
            <div className="spinner" style={{
              border: "4px solid #fff7fa",
              borderTop: "4px solid #d6336c",
              borderRadius: "50%",
              width: "40px",
              height: "40px",
              animation: "spin 1s linear infinite",
              margin: "0 auto 15px auto"
            }}></div>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
          <h1>{message}</h1>
          <p>Please do not close this window or navigate away.</p>
        </div>
      </div>
    );
  }

  if (!isVerified || !createdOrder) {
    return (
      <div className="order-success-page">
        <div className="order-success-box" style={{ borderColor: "#ffc9c9" }}>
          <div className="error-icon" style={{
            background: "#fa5252",
            borderRadius: "50%",
            color: "#ffffff",
            display: "inline-flex",
            fontSize: "28px",
            height: "62px",
            width: "62px",
            justifyContent: "center",
            alignItems: "center",
            fontWeight: "800",
            marginBottom: "18px"
          }}>✕</div>
          <h1 style={{ color: "#c92a2a" }}>Payment Failed</h1>
          <p>{message}</p>
          <Link to="/cart" className="continue-shopping-btn" style={{ background: "#fa5252" }}>
            Return to Cart
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="order-success-page esewa-success-page">
      <div className="order-success-box invoice-box" style={{ maxWidth: "680px" }}>
        <div className="no-print">
          <div className="success-icon" style={{ background: "#4fad30" }}>✓</div>
          <h1>Payment Successful!</h1>
          <p className="success-message">
            Thank you! Your payment has been verified successfully. Your invoice is generated below.
          </p>
        </div>

        {/* Generated Invoice Section */}
        <div className="invoice-container" id="printable-invoice" style={{
          textAlign: "left",
          border: "1px solid #e9ecef",
          borderRadius: "8px",
          padding: "24px",
          background: "#fff",
          boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
          marginTop: "10px"
        }}>
          {/* Invoice Header */}
          <div className="invoice-header" style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "2px solid #f1f3f5",
            paddingBottom: "15px",
            marginBottom: "20px"
          }}>
            <div>
              <h2 style={{ margin: 0, color: "#4a1c24", fontFamily: "'Playfair Display', serif" }}>BEAUTY STORE</h2>
              <span style={{ fontSize: "12px", color: "#868e96", textTransform: "uppercase", fontWeight: "bold" }}>Official Invoice</span>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: "0 0 4px 0", fontSize: "14px", color: "#495057" }}><strong>Date:</strong> {new Date(createdOrder.orderDate).toLocaleDateString()}</p>
              <p style={{ margin: 0, fontSize: "14px", color: "#495057" }}><strong>Order ID:</strong> {createdOrder._id}</p>
            </div>
          </div>

          {/* Details Row */}
          <div className="invoice-details-grid" style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
            marginBottom: "25px"
          }}>
            <div>
              <h4 style={{ margin: "0 0 8px 0", color: "#d6336c", textTransform: "uppercase", fontSize: "12px", letterSpacing: "1px" }}>Customer Details</h4>
              <p style={{ margin: "0 0 4px 0", fontSize: "14px" }}><strong>Name:</strong> {createdOrder.customer.name}</p>
              <p style={{ margin: "0 0 4px 0", fontSize: "14px" }}><strong>Email:</strong> {createdOrder.customer.email}</p>
              <p style={{ margin: "0 0 4px 0", fontSize: "14px" }}><strong>Phone:</strong> {createdOrder.customer.phone}</p>
              <p style={{ margin: 0, fontSize: "14px" }}><strong>Address:</strong> {createdOrder.customer.address}, {createdOrder.customer.city}</p>
            </div>
            <div>
              <h4 style={{ margin: "0 0 8px 0", color: "#d6336c", textTransform: "uppercase", fontSize: "12px", letterSpacing: "1px" }}>Payment Details</h4>
              <p style={{ margin: "0 0 4px 0", fontSize: "14px" }}><strong>Payment Method:</strong> eSewa Wallet</p>
              <p style={{ margin: "0 0 4px 0", fontSize: "14px" }}><strong>Transaction ID:</strong> <code style={{ background: "#f8f9fa", padding: "2px 6px", borderRadius: "4px", fontSize: "13px", fontWeight: "bold" }}>{transactionId}</code></p>
              <p style={{ margin: 0, fontSize: "14px" }}><strong>Payment Status:</strong> <span style={{ color: "#4fad30", fontWeight: "bold" }}>Successful (Paid)</span></p>
            </div>
          </div>

          {/* Products Table */}
          <h4 style={{ margin: "0 0 10px 0", color: "#d6336c", textTransform: "uppercase", fontSize: "12px", letterSpacing: "1px" }}>Purchased Products</h4>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            marginBottom: "20px",
            fontSize: "14px"
          }}>
            <thead>
              <tr style={{ background: "#f8f9fa", borderBottom: "1px solid #dee2e6" }}>
                <th style={{ textAlign: "left", padding: "8px", color: "#495057" }}>Product</th>
                <th style={{ textAlign: "right", padding: "8px", color: "#495057", width: "80px" }}>Price</th>
                <th style={{ textAlign: "center", padding: "8px", color: "#495057", width: "60px" }}>Qty</th>
                <th style={{ textAlign: "right", padding: "8px", color: "#495057", width: "100px" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {createdOrder.products.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid #e9ecef" }}>
                  <td style={{ padding: "10px 8px", color: "#212529" }}>{item.name}</td>
                  <td style={{ textAlign: "right", padding: "10px 8px", color: "#495057" }}>Rs. {item.price}</td>
                  <td style={{ textAlign: "center", padding: "10px 8px", color: "#495057" }}>{item.quantity}</td>
                  <td style={{ textAlign: "right", padding: "10px 8px", color: "#212529", fontWeight: "600" }}>Rs. {item.price * item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pricing Summary */}
          <div style={{
            width: "250px",
            marginLeft: "auto",
            display: "grid",
            gap: "8px",
            fontSize: "14px",
            borderTop: "1px dashed #dee2e6",
            paddingTop: "12px"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#868e96" }}>Subtotal:</span>
              <span style={{ color: "#495057" }}>Rs. {createdOrder.subtotal}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#868e96" }}>Delivery Charge:</span>
              <span style={{ color: "#495057" }}>Rs. {createdOrder.deliveryCharge}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "16px", fontWeight: "bold", borderTop: "1px solid #dee2e6", paddingTop: "8px", color: "#d6336c" }}>
              <span>Total Paid:</span>
              <span>Rs. {createdOrder.total}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="no-print" style={{
          display: "flex",
          justifyContent: "center",
          gap: "15px",
          marginTop: "30px"
        }}>
          <button onClick={handlePrint} className="continue-shopping-btn" style={{ background: "#495057", display: "inline-flex", alignItems: "center" }}>
            <span style={{ marginRight: "6px" }}>🖨️</span> Print Invoice
          </button>
          <Link to="/products" className="continue-shopping-btn">
            Continue Shopping
          </Link>
          <Link to="/profile" className="continue-shopping-btn" style={{ background: "#d6336c" }}>
            View Profile & Orders
          </Link>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-invoice, #printable-invoice * {
            visibility: visible;
          }
          #printable-invoice {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            padding: 0 !important;
            box-shadow: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

export default EsewaSuccess;

import { Link, useNavigate } from "react-router-dom";
import "../styles/navbar.css";

function AdminNavbar() {
  const navigate = useNavigate();

  const isAdmin = localStorage.getItem("isAdmin") === "true";

  const handleLogout = () => {
    localStorage.removeItem("isAdmin");
    localStorage.removeItem("adminEmail");
    localStorage.removeItem("adminToken");

    alert("Admin Logged Out Successfully!");
    navigate("/admin");
  };

  return (
    <nav>
      <h2>Beauty Store Admin</h2>

      <ul>
        {!isAdmin ? (
          <>
            <li>
              <Link to="/">Back to Store</Link>
            </li>
          </>
        ) : (
          <>
            <li>
              <Link to="/admin/dashboard">Dashboard</Link>
            </li>

            <li>
              <Link to="/admin/add-product">Add Product</Link>
            </li>

            <li>
              <Link to="/admin/view-products">View Products</Link>
            </li>

            <li>
              <Link to="/admin/view-orders">Orders</Link>
            </li>

            <li>
              <Link
                to="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  handleLogout();
                }}
              >
                Logout
              </Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}

export default AdminNavbar;
import { Link, useNavigate } from "react-router-dom";
import "../styles/navbar.css";

function Navbar({ cartCount }) {
  const navigate = useNavigate();

  const isLoggedIn = localStorage.getItem("isLoggedIn");

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");

    alert("Logged out successfully!");

    navigate("/login");

    window.location.reload();
  };

  return (
    <nav>
      <h2>Beauty Store</h2>

      <ul>
        <li>
          <Link to="/">Home</Link>
        </li>

        <li>
          <Link to="/products">Products</Link>
        </li>

        <li>
          <Link to="/cart">
            Cart ({cartCount})
          </Link>
        </li>

        <li>
          <Link to="/admin">Admin Panel</Link>
        </li>

        {isLoggedIn ? (
          <li>
            <Link
              to="/login"
              onClick={(e) => {
                e.preventDefault();
                handleLogout();
              }}
            >
              Logout
            </Link>
          </li>
        ) : (
          <>
            <li>
              <Link to="/signup">Signup</Link>
            </li>

            <li>
              <Link to="/login">Login</Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;

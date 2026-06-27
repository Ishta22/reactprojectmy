import { Link } from "react-router-dom";
import "../styles/navbar.css";

function Navbar() {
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
          <Link to="/cart">Cart</Link>
        </li>
        <li>
  <Link to="/signup">Signup</Link>
</li>

        <li>
          <Link to="/login">Login</Link>
        </li>
        
      </ul>
    </nav>
  );
}

export default Navbar;
import { Link } from "react-router-dom";
import "../styles/home.css";
import ProductCard from "../components/ProductCard";
import products from "../data/product";

function Home({ addToCart }) {
  // Use the first 3 products as featured products
  const featuredProducts = products.slice(0, 3);

  return (
    <div>
      <section className="hero">
        <div className="hero-text">
          <h1>Glow Naturally With Beauty Store</h1>
          <p>
            Premium skincare and beauty products for healthy glowing skin.
          </p>
          <Link to="/products">
            <button>Shop Now</button>
          </Link>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9"
            alt="beauty"
          />
        </div>
      </section>

      <section className="products">
        <h1>Featured Products</h1>
        <div className="products-grid">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              addToCart={addToCart}
            />
          ))}
        </div>
      </section>

      <section className="newsletter">
        <h1>Subscribe To Newsletter</h1>
        <p>Get beauty tips and offers directly in your inbox.</p>
        <input type="email" placeholder="Enter your email" />
        <button>Subscribe</button>
      </section>

      <footer className="footer">
        <h2>Beauty Store</h2>
        <p>© 2026 Beauty Store. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Home;
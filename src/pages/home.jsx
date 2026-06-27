import "../styles/home.css";

function Home() {
  return (
    <div>
      
      <section className="hero">
        <div className="hero-text">
          <h1>Glow Naturally With Beauty Store</h1>

          <p>
            Premium skincare and beauty products for healthy glowing skin.
          </p>

          <button>Shop Now</button>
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

          <div className="product-card">
            <img
              src="https://images.unsplash.com/photo-1620916566398-39f1143ab7be"
              alt=""
            />

            <h3>Face Serum</h3>

            <p>Rs.2500</p>

            <button>Add To Cart</button>
          </div>

          <div className="product-card">
            <img
              src="https://images.unsplash.com/photo-1556228578-8c89e6adf883"
              alt=""
            />

            <h3>Beauty Cream</h3>

            <p>Rs.2000</p>

            <button>Add To Cart</button>
          </div>

          <div className="product-card">
            <img
              src="https://images.unsplash.com/photo-1526045478516-99145907023c"
              alt=""
            />

            <h3>Skin Cleanser</h3>

            <p>Rs3500</p>

            <button>Add To Cart</button>
          </div>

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
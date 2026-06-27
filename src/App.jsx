import Navbar from "./components/navbar";

import Home from "./pages/home";
import Product from "./pages/product";
import Cart from "./pages/cart";
import Login from "./pages/login";
import Signup from "./pages/signup";

import { Routes, Route } from "react-router-dom";


function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </>
  );
}

export default App;
import { useState, useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/navbar";
import AdminNavbar from "./components/AdminNavbar";

import Home from "./pages/home";
import Product from "./pages/product";
import Cart from "./pages/cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/login";
import Signup from "./pages/signup";
import ProductDetails from "./pages/ProductDetails";
import OrderSuccess from "./pages/OrderSuccess";

import EsewaSuccess from "./pages/EsewaSuccess";
import Profile from "./pages/Profile";


import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AddProduct from "./pages/AddProduct";
import ViewProducts from "./pages/ViewProducts";
import ViewOrders from "./pages/ViewOrders";


function AdminRoute({ children }) {

  const isAdmin =
    localStorage.getItem("isAdmin") === "true";

  return isAdmin
    ? children
    : <Navigate to="/admin" replace />;
}



function App() {

  const location = useLocation();

  const isAdminPage =
    location.pathname.startsWith("/admin");


    const [cart, setCart] = useState(() => {

      const userEmail = localStorage.getItem("userEmail");
    
      if (!userEmail) {
        return [];
      }
    
      const savedCart =
        localStorage.getItem(`cart_${userEmail}`);
    
      return savedCart
        ? JSON.parse(savedCart)
        : [];
    
    });



    useEffect(() => {

      const userEmail = localStorage.getItem("userEmail");
    
      if (userEmail) {
    
        localStorage.setItem(
          `cart_${userEmail}`,
          JSON.stringify(cart)
        );
    
      }
    
    }, [cart]);
    useEffect(() => {

      const userEmail = localStorage.getItem("userEmail");
    
      if (userEmail) {
    
        const savedCart = localStorage.getItem(
          `cart_${userEmail}`
        );
    
        if (savedCart) {
          setCart(JSON.parse(savedCart));
        } else {
          setCart([]);
        }
    
      } else {
        setCart([]);
      }
    
    }, []);




  const addToCart = (product) => {

    setCart((prevCart)=>{

      const productId =
        product._id || product.id;


      const existing =
        prevCart.find(
          item =>
          (item.product._id ||
           item.product.id) === productId
        );


      if(existing){

        return prevCart.map(item=>

          (item.product._id ||
           item.product.id) === productId

          ?

          {
            ...item,
            quantity:item.quantity + 1
          }

          :

          item

        );

      }



      return [
        ...prevCart,
        {
          product,
          quantity:1
        }
      ];


    });

  };





  const increaseQuantity=(productId)=>{

    setCart(prevCart=>

      prevCart.map(item=>

        (item.product._id ||
         item.product.id) === productId

        ?

        {
          ...item,
          quantity:item.quantity + 1
        }

        :

        item

      )

    );

  };





  const decreaseQuantity=(productId)=>{

    setCart(prevCart=>

      prevCart

      .map(item=>

        (item.product._id ||
         item.product.id) === productId

        ?

        {
          ...item,
          quantity:item.quantity - 1
        }

        :

        item

      )


      .filter(
        item=>item.quantity > 0
      )

    );


  };






  const removeFromCart=(productId)=>{


    setCart(prevCart=>

      prevCart.filter(item=>

        (item.product._id ||
         item.product.id)
         !== productId

      )

    );


  };





  const clearCart=()=>{

    setCart([]);

  };





  const totalItemsCount =
    cart.reduce(
      (sum,item)=>
      sum + item.quantity,
      0
    );





return (

<>


{
isAdminPage

?

<AdminNavbar />

:

<Navbar cartCount={totalItemsCount}/>

}




<Routes>


{/* CUSTOMER ROUTES */}



<Route
path="/"
element={
<Home
addToCart={addToCart}
/>
}
/>



<Route
path="/products"
element={
<Product
addToCart={addToCart}
/>
}
/>




<Route
path="/product/:id"
element={
<ProductDetails
addToCart={addToCart}
/>
}
/>




<Route
path="/cart"
element={

<Cart

cart={cart}

increaseQuantity={
increaseQuantity
}

decreaseQuantity={
decreaseQuantity
}

removeFromCart={
removeFromCart
}

clearCart={
clearCart
}

/>

}
/>




<Route
path="/checkout"
element={

<Checkout

cart={cart}

clearCart={
clearCart
}

/>

}
/>




<Route
path="/order-success"
element={
<OrderSuccess />
}
/>





{/* ESEWA CALLBACK */}

<Route

path="/esewa-success"

element={

<EsewaSuccess
clearCart={clearCart}
/>

}

/>

<Route
path="/profile"
element={<Profile />}
/>





<Route
path="/login"
element={<Login />}
/>




<Route
path="/signup"
element={<Signup />}
/>





{/* ADMIN ROUTES */}



<Route
path="/admin"
element={
<AdminLogin />
}
/>




<Route

path="/admin/dashboard"

element={

<AdminRoute>

<AdminDashboard />

</AdminRoute>

}

/>





<Route

path="/admin/add-product"

element={

<AdminRoute>

<AddProduct />

</AdminRoute>

}

/>





<Route

path="/admin/view-products"

element={

<AdminRoute>

<ViewProducts />

</AdminRoute>

}

/>





<Route

path="/admin/view-orders"

element={

<AdminRoute>

<ViewOrders />

</AdminRoute>

}

/>



</Routes>



</>

);


}



export default App;

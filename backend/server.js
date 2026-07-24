const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");
const Product = require("./models/Product");
const Order = require("./models/Order");
const CryptoJS = require("crypto-js");
const esewaRoutes = require("./routes/esewa");

const app = express();

// =======================
// Middlewares
// =======================
app.use(cors());
app.use(express.json());
app.use("/api/esewa", esewaRoutes);


// =======================
// MongoDB Connection
// =======================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected!");
    console.log("Database:", mongoose.connection.name);
  })
  .catch((err) => {
    console.log("MongoDB Connection Error:");
    console.log(err);
  });

mongoose.connection.on("connected", () => {
  console.log("Connection Established");
});

mongoose.connection.on("error", (err) => {
  console.log("Connection Error:", err);
});

mongoose.connection.on("disconnected", () => {
  console.log("MongoDB Disconnected");
});

// =======================
// Signup
// =======================
app.post("/api/signup", async (req, res) => {
  try {
    console.log("===== SIGNUP =====");
    console.log("Ready State:", mongoose.connection.readyState);
    console.log("Database:", mongoose.connection.name);

    const { name, email, phone, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email is already registered!",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      phone,
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json({
      message: "Signup Successful!",
    });
  } catch (error) {
    console.log("Signup Error:");
    console.log(error);

    res.status(500).json({
      message: "Error signing up: " + error.message,
    });
  }
});

// =======================
// Login
// =======================
app.post("/api/login", async (req, res) => {
  try {
    console.log("===== LOGIN =====");
    console.log("Ready State:", mongoose.connection.readyState);
    console.log("Database:", mongoose.connection.name);

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Email not found!",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(400).json({
        message: "Incorrect password!",
      });
    }

    res.status(200).json({
      message: "Login Successful!",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.log("========== PRODUCT ERROR ==========");
    console.log(error);
  
    res.status(500).json({
      message: error.message,
    });
  }
});

// =========================
// Get User Profile details
// =========================
app.get("/api/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({
        message: "User not found!"
      });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({
      message: "Server error while fetching user profile",
      error: error.message
    });
  }
});

// =========================
// Add Product Route
// =========================
app.post("/api/products", async (req, res) => {
  console.log("===== ADD PRODUCT REQUEST =====");
  console.log(req.body);
  try {
    const {
      name,
      category,
      brand,
      price,
      description,
      image,
      stock,
    } = req.body;

    const newProduct = new Product({
      name,
      category,
      brand,
      price,
      description,
      image,
      stock,
    });

    await newProduct.save();

    res.status(201).json({
      message: "Product Added Successfully!",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Error adding product",
    });
  }
});

// =========================
// Get All Products
// =========================
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find();

    res.status(200).json(products);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Error fetching products",
    });
  }
});

// =========================
// Get Single Product
// =========================
app.get("/api/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json(product);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Error fetching product",
    });
  }
});

// =========================
// Update Product
// =========================
app.put("/api/products/:id", async (req, res) => {
  try {
    const {
      name,
      category,
      brand,
      price,
      description,
      image,
      stock,
    } = req.body;

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name,
        category,
        brand,
        price,
        description,
        image,
        stock,
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!updatedProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product updated successfully!",
      product: updatedProduct,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Error updating product",
    });
  }
});

// =========================
// Delete Product
// =========================
app.delete("/api/products/:id", async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);

    if (!deletedProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product deleted successfully!",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Error deleting product",
    });
  }
});
// =============================================
// ORDER ROUTES
// =============================================

// Import Order model at the top with other imports
// Add this line with your other imports at the top:
// const Order = require('./models/Order');

// Create a new order
app.post("/api/orders", async (req, res) => {
  try {
    const {
      customer,
      products,
      paymentMethod,
      subtotal,
      deliveryCharge,
      total,
      userId,
      userEmail,
      transactionId,
      paymentStatus,
    } = req.body;

    // Validate required fields
    if (!customer || !products || !paymentMethod || subtotal === undefined || !total) {
      return res.status(400).json({
        message: "Please provide all required fields"
      });
    }

    // Validate customer fields (postalCode is now optional)
    if (!customer.name || !customer.email || !customer.phone || 
        !customer.address || !customer.city) {
      return res.status(400).json({
        message: "Please provide complete customer information"
      });
    }

    // Validate products array
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        message: "Please add at least one product"
      });
    }

    let resolvedUserId = userId;

    if (!resolvedUserId && userEmail) {
      const user = await User.findOne({ email: userEmail });
      resolvedUserId = user?._id;
    }

    if (!resolvedUserId) {
      return res.status(400).json({
        message: "Please login again before placing your order"
      });
    }

    // Create new order
    const newOrder = new Order({
      customer,
      products,
      paymentMethod,
      subtotal,
      deliveryCharge: deliveryCharge || 50,
      total,
      userId: resolvedUserId,
      transactionId,
      paymentStatus: paymentStatus || 'Pending'
    });

    const savedOrder = await newOrder.save();

    res.status(201).json({
      message: "Order placed successfully!",
      order: savedOrder
    });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({
      message: "Server error while placing order",
      error: error.message
    });
  }
});

// Get all orders for a user
app.get("/api/orders/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const orders = await Order.find({ userId }).sort({ orderDate: -1 });
    
    res.status(200).json({
      orders
    });
  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({
      message: "Server error while fetching orders",
      error: error.message
    });
  }
});

// Get specific order by ID
app.get("/api/orders/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId)
      .populate('userId', 'name email');
    
    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.status(200).json({
      order
    });
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({
      message: "Server error while fetching order",
      error: error.message
    });
  }
});

// Get all orders (Admin only - will add protection later)
app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email')
      .sort({ orderDate: -1 });

    res.status(200).json({
      orders
    });
  } catch (error) {
    console.error("Error fetching all orders:", error);
    res.status(500).json({
      message: "Server error while fetching orders",
      error: error.message
    });
  }
});

// =========================
// Update Order Status (Admin)
// =========================
app.put("/api/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = ["Pending", "Packed", "Shipped", "Delivered"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status value",
      });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: status },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      message: "Order status updated successfully!",
      order: updatedOrder,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error updating order status",
    });
  }
});

// =======================
// Home
// =======================
app.get("/", (req, res) => {
  res.send("Beauty Store Backend is Running!");
});

// =======================
// Start Server
// =======================
const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

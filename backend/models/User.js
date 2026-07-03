const mongoose = require("mongoose");

// A schema describes what fields a user document will have in MongoDB
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true, // prevents duplicate emails in the database
  },
  phone: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
});

// Create the model using the schema
const User = mongoose.model("User", userSchema);

module.exports = User;

import { useState } from "react";
import API_URL from "../api";
import "../styles/auth.css";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (name === "") {
      alert("Enter name");
    } else if (!email.includes("@")) {
      alert("Email must contain @");
    } else if (phone.length !== 10) {
      alert("Phone number must be 10 digits");
    } else if (password.length < 8) {
      alert("Password must be 8 characters");
    } else if (password !== confirmPassword) {
      alert("Passwords do not match");
    } else {
      try {
        const response = await fetch(`${API_URL}/api/signup`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name,
            email: email,
            phone: phone,
            password: password,
          }),
        });

        const data = await response.json();

        if (response.ok) {
          alert("Signup Successful! " + data.message);
        } else {
          alert("Signup Failed: " + data.message);
        }
      } catch (error) {
        alert("Server Error: " + error.message);
      }
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Create Account</h1>

        <input
          type="text"
          placeholder="Full Name"
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="text"
          placeholder="Phone Number"
          onChange={(e) => setPhone(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <input
          type="password"
          placeholder="Confirm Password"
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <button type="submit">Sign Up</button>
      </form>
    </div>
  );
}

export default Signup;

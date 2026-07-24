const express = require("express");
const CryptoJS = require("crypto-js");

const router = express.Router();

// eSewa Test Credentials
const PRODUCT_CODE = "EPAYTEST";
const SECRET_KEY = "8gBm/:&EnhH.1/q";

// ==============================
// Generate Signature
// ==============================
router.post("/signature", (req, res) => {
  try {
    const { total_amount } = req.body;

    const transaction_uuid = Date.now().toString();

    const message = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${PRODUCT_CODE}`;

    const hash = CryptoJS.HmacSHA256(message, SECRET_KEY);

    const signature = CryptoJS.enc.Base64.stringify(hash);

    res.json({
      success: true,
      amount: total_amount,
      tax_amount: 0,
      total_amount,
      transaction_uuid,
      product_code: PRODUCT_CODE,
      product_service_charge: 0,
      product_delivery_charge: 0,

      success_url: "http://localhost:5173/esewa-success",
failure_url: "http://localhost:5173/cart",

      signed_field_names:
        "total_amount,transaction_uuid,product_code",

      signature,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

// ========================================
// Verify Payment
// ========================================
router.get("/verify", async (req, res) => {
  try {
    const {
      product_code,
      total_amount,
      transaction_uuid,
    } = req.query;

    const url = `https://rc-epay.esewa.com.np/api/epay/transaction/status/?product_code=${product_code}&total_amount=${total_amount}&transaction_uuid=${transaction_uuid}`;

    const response = await fetch(url);

    const data = await response.json();

    res.json(data);
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

module.exports = router;
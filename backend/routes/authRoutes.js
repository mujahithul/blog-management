const express = require("express");
const { register, login } = require("../controllers/authController");

const router = express.Router();

// sanity: both must be functions
if (typeof register !== "function" || typeof login !== "function") {
  console.error("authController exports invalid:", { register: typeof register, login: typeof login });
  throw new Error("authController did not export register/login functions");
}

router.post("/register", register);
router.post("/login", login);

module.exports = router;

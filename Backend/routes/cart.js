
const express = require("express");
const router = express.Router();

const isloggedin = require("../middlewares/isloggedin");

const {
    addtocart,
    getcart,
    updatecart,
    removecart,
    clearcart
} = require("../controllers/cart-controller");

// Add product
router.post("/add", isloggedin, addtocart);

// Get user's cart
router.get("/", isloggedin, getcart);

// Update quantity
router.put("/update/:productId", isloggedin, updatecart);

// Remove product
router.delete("/remove/:productId", isloggedin, removecart);

// Clear cart
router.delete("/clear", isloggedin, clearcart);

module.exports = router;

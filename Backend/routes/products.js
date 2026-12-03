
const express = require("express")
const router = express.Router()

const { createproduct, getproducts } = require("../controllers/products")

router.post("/", createproduct)
router.get("/", getproducts)

module.exports = router

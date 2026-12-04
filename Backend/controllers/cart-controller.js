
const userModel = require("../models/users");
const productModel = require("../models/products");

// ADD PRODUCT TO CART
const addtocart = async (req, res) => {
    try {

        const { productId } = req.body;

        // Find logged-in user
        const user = await userModel.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Check whether product exists
        const product = await productModel.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Check stock
        if (product.stock < 1) {
            return res.status(400).json({
                success: false,
                message: "Product is out of stock"
            });
        }

        // Check whether product already exists in cart
        const existingItem = user.cart.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {

            if (existingItem.quantity >= product.stock) {
                return res.status(400).json({
                    success: false,
                    message: "Not enough stock available"
                });
            }

            existingItem.quantity += 1;

        } else {

            user.cart.push({
                product: productId,
                quantity: 1
            });

        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Product added to cart"
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};


// GET USER CART
const getcart = async (req, res) => {
    try {

        const user = await userModel
            .findById(req.user.id)
            .populate("cart.product");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            cart: user.cart
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};


// UPDATE PRODUCT QUANTITY
const updatecart = async (req, res) => {
    try {

        const { productId } = req.params;
        const { quantity } = req.body;

        const newQuantity = Number(quantity);

        if (!Number.isInteger(newQuantity) || newQuantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer"
            });
        }

        const user = await userModel.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const cartItem = user.cart.find(
            item => item.product.toString() === productId
        );

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: "Product not found in cart"
            });
        }

        const product = await productModel.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product no longer exists"
            });
        }

        if (newQuantity > product.stock) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available stock"
            });
        }

        cartItem.quantity = newQuantity;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Cart quantity updated"
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};


// REMOVE PRODUCT FROM CART
const removecart = async (req, res) => {
    try {

        const { productId } = req.params;

        const user = await userModel.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.cart = user.cart.filter(
            item => item.product.toString() !== productId
        );

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Product removed from cart"
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};


// CLEAR ENTIRE CART
const clearcart = async (req, res) => {
    try {

        const user = await userModel.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.cart = [];

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully"
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};


module.exports = {
    addtocart,
    getcart,
    updatecart,
    removecart,
    clearcart
};


const productmodel = require("../models/products")

const createproduct = async (req, res) => {
    try {
        const { name, description, price, image, category, stock } = req.body

        const product = await productmodel.create({
            name,
            description,
            price,
            image,
            category,
            stock
        })

        return res.status(201).json({
            success: true,
            message: "Product created successfully",
            product
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

const getproducts = async (req, res) => {
    try {
        const products = await productmodel.find()

        return res.json({
            success: true,
            products
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

module.exports = { createproduct, getproducts }

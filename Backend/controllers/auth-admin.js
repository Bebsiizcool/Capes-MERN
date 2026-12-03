
const adminmodel = require("../models/admin")
const generatetoken = require("../utils/admin-token")

const admin = async (req, res) => {
    let { email, password } = req.body

    let existingadmin = await adminmodel.findOne({ email })

    if (!existingadmin) {
        return res.json({
            success: false,
            message: "Admin not found"
        })
    }

    // Verify password here using bcrypt
    // if (!isMatch) return res.json({ success: false })

    const token = generatetoken(existingadmin)

    res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax"
    })

    return res.json({
        success: true,
        message: "Admin logged in successfully"
    })
}

module.exports = { admin }

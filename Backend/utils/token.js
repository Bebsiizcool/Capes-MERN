const jwt = require("jsonwebtoken")

const generatetoken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            email: user.email
        },
        process.env.JWT_TOKEN,
        {
            expiresIn: "7d"
        }
    )
}

module.exports = generatetoken
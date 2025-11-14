import userModel from "../models/userModel.js";

export const getUserData = async (req, res) => {
    try {
        const user = await userModel.findById(req.user.id); // Changed from req.userId
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }
        res.json({
            success: true,
            userData: {
                name: user.name,
                username: user.username,
                verified: user.isVerified,
                admin: user.isAdmin,
                email: user.email
            }
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};
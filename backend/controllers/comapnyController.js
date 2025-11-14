import userModel from "../models/userModel.js";
import bcrypt from "bcryptjs";
const Login = async (req,res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.json({
            success: false,
            message: "Email and password are required",
        });
    }

    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({
                success: false,
                message: "User does not exist",
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.json({
                success: false,
                message: "Invalid password",
            });
        }
        res.json({
            success:true,
            userData: {
                name: user.name,
                username: user.username,
                verified: user.isVerified,
                admin: user.isAdmin,
                email: user.email,
                profilePicture:user.avatar,
                id: user._id,
            }
        })
        console.log("userloggedin in from a comapny route")
    }catch(error){
        res.json({success:false, message:`error accoupied while login error: ${error.message}`})
    }
}

export default Login;
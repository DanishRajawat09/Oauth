import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import transporter from "../config/nodemailer.js";

export const register = async (req, res) => {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
        return res.json({
            success: false,
            message: "Missing details",
        });
    }

    try {
        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.json({
                success: false,
                message: "User already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new userModel({
            name,
            username,
            email,
            password: hashedPassword,
        });

        await user.save();

        // 🔹 FIXED: Use consistent JWT_SECRET (not RSA keys)
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: "7d",
        });

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        // 🔹 ADDED: Set session for OAuth compatibility
        req.session.userId = user._id;

        // Sending welcome email
        const mailOptions = {
            from: process.env.MAIL_FROM,
            to: email,
            subject: "Welcome to Zenuxs Cloud IDE",
            text: `Welcome to Zenuxs Cloud IDE. Your account has been created with email id: ${email}`
        };

        await transporter.sendMail(mailOptions);
        
        return res.json({ 
            success: true,
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                username: user.username
            }
        });
    } catch (err) {
        res.json({
            success: false,
            message: `Registration error: ${err.message}`,
        });
    }
};

export const login = async (req, res) => {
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

        // Create JWT token with consistent signing
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: "7d",
        });

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        // 🔹 ADDED: Set session for OAuth compatibility
        req.session.userId = user._id;

        return res.json({ 
            success: true,
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                username: user.username,
                isVerified: user.isVerified
            }
        });
    } catch (err) {
        res.json({
            success: false,
            message: `Login error: ${err.message}`,
        });
    }
};

export const logout = async (req, res) => {
    try {
        // Clear JWT cookie
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
        });

        // 🔹 ADDED: Clear session for OAuth compatibility
        req.session.destroy((err) => {
            if (err) {
                console.error('Session destroy error:', err);
                return res.json({
                    success: false,
                    message: "Logout error: Could not clear session",
                });
            }
            
            return res.json({
                success: true,
                message: "Logged Out",
            });
        });

    } catch (err) {
        res.json({
            success: false,
            message: `Logout error: ${err.message}`,
        });
    }
};

export const sendVerifyOtp = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id; // Handle both formats
        if (!userId) {
            return res.json({ success: false, message: "Not Authorized" });
        }

        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        if (user.isVerified) {
            return res.json({ success: false, message: "Account is already verified" });
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));

        user.verifyOtp = otp;
        user.verifyOtpExp = Date.now() + 24 * 60 * 60 * 1000;
        await user.save(); 

        const mailOptions = {
            from: process.env.MAIL_FROM,
            to: user.email,
            subject: "Account verification OTP",
            text: `Your OTP is ${otp}. Verify your account using this OTP.`
        };

        await transporter.sendMail(mailOptions);
        res.json({ success: true, message: "Verification OTP sent" });
    } catch (error) {
        res.json({
            success: false,
            message: `Verification error: ${error.message}`,
        });
    }
};

export const verifyEmail = async (req, res) => {
    const userId = req.user?.id || req.user?._id; // Handle both formats
    const { otp } = req.body; 

    if (!otp) {
        return res.json({ success: false, message: "Missing OTP" });
    }
    
    try {
        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }
        
        if (user.verifyOtp === "" || user.verifyOtp !== otp) {
            return res.json({ success: false, message: "Invalid OTP" });
        }
        
        if (user.verifyOtpExp < Date.now()) {
            return res.json({ success: false, message: "OTP expired" });
        }

        user.isVerified = true;
        user.verifyOtp = "";
        user.verifyOtpExp = 0;

        await user.save();
        return res.json({ success: true, message: "Email verified successfully" });
    } catch (error) {
        res.json({ success: false, message: `Error while verifying OTP: ${error.message}` });
    }
};

export const isAuth = async (req, res) => {
    try {
        // Return user info if authenticated
        if (req.user) {
            return res.json({
                success: true,
                user: {
                    id: req.user._id || req.user.id,
                    name: req.user.name,
                    email: req.user.email,
                    username: req.user.username,
                    isVerified: req.user.isVerified
                }
            });
        } else {
            return res.json({
                success: false,
                message: "Not authenticated"
            });
        }
    } catch (error) {
        res.json({ success: false, message: error.message });
    }    
};

export const sendResetOtp = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.json({ success: false, message: "Email is required" });
    }

    try {
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "User does not exist" });
        }

        // Generate OTP only if user exists
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.resetOtp = otp;
        user.resetOtpExp = Date.now() + 2 * 60 * 60 * 1000; // 2 hours
        await user.save();

        const mailOptions = {
            from: process.env.MAIL_FROM,
            to: user.email,
            subject: "Password Reset OTP",
            text: `Your Password reset OTP is ${otp}. Reset your account's password using this OTP.`
        };

        await transporter.sendMail(mailOptions);

        return res.json({ success: true, message: "Password reset OTP sent" });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
        return res.json({ success: false, message: "Email, OTP, and newPassword are required" });
    }

    try {
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        if (!user.resetOtp || user.resetOtp !== otp) {
            return res.json({ success: false, message: "Invalid OTP" });
        }

        if (user.resetOtpExp < Date.now()) {
            return res.json({ success: false, message: "OTP expired" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetOtp = "";
        user.resetOtpExp = 0;
        await user.save();

        return res.json({ success: true, message: "Password changed successfully" });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};
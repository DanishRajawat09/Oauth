import React, { useState, useRef } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./ForgotPassword.css";

const ForgotPassword = () => {
    const [step, setStep] = useState(1); // 1 = email input, 2 = OTP + new password
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState(new Array(6).fill(""));
    const [newPassword, setNewPassword] = useState("");
    const inputRefs = useRef([]);

    const sendResetOtp = async () => {
        if (!email) {
            toast.error("Please enter your email");
            return;
        }
        try {
            const res = await axios.post(
                "http://localhost:8000/auth/send-reset-otp",
                { email },
                { withCredentials: true }
            );
            if (res.data.success) {
                toast.success("OTP sent to your email");
                setStep(2);
            } else {
                toast.error(res.data.message || "Failed to send OTP");
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Server error");
        }
    };

    const handleOtpChange = (value, index) => {
        if (/^[0-9]?$/.test(value)) {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);
            if (value && index < 5) {
                inputRefs.current[index + 1].focus();
            }
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    const resetPassword = async () => {
        const enteredOtp = otp.join("");
        if (!enteredOtp || enteredOtp.length !== 6) {
            toast.error("Please enter all 6 digits");
            return;
        }
        if (!newPassword || newPassword.length < 8) {
            toast.error("Password must be at least 8 characters");
            return;
        }

        try {
            const res = await axios.post(
                "http://localhost:8000/auth/reset-password",
                { email, otp: enteredOtp, newPassword },
                { withCredentials: true }
            );
            if (res.data.success) {
                toast.success("Password reset successfully");
                // Optionally redirect to login
            } else {
                toast.error(res.data.message || "Failed to reset password");
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Server error");
        }
    };

    return (
        <div className="reset-container">
            <ToastContainer position="top-right" autoClose={3000} />
            <div className="reset-box">
                <h1>Reset Password</h1>

                {step === 1 && (
                    <div className="step-email">
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <button onClick={sendResetOtp}>Send OTP</button>
                    </div>
                )}

                {step === 2 && (
                    <div className="step-otp">
                        <div className="otp-inputs">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    type="text"
                                    maxLength="1"
                                    value={digit}
                                    onChange={(e) =>
                                        handleOtpChange(e.target.value, index)
                                    }
                                    onKeyDown={(e) =>
                                        handleKeyDown(e, index)
                                    }
                                    ref={(el) => (inputRefs.current[index] = el)}
                                />
                            ))}
                        </div>

                        <input
                            type="password"
                            placeholder="New Password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />

                        <button onClick={resetPassword}>Submit</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;

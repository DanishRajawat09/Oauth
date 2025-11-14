import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./VerifyEmail.css";

const VerifyEmail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { email, redirectUrl } = location.state || {}; // from Register

    const [otp, setOtp] = useState(new Array(6).fill(""));
    const inputRefs = useRef([]);

    useEffect(() => {
        if (email) sendOtp();
    }, [email]);

    const sendOtp = async () => {
        try {
            const res = await axios.post(
                "http://localhost:8000/auth/send-verify-otp",
                { email },
                { withCredentials: true }
            );
            if (res.data.success) toast.success("OTP sent successfully!");
            else toast.error(res.data.message || "Failed to send OTP");
        } catch (err) {
            toast.error(err.response?.data?.message || "Error sending OTP");
        }
    };

    const handleChange = (value, index) => {
        if (/^[0-9]?$/.test(value)) {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);
            if (value && index < 5) inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    const handleSubmit = async () => {
        const enteredOtp = otp.join("");
        if (!enteredOtp || enteredOtp.length !== 6) {
            toast.error("Please enter all 6 digits");
            return;
        }

        try {
            const res = await axios.post(
                "http://localhost:8000/auth/verify-account",
                { email, otp: enteredOtp },
                { withCredentials: true }
            );

            if (res.data.success) {
                toast.success("Account verified successfully!");
                setTimeout(() => {
                    if (redirectUrl && redirectUrl.startsWith("http")) {
                        window.location.href = redirectUrl; // external
                    } else {
                        navigate("/"); // default
                    }
                }, 1000);
            } else {
                toast.error(res.data.message || "Verification failed");
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Error verifying account");
        }
    };

    return (
        <div className="verify-container">
            <ToastContainer position="top-right" autoClose={3000} />
            <div className="verify-box">
                <h1>Verify Your Account</h1>
                {email && <p className="email-display">{email}</p>}

                <div className="otp-inputs">
                    {otp.map((digit, index) => (
                        <input
                            key={index}
                            type="text"
                            maxLength="1"
                            value={digit}
                            onChange={(e) => handleChange(e.target.value, index)}
                            onKeyDown={(e) => handleKeyDown(e, index)}
                            ref={(el) => (inputRefs.current[index] = el)}
                        />
                    ))}
                </div>

                <div className="button-group">
                    <button onClick={handleSubmit}>Submit</button>
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;

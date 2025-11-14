import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from "axios";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "./Register.css";

const Register = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const redirectUrl = queryParams.get("redirect"); // read ?redirect=...

    const [name, setFullName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleSubmit = async () => {
        if (!name || !username || !email || !password || !confirmPassword) {
            toast.error("Please fill all fields");
            return;
        }
        if (password.length < 8) {
            toast.error("Password must be at least 8 characters long");
            return;
        }
        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        try {
            const res = await axios.post(
                "http://localhost:8000/auth/register",
                { name, username, email, password },
                { withCredentials: true }
            );

            if (res.data.success) {
                toast.success("Registration successful. Verify your email.");
                setTimeout(() => {
                    // Redirect to /verify page, pass email & redirectUrl in state
                    navigate("/verify", { state: { email, redirectUrl } });
                }, 1000);
            } else {
                toast.error(res.data.message || "Registration failed");
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Server error");
        }
    };

    return (
        <div className='main'>
            <ToastContainer position="top-right" autoClose={3000} />
            <div className='main2'>
                <h1>Register</h1>
                <div className='input'>
                    <input 
                        type="text" 
                        placeholder='Full Name' 
                        value={name}
                        onChange={(e) => setFullName(e.target.value)}
                    />
                    <input 
                        type="text" 
                        placeholder='Username' 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                    <input 
                        type="text" 
                        placeholder='Email' 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <input 
                        type="password" 
                        placeholder='Password (min 8 chars)' 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <input 
                        type="password" 
                        placeholder='Confirm Password' 
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                    <button onClick={handleSubmit}>Submit</button>
                </div>
                <div>
                    <Link to="/login"><p>Already have an account? Login</p></Link>
                </div>
            </div>
        </div>
    );
};

export default Register;

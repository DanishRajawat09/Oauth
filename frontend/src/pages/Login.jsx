import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from "axios";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "./Login.css";

const Login = () => {
    const navigate = useNavigate(); 
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async () => {
        if (!email || !password) {
            toast.error("Please fill all fields");
            return;
        }

        try {
            const res = await axios.post(
                "http://localhost:8000/auth/login",
                { email, password },
                { withCredentials: true }
            );

            if (res.data.success) {
                toast.success("Login successful!");
                navigate("/")
            } else {
                toast.error(res.data.message || "Login failed");
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Server error");
        }
    };

    return (
        <div className='main'>
            <ToastContainer position="top-right" autoClose={3000} />
            <div className='main2'>
                <h1>Login</h1>
                <div className='input'>
                    <input 
                        type="text" 
                        placeholder='Email' 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)} 
                    />
                    <input 
                        type="password" 
                        placeholder='Password'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)} 
                    />
                    <button onClick={handleSubmit}>Submit</button>
                </div>
                <div>
                    <p>Don't have an account?</p>
                    <Link to="/register">Register</Link>
                    <p>Don't remember password?</p>
                    <Link to="/forgot-password">Forgot Password</Link>
                </div>
            </div>
        </div>
    );
};

export default Login;

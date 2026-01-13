import React from 'react'
import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function LoginPage() {
    const [usermail, setUsermail] = useState('');
    const [userpass, setUserpass] = useState('');
    const [place, setPlace] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (usermail === '' || userpass === '' || place === '') {
            alert('Please fill in all fields');
            return;
        }

        setLoading(true);
        alert(`Logging in with Usermail: ${usermail}, Password: ${userpass} and Place: ${place}`);

        axios.post("http://localhost:5000/login", {
            usermail: usermail,
            userpass: userpass,
            place: place
        }).then((res) => {
            console.log(res.data);
            localStorage.setItem("userId", res.data.user._id);
            console.log(localStorage.getItem("userId"));
            window.location.href = "/";
        }).catch((error) => {
            console.error("There was an error logging in!", error);
            alert("Login failed! Please check your credentials.");
            setLoading(false);
        });
    }

    return (
        <div className="min-vh-100 d-flex align-items-center bg-light">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5">
                        {/* Login Card */}
                        <div className="card shadow-lg border-0 rounded-4">
                            <div className="card-body p-4 p-sm-5">
                                {/* Logo/Icon */}
                                <div className="text-center mb-4">
                                    <div className="bg-primary bg-gradient rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                        style={{ width: '70px', height: '70px' }}>
                                        <i className="bi bi-newspaper text-white" style={{ fontSize: '1.6rem' }}></i>
                                    </div>
                                    <h2 className="fw-bold text-primary mb-2">Welcome to Dailyhunt-News</h2>
                                    <p className="text-muted">Login to continue to Dailyhunt-News</p>
                                </div>

                                {/* Login Form */}
                                <form onSubmit={handleSubmit}>
                                    {/* Email Field */}
                                    <div className="mb-3">
                                        <label htmlFor="usermail" className="form-label fw-semibold">
                                            <i className="bi bi-envelope me-2"></i>
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            className="form-control form-control-lg"
                                            id="usermail"
                                            name="usermail"
                                            placeholder="Enter your email"
                                            value={usermail}
                                            onChange={(e) => setUsermail(e.target.value)}
                                            required
                                        />
                                    </div>

                                    {/* Password Field */}
                                    <div className="mb-3">
                                        <label htmlFor="password" className="form-label fw-semibold">
                                            <i className="bi bi-lock me-2"></i>
                                            Password
                                        </label>
                                        <div className="input-group">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                className="form-control form-control-lg"
                                                id="password"
                                                name="password"
                                                placeholder="Enter your password"
                                                value={userpass}
                                                onChange={(e) => setUserpass(e.target.value)}
                                                required
                                            />
                                            <button
                                                className="btn btn-outline-secondary"
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Place Field */}
                                    <div className="mb-3">
                                        <label htmlFor="place" className="form-label fw-semibold">
                                            <i className="bi bi-geo-alt me-2"></i>
                                            Place
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control form-control-lg"
                                            id="place"
                                            name="place"
                                            placeholder="Enter your place"
                                            value={place}
                                            onChange={(e) => setPlace(e.target.value)}
                                            required
                                        />
                                    </div>

                                    {/* Remember Me & Forgot Password */}
                                    <div className="d-flex justify-content-between align-items-center mb-4">
                                        <div className="form-check">
                                            <input className="form-check-input" type="checkbox" id="rememberMe" />
                                            <label className="form-check-label text-muted" htmlFor="rememberMe">
                                                Remember me
                                            </label>
                                        </div>
                                        <a href="#" className="text-primary text-decoration-none small">
                                            Forgot password?
                                        </a>
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-lg w-100 mb-3"
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Logging in...
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-box-arrow-in-right me-2"></i>
                                                Login
                                            </>
                                        )}
                                    </button>

                                    {/* Divider */}
                                    <div className="text-center my-3">
                                        <span className="text-muted small">or continue with</span>
                                    </div>

                                    {/* Social Login Buttons */}
                                    <div className="row g-2 mb-3">
                                        <div className="col-6">
                                            <button type="button" className="btn btn-danger w-100">
                                                <i className="bi bi-google me-1"></i> Google
                                            </button>
                                        </div>
                                        <div className="col-6">
                                            <button type="button" className="btn btn-primary w-100">
                                                <i className="bi bi-facebook me-1"></i> Facebook
                                            </button>
                                        </div>
                                    </div>
                                </form>

                                {/* Sign Up Link */}
                                <div className="text-center mt-4">
                                    <p className="text-muted mb-0">
                                        Don't have an account?
                                        <Link to="/register" className="text-primary text-decoration-none fw-semibold ms-1">
                                            Sign up for Dailyhunt-News
                                        </Link>
                                    </p>
                                </div>

                                {/* Back to Home */}
                                <div className="text-center mt-3">
                                    <Link to="/" className="text-muted text-decoration-none small">
                                        <i className="bi bi-arrow-left me-1"></i>
                                        Back to Home
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
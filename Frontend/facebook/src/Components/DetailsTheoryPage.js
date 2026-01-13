import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

export default function DetailsTheoryPage() {
    const { id } = useParams();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/post/${id}`);
                setPost(res.data);
            } catch (err) {
                console.error("Failed to fetch post", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [id]);

    return (
        <div className="min-vh-100" style={{ background: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)' }}>
            {/* Navbar */}
            <nav className="navbar navbar-expand-lg navbar-dark shadow-sm" style={{ background: 'linear-gradient(90deg, #00d2ff 0%, #3a7bd5 100%)' }}>
                <div className="container">
                    <Link className="navbar-brand fw-bold fs-3 d-flex align-items-center" to="/">
                        <i className="bi bi-newspaper me-2"></i>
                        Dailyhunt-News
                    </Link>
                    <div className="ms-auto">
                        <Link to="/profile" className="btn btn-outline-light btn-sm">
                            <i className="bi bi-arrow-left me-1"></i> Back to Profile
                        </Link>
                    </div>
                </div>
            </nav>

            <div className="container py-5">
                {loading ? (
                    <div className="text-center text-white py-5">
                        <div className="spinner-border" role="status"><span className="visually-hidden">Loading...</span></div>
                        <p className="mt-2">Loading details...</p>
                    </div>
                ) : post ? (
                    <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
                        <div className="row g-0">
                            <div className="col-md-6 bg-light d-flex align-items-center justify-content-center">
                                <img src={post.imageUrl} className="img-fluid" style={{ maxHeight: '600px', width: '100%', objectFit: 'contain' }} alt="Post" />
                            </div>
                            <div className="col-md-6 p-4 p-lg-5 d-flex flex-column bg-white">
                                <div className="mb-auto">
                                    <h2 className="fw-bold mb-3 text-primary">Post Details</h2>
                                    <p className="lead mb-4" style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>{post.caption}</p>

                                    <div className="d-flex align-items-center mb-4 p-3 rounded-3 bg-light">
                                        <div className="bg-primary bg-gradient rounded-circle d-flex align-items-center justify-content-center me-3 text-white" style={{ width: '50px', height: '50px' }}>
                                            <i className="bi bi-person-fill fs-4"></i>
                                        </div>
                                        <div>
                                            <h6 className="mb-0 fw-bold">Posted by</h6>
                                            <small className="text-muted">{post.userId?.username || 'User'}</small>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-top">
                                    <div className="d-flex justify-content-between text-muted">
                                        <span><i className="bi bi-calendar3 me-2"></i>{new Date(post.createdAt).toLocaleDateString()}</span>
                                        <span><i className="bi bi-heart-fill text-danger me-2"></i>{post.likes?.length || 0} Likes</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="alert alert-warning text-center shadow">Post not found</div>
                )}
            </div>
        </div>
    );
}
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function ProfilePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    fetchUserPosts();
  }, [userId]);

  const fetchUserPosts = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/posts", { params: { currentUserId: userId } });

      // filter posts for specific user
      const userPosts = res.data.filter(
        (post) => post.userId?._id === userId
      );

      setPosts(userPosts);
    } catch (error) {
      console.error("Error fetching posts", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        await axios.delete(`http://localhost:5000/deletepost/${id}`)
          .then((res) => {
            console.log(res.data);
            alert("Post deleted successfully!");
          });
        fetchUserPosts(); // refresh
      } catch (err) {
        console.error("Delete failed", err);
        alert("Failed to delete post!");
      }
    }
  };

  const handleLogout = () => {
    alert(localStorage.getItem("userId"));
    axios.put(`http://localhost:5000/logout/${localStorage.getItem("userId")}`)
      .then((res) => {
        console.log(res.data);
      }).catch((error) => {
        console.error("There was an error logging out!", error);
      });

    localStorage.removeItem("userId");
    window.location.href = "/";
  }

  return (
    <div className="min-vh-100" style={{ background: 'linear-gradient(135deg, #f5eeeeff 0%, #ad95a5ff 50%, #d9d9d9 100%)' }}>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark shadow-lg" style={{ background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(10px)' }}>
        <div className="container">
          <a className="navbar-brand fw-bold fs-3 d-flex align-items-center" href="/" style={{
            background: 'linear-gradient(135deg, #06070cff 100%, #d3d6deff 50%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            <i className="bi bi-newspaper me-2" style={{ fontSize: '1.4rem', color: '#05060cff' }}></i>
            Dailyhunt-News
          </a>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-center">
              <li className="nav-item me-2">
                <Link to="/" className="btn btn-outline-light btn-sm">
                  <i className="bi bi-house-fill me-1"></i>
                  Home
                </Link>
              </li>
              <li className="nav-item me-2">
                <Link to="/addpost" className="btn btn-light btn-sm text-primary fw-semibold">
                  <i className="bi bi-plus-circle-fill me-1"></i>
                  Add Post
                </Link>
              </li>
              <li className="nav-item">
                <button onClick={handleLogout} className="btn btn-danger btn-sm">
                  <i className="bi bi-box-arrow-right me-1"></i>
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container py-5">
        {/* Profile Header - Glassmorphism Style */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card border-0 shadow-lg" style={{
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              borderRadius: '20px'
            }}>
              <div className="card-body p-4">
                <div className="row align-items-center">
                  <div className="col-auto">
                    <div className="position-relative">
                      <div className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow"
                        style={{ width: '90px', height: '90px' }}>
                        <i className="bi bi-person-fill text-primary" style={{ fontSize: '3rem' }}></i>
                      </div>
                      <span className="position-absolute bottom-0 end-0 badge rounded-pill bg-success" style={{ fontSize: '0.7rem' }}>
                        Active
                      </span>
                    </div>
                  </div>
                  <div className="col">
                    <h2 className="fw-bold mb-1 text-black">Profile</h2>
                    <p className="mb-2 opacity-75" style={{ color: '#333333' }}>
                      <i className="bi bi-collection-fill me-2"></i>
                      {posts.length} {posts.length === 1 ? 'Post' : 'Posts'} Shared
                    </p>
                  </div>
                  <div className="col-auto">
                    <div className="btn-group" role="group">
                      <button
                        className={`btn ${viewMode === 'grid' ? 'btn-light' : 'btn-outline-light'} btn-sm`}
                        onClick={() => setViewMode('grid')}
                      >
                        <i className="bi bi-grid-3x3-gap-fill"></i>
                      </button>
                      <button
                        className={`btn ${viewMode === 'list' ? 'btn-light' : 'btn-outline-light'} btn-sm`}
                        onClick={() => setViewMode('list')}
                      >
                        <i className="bi bi-list-ul"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Posts Section Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="fw-bold text-black mb-0">
            <i className="bi bi-images me-2"></i>
            Posts
          </h3>
          <Link to="/addpost" className="btn text-white shadow border-0" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <i className="bi bi-plus-lg me-2"></i>
            New Post
          </Link>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-light mb-3" style={{ width: '3rem', height: '3rem' }} role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-white fs-5">Loading your masterpieces...</p>
          </div>
        ) : posts.length === 0 ? (
          /* Empty State - Modern Design */
          <div className="text-center py-5">
            <div className="card border-0 shadow-lg mx-auto" style={{
              maxWidth: '500px',
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(10px)',
              borderRadius: '20px'
            }}>
              <div className="card-body p-5">
                <div className="mb-4">
                  <i className="bi bi-cloud-upload text-primary" style={{ fontSize: '5rem' }}></i>
                </div>
                <h3 className="fw-bold text-dark mb-3">Start Your Journey</h3>
                <p className="text-muted mb-4">Your gallery is waiting for its first masterpiece. Share your story with the world!</p>
                <Link to="/addpost" className="btn btn-primary btn-lg px-5 shadow">
                  <i className="bi bi-camera-fill me-2"></i>
                  Upload First Photo
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* Posts Display - Two View Modes */
          viewMode === 'grid' ? (
            /* Grid View - Polaroid Style Cards */
            <div className="row g-4">
              {posts.map((post) => (
                <div key={post._id} className="col-12 col-sm-6 col-md-4 col-lg-3">
                  <div className="card border-0 shadow-lg polaroid-card bg-white" style={{ borderRadius: '8px' }}>
                    {/* Polaroid Image Section */}
                    <div className="p-3 pb-2">
                      <div className="position-relative overflow-hidden" style={{ borderRadius: '4px' }}>
                        <img
                          src={post.imageUrl}
                          alt="post"
                          className="w-100 polaroid-image"
                          style={{
                            height: '220px',
                            objectFit: 'cover'
                          }}
                        />
                        {/* Hover Overlay */}
                        <div className="polaroid-overlay position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center">
                          <div className="d-flex gap-2">
                            <Link
                              to={`/editpost/${post._id}`}
                              className="btn btn-light btn-sm rounded-circle shadow"
                              style={{ width: '40px', height: '40px' }}
                            >
                              <i className="bi bi-pencil-fill"></i>
                            </Link>
                            <button
                              onClick={() => handleDelete(post._id)}
                              className="btn btn-danger btn-sm rounded-circle shadow"
                              style={{ width: '40px', height: '40px' }}
                            >
                              <i className="bi bi-trash-fill"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Polaroid Caption Area */}
                    <div className="card-body pt-2 pb-3 px-3">
                      <p className="mb-2 fw-semibold" style={{
                        fontSize: '0.9rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {post.caption}
                      </p>
                      <div className="d-flex align-items-center justify-content-between">
                        <small className="text-muted">
                          <i className="bi bi-calendar3 me-1"></i>
                          {new Date(post.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </small>
                        <small className="text-muted">
                          <i className="bi bi-heart-fill text-danger me-1"></i>
                          {(post.likes || []).length}
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* List View - Magazine Style */
            <div className="row g-3">
              {posts.map((post) => (
                <div key={post._id} className="col-12">
                  <div className="card border-0 shadow-lg magazine-card" style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '15px',
                    overflow: 'hidden'
                  }}>
                    <div className="row g-0">
                      <div className="col-md-4">
                        <img
                          src={post.imageUrl}
                          alt="post"
                          className="w-100 h-100"
                          style={{
                            objectFit: 'cover',
                            minHeight: '200px'
                          }}
                        />
                      </div>
                      <div className="col-md-8">
                        <div className="card-body p-4">
                          <div className="d-flex justify-content-between align-items-start mb-3">
                            <h5 className="fw-bold mb-0">{post.caption}</h5>
                            <div className="d-flex gap-2">
                              <Link
                                to={`/editpost/${post._id}`}
                                className="btn btn-outline-primary btn-sm"
                              >
                                <i className="bi bi-pencil me-1"></i>
                                Edit
                              </Link>
                              <button
                                onClick={() => handleDelete(post._id)}
                                className="btn btn-outline-danger btn-sm"
                              >
                                <i className="bi bi-trash me-1"></i>
                                Delete
                              </button>
                            </div>
                          </div>
                          <div className="d-flex align-items-center text-muted mb-3">
                            <i className="bi bi-clock-fill me-2"></i>
                            <small>
                              {new Date(post.createdAt).toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </small>
                          </div>
                          <div className="d-flex gap-3 text-muted">
                            <small><i className="bi bi-heart-fill text-danger me-1"></i> {(post.likes || []).length} Likes</small>
                            <small><i className="bi bi-chat me-1"></i> {(post.comments || []).length} Comments</small>
                            <small><i className="bi bi-share me-1"></i> Share</small>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      <style>{`
        .polaroid-card {
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          transform-origin: center;
        }
        .polaroid-card:hover {
          transform: translateY(-10px) rotate(2deg);
          box-shadow: 0 20px 40px rgba(0,0,0,0.3) !important;
        }
        .polaroid-image {
          transition: transform 0.3s ease;
        }
        .polaroid-card:hover .polaroid-image {
          transform: scale(1.05);
        }
        .polaroid-overlay {
          background: rgba(0,0,0,0.7);
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        .polaroid-card:hover .polaroid-overlay {
          opacity: 1;
        }
        .magazine-card {
          transition: all 0.3s ease;
        }
        .magazine-card:hover {
          transform: translateX(10px);
          box-shadow: 0 15px 35px rgba(0,0,0,0.2) !important;
        }
      `}</style>
    </div>
  );
}
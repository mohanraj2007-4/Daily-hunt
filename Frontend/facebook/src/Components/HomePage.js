import React from 'react'
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react';
import axios from 'axios';

export default function HomePage() {
  const handleLogout = () => {
    axios.put(`http://localhost:5000/logout/${localStorage.getItem("userId")}`)
      .then((res) => {
        console.log(res.data);
      }).catch((error) => {
        console.error("There was an error logging out!", error);
      });
    localStorage.removeItem("userId");
    window.location.href = "/";
  }

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [showLikes, setShowLikes] = useState({});
  const [notificationsOn, setNotificationsOn] = useState(false);
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    fetchUserPosts();
    if (userId) fetchCurrentUser();
  }, [userId]);

  const fetchCurrentUser = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/user/${userId}`);
      setCurrentUser(res.data);
    } catch (err) {
      console.warn('Could not fetch current user', err);
    }
  };

  const fetchUserPosts = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/posts", { params: { currentUserId: userId } });
      const userPosts = res.data;
      setPosts(userPosts);
    } catch (error) {
      console.error("Error fetching posts", error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleLike = async (postId, index) => {
    if (!userId) return alert('You must be logged in to like posts');
    // optimistic update
    let reverted = false;
    setPosts(prev => {
      const copy = [...prev];
      const p = { ...copy[index] };
      const likesArr = Array.isArray(p.likes) ? [...p.likes] : [];
      const already = likesArr.some(u => (u && u._id && u._id.toString() === userId) || (typeof u === 'string' && u === userId));
      if (already) {
        // remove
        const newLikes = likesArr.filter(u => !((u && u._id && u._id.toString() === userId) || (typeof u === 'string' && u === userId)));
        p.likes = newLikes;
        p.likedByCurrentUser = false;
      } else {
        // add current user object if available, otherwise add id
        p.likes = likesArr.concat(currentUser || userId);
        p.likedByCurrentUser = true;
      }
      copy[index] = p;
      return copy;
    });

    try {
      const res = await axios.post(`http://localhost:5000/post/${postId}/like`, { userId });
      // reconcile with server response
      setPosts(prev => {
        const copy = [...prev];
        const p = { ...copy[index] };
        p.likes = res.data.likes;
        p.likedByCurrentUser = (res.data.likes || []).some(u => (u && u._id && u._id.toString() === userId) || (u && u.toString && u.toString() === userId));
        copy[index] = p;
        return copy;
      });
    } catch (err) {
      console.error('Like failed', err);
      // revert by refetching posts once
      if (!reverted) {
        fetchUserPosts();
        reverted = true;
      }
    }
  };

  const toggleLikesList = (postId) => {
    setShowLikes(prev => ({ ...prev, [postId]: !prev[postId] }));
  };

  const [commentInputs, setCommentInputs] = useState({});
  const [expandedComments, setExpandedComments] = useState({});

  const toggleComments = (postId) => {
    setExpandedComments(prev => ({ ...prev, [postId]: !prev[postId] }));
  }

  const handleAddComment = async (postId, index) => {
    if (!userId) return alert('You must be logged in to comment');
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    try {
      // optimistic add: create temp comment
      const tempId = `temp-${Date.now()}`;
      const tempComment = {
        _id: tempId,
        text,
        userId: currentUser || { _id: userId },
        createdAt: new Date().toISOString()
      };
      setPosts(prev => {
        const copy = [...prev];
        const p = { ...copy[index] };
        p.comments = p.comments ? [...p.comments, tempComment] : [tempComment];
        copy[index] = p;
        return copy;
      });

      const res = await axios.post(`http://localhost:5000/post/${postId}/comment`, { userId, text });
      const newComment = res.data;
      // if server returned only id for user, attach currentUser
      if (newComment && (typeof newComment.userId === 'string' || !newComment.userId?.email) && currentUser) {
        newComment.userId = currentUser;
      }
      // replace temp comment with real one
      setPosts(prev => {
        const copy = [...prev];
        const p = { ...copy[index] };
        p.comments = (p.comments || []).map(c => c._id === tempId ? newComment : c);
        copy[index] = p;
        return copy;
      });
      setCommentInputs(prev => ({ ...prev, [postId]: '' }));
      setExpandedComments(prev => ({ ...prev, [postId]: true }));
    } catch (err) {
      console.error('Add comment failed', err);
      alert('Failed to add comment');
    }
  };

  const handleDeleteComment = async (postId, commentId, index) => {
    if (!userId) return alert('You must be logged in to delete comments');
    if (!window.confirm('Delete this comment?')) return;
    try {
      await axios.delete(`http://localhost:5000/post/${postId}/comment/${commentId}`, { data: { userId } });
      setPosts(prev => {
        const copy = [...prev];
        const p = { ...copy[index] };
        p.comments = (p.comments || []).filter(c => c._id !== commentId);
        copy[index] = p;
        return copy;
      });
    } catch (err) {
      console.error('Delete comment failed', err);
      alert('Failed to delete comment');
    }
  };

  const filteredPosts = posts.filter(post =>
    post.caption?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-vh-100" style={{ background: 'linear-gradient(135deg, #faf8f8ff 0%, #47acc5ff 50%, #ffffff 100%)' }}>
      {/* Navbar - Glassmorphism */}
      <nav className="navbar navbar-expand-lg navbar-light shadow-lg sticky-top" style={{
        background: 'rgba(255, 255, 255, 0.25)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(131, 119, 119, 0.3)'
      }}>
        <div className="container">
          <a className="navbar-brand fw-bold fs-3 d-flex align-items-center" href="/" style={{
            background: 'linear-gradient(135deg, #040507ff 100%, #d3d6deff 50%)',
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
              {userId === null ? (
                <li className="nav-item">
                  <Link to="/login" className="btn btn-primary btn-sm px-4 shadow">
                    <i className="bi bi-box-arrow-in-right me-2"></i>
                    Login
                  </Link>
                </li>
              ) : (
                <>
                  <li className="nav-item me-2">
                    <button
                      className="btn btn-sm btn-light position-relative notification-icon"
                      onClick={() => setNotificationsOn(prev => !prev)}
                      title={notificationsOn ? 'Notifications on' : 'Notifications off'}
                      aria-label="Notifications"
                      style={{ color: notificationsOn ? '#FFC107' : '#05060cff' }}
                    >
                      <i className={notificationsOn ? 'bi bi-bell-fill' : 'bi bi-bell'}></i>
                      {notificationsOn && (
                        <span className="position-absolute top-0 start-100 translate-middle p-1 bg-warning border border-light rounded-circle" style={{ width: '5px', height: '5px' }}></span>
                      )}
                    </button>
                  </li>
                  <li className="nav-item me-2">
                    <Link to="/profile" className="btn btn-outline-primary btn-sm px-3">
                      <i className="bi bi-person-circle me-1"></i>
                      Profile
                    </Link>
                  </li>
                  <li className="nav-item">
                    <button onClick={handleLogout} className="btn btn-danger btn-sm px-3">
                      <i className="bi bi-box-arrow-right me-1"></i>
                      Logout
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container py-5">
        <div className="text-center mb-5">
          <div className="mb-4">
            <span className="badge rounded-pill px-4 py-2 shadow" style={{
              background: 'rgba(252, 252, 252, 0.9)',
              color: '#0e0c0aff',
              fontSize: '1.5rem',
              fontWeight: '600'
            }}>
              <i className="bi bi-stars me-2"></i>
              welcome to the Dailyhunt-News
            </span>
          </div>
          {/* search bar */}
          <div className="d-flex justify-content-center mt-3">
            <div className="input-group" style={{ maxWidth: '600px' }}>
              <input
                className="form-control"
                placeholder="Click to search the news..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search posts"
              />
              <button className="btn btn-outline-danger" onClick={() => setSearchTerm('')}>Clear</button>
            </div>
          </div>






        </div>

        {searchTerm && (
          <div className="search-results mb-4">
            <h5 className="mb-3">Search results for "{searchTerm}" ({filteredPosts.length})</h5>
            {filteredPosts.length === 0 ? (
              <div className="alert alert-warning">No news like that "{searchTerm}".</div>
            ) : filteredPosts.length === 1 ? (
              (() => {
                const p = filteredPosts[0]; return (
                  <div className="card mb-3">
                    <div className="row g-0">
                      <div className="col-md-4">
                        <img src={p.imageUrl} className="img-fluid rounded-start" alt="post" />
                      </div>
                      <div className="col-md-8">
                        <div className="card-body">
                          <h6 className="mb-1 fw-bold">{p.userId?.username || 'Anonymous'}</h6>
                          <small className="text-muted">{new Date(p.createdAt).toLocaleDateString()}</small>
                          <p className="mt-2">{p.caption}</p>
                          <div className="d-flex gap-2">
                            <button className="btn btn-sm btn-outline-primary" onClick={() => document.getElementById(`post-${p._id}`)?.scrollIntoView({ behavior: 'smooth' })}>Jump to post</button>
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => { setSearchTerm(''); }}>Close search</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })()
            ) : (
              <div className="d-flex gap-2 flex-wrap">
                {filteredPosts.map(p => (
                  <div key={p._id} className="card p-2" style={{ minWidth: '220px' }}>
                    <img src={p.imageUrl} alt="" style={{ width: '160px', height: '90px', objectFit: 'cover' }} />
                    <div className="small mt-2">{p.caption.length > 60 ? p.caption.slice(0, 60) + '...' : p.caption}</div>
                    <button className="btn btn-link p-0 small" onClick={() => document.getElementById(`post-${p._id}`)?.scrollIntoView({ behavior: 'smooth' })}>View</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }} role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-dark fs-5">Loading amazing content...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          /* Empty State */
          <div className="text-center py-5">
            <div className="card border-0 shadow-lg mx-auto" style={{
              maxWidth: '500px',
              background: 'rgba(255, 255, 255, 0.9)',
              borderRadius: '20px'
            }}>
              <div className="card-body p-5">
                {searchTerm ? (
                  <div className="google-spinner" aria-hidden="true" title="Searching">

                  </div>
                ) : (
                  <i className="bi bi-search" style={{ fontSize: '5rem', color: '#eec84bff' }} aria-hidden="true"></i>
                )}
                <h3 className="fw-bold mt-3 mb-3">
                  {searchTerm ? 'No results found' : <small className="d-block text-muted" style={{ fontSize: '0.95rem', color: '#799eafff' }}>No news available. Be the first to share an update!</small>}
                </h3>

                {searchTerm && (
                  <button
                    className="btn btn-outline-primary mt-3"
                    onClick={() => setSearchTerm('')}
                  >
                    Clear Search
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Posts Grid - Modern Card Design */
          <div className="row g-4">
            {filteredPosts.map((post, index) => (
              <div key={post._id} id={`post-${post._id}`} className="col-12 col-sm-6 col-md-4 col-lg-3">
                <div className="card border-0 shadow-lg modern-card h-100" style={{
                  borderRadius: '20px',
                  overflow: 'hidden',
                  background: 'white'
                }}>
                  {/* Image with Badge */}
                  <div className="position-relative">
                    <img
                      src={post.imageUrl}
                      alt="post"
                      className="w-100"
                      style={{
                        height: '250px',
                        objectFit: 'cover'
                      }}
                    />
                    {/* New Badge for recent posts */}
                    {new Date() - new Date(post.createdAt) < 86400000 && (
                      <span className="position-absolute top-0 end-0 m-3 badge bg-danger shadow">
                        <i className="bi bi-lightning-fill me-1"></i>
                        New
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="card-body p-4">
                    {/* User Info */}
                    <div className="d-flex align-items-center mb-3">
                      <div className="rounded-circle d-flex align-items-center justify-content-center me-2"
                        style={{
                          width: '40px',
                          height: '40px',
                          background: `linear-gradient(135deg, ${index % 3 === 0 ? '#667eea, #764ba2' :
                            index % 3 === 1 ? '#f093fb, #f5576c' :
                              '#4facfe, #00f2fe'
                            })`
                        }}>
                        <i className="bi bi-person-fill text-white"></i>
                      </div>
                      <div>
                        <h6 className="mb-0 fw-bold" style={{ fontSize: '0.9rem' }}>
                          {post.userId?.username || 'Anonymous'}
                        </h6>
                        <small className="text-muted">
                          {new Date(post.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </small>
                      </div>
                    </div>

                    {/* Caption */}
                    <p className="mb-3" style={{
                      fontSize: '0.95rem',
                      lineHeight: '1.5',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {post.caption}
                    </p>

                    {/* Engagement Stats */}
                    <div className="d-flex gap-3 text-muted mb-3" style={{ fontSize: '0.85rem' }}>
                      <span className="d-flex align-items-center" style={{ gap: '6px' }}>
                        <span
                          className="hover-icon d-flex align-items-center"
                          style={{ gap: '6px' }}
                          onClick={() => handleToggleLike(post._id, index)}
                          title={post.likedByCurrentUser ? 'Unlike' : 'Like'}
                        >
                          <i className={post.likedByCurrentUser ? 'bi bi-heart-fill text-danger' : 'bi bi-heart'}></i>
                        </span>
                        <span className="hover-icon d-flex align-items-center" style={{ gap: '6px', cursor: 'pointer' }} onClick={() => toggleLikesList(post._id)} title="Show who liked">
                          {(post.likes || []).length}
                        </span>
                      </span>

                      <span className="hover-icon d-flex align-items-center" style={{ gap: '6px' }} onClick={() => toggleComments(post._id)}>
                        <i className="bi bi-chat"></i>
                        {(post.comments || []).length}
                      </span>

                      <span className="hover-icon d-flex align-items-center" style={{ gap: '6px' }}>
                        <i className="bi bi-share"></i>
                        0
                      </span>

                      <Link to={`/detailstheory/${post._id}`} className="hover-icon d-flex align-items-center text-muted text-decoration-none" style={{ gap: '6px' }} title="View Details">
                        <i className="bi bi-eye-fill"></i>
                        <span>View Details</span>
                      </Link>
                    </div>

                    {/* Likes list (emails/usernames) */}
                    {showLikes[post._id] && (post.likes || []).length > 0 && (
                      <div className="mb-2 small text-muted" style={{ maxHeight: '120px', overflowY: 'auto' }}>
                        {(post.likes || []).map((l, idx) => {
                          const email = (l && l.email) || (l && l.userId && l.userId.email) || (l && l._id && (l._id.email || null)) || (typeof l === 'string' ? l : null);
                          const name = (l && l.username) || (l && l.userId && l.userId.username) || (email ? email.split('@')[0] : 'User');
                          return (
                            <div key={idx} className="d-flex justify-content-between">
                              <div>
                                <strong className="me-2">{name}</strong>
                                <small className="text-muted">{email}</small>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    {/* Comments Panel (expandable) */}
                    {expandedComments[post._id] && (
                      <div className="comments-section mb-2">
                        <div className="small mb-2">
                          {(post.comments || []).map((c) => (
                            <div key={c._id} className="d-flex justify-content-between align-items-start mb-1">
                              <div>
                                <div>
                                  <strong className="me-2">{c.userId?.username || (c.userId?.email ? c.userId.email.split('@')[0] : 'User')}</strong>
                                  {c.userId?.email && <small className="text-muted ms-2">{c.userId.email}</small>}
                                </div>
                                <div className="text-muted">{c.text}</div>
                              </div>
                              <div>
                                {(c.userId?._id === userId || post.userId?._id === userId) && (
                                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteComment(post._id, c._id, index)}>
                                    <i className="bi bi-trash"></i>
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="d-flex gap-2">
                          <input
                            className="form-control form-control-sm"
                            placeholder="Write a comment..."
                            value={commentInputs[post._id] || ''}
                            onChange={(e) => setCommentInputs(prev => ({ ...prev, [post._id]: e.target.value }))}
                          />
                          <button className="btn btn-primary btn-sm" onClick={() => handleAddComment(post._id, index)}>Post</button>
                        </div>
                      </div>
                    )}


                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Floating Action Button (for logged in users) */}
        {userId && (
          <Link
            to="/addpost"
            className="btn btn-primary shadow-lg position-fixed rounded-circle d-flex align-items-center justify-content-center"
            style={{
              width: '60px',
              height: '60px',
              bottom: '30px',
              right: '30px',
              fontSize: '1.5rem',
              zIndex: 1000
            }}
            title="Create new post"
          >
            <i className="bi bi-plus-lg"></i>
          </Link>
        )}
      </div>

      <style>{`
        .modern-card {
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .modern-card:hover {
          transform: translateY(-10px) scale(1.02);
          box-shadow: 0 20px 40px rgba(0,0,0,0.2) !important;
        }
        .hover-icon {
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .hover-icon:hover {
          color: #667eea !important;
          transform: scale(1.2);
        }
        .notification-icon {
          transition: color 0.2s ease, transform 0.15s ease;
          position: relative;
        }
        .notification-icon:active {
          transform: scale(0.98);
        }
        .input-group {
          transition: all 0.3s ease;
        }
        .input-group:focus-within {
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3) !important;
        }
        .badge {
          transition: transform 0.2s ease;
        }
        .badge:hover {
          transform: scale(1.05);
        }
        .search-results .card {
          background: rgba(255,255,255,0.98);
        }
        .search-results img {
          object-fit: cover;
          max-height: 120px;
        }

        /* Google-like multi-dot rotating spinner */
        .google-spinner {
          width: 5rem;
          height: 5rem;
          position: relative;
          display: inline-block;
          animation: spin 1.2s linear infinite;
        }
        .google-spinner .dot {
          position: absolute;
          width: 22%;
          height: 22%;
          border-radius: 50%;
          top: 0; left: 50%; transform: translate(-50%, 0);
          animation: pulse 1.2s ease-in-out infinite;
        }
        .google-spinner .dot2 { transform: translate(50%, -50%); top:50%; left:100%; animation-delay: 0.15s; }
        .google-spinner .dot3 { transform: translate(-50%, 0); bottom:0; left:50%; animation-delay: 0.3s; }
        .google-spinner .dot4 { transform: translate(-100%, -50%); top:50%; left:0; animation-delay: 0.45s; }
        .google-spinner .dot1 { background:#4285F4; }
        .google-spinner .dot2 { background:#EA4335; }
        .google-spinner .dot3 { background:#FBBC05; }
        .google-spinner .dot4 { background:#34A853; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{ transform: scale(1); opacity:1 } 50%{ transform: scale(0.6); opacity:0.7 } }
        .google-spinner:hover { animation-play-state: paused; }
      `}</style>
    </div>
  )
}
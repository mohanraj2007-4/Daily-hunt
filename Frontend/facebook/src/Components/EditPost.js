import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";

export default function EditPost() {
  const { id } = useParams(); // post id
  const navigate = useNavigate();

  const [caption, setCaption] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [originalImageUrl, setOriginalImageUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // fetch post by id
  useEffect(() => {
    fetchPost();
  }, []);

  const fetchPost = async () => {
    try {
      setFetching(true);
      const res = await axios.get(`http://localhost:5000/post/${id}`);
      setCaption(res.data.caption);
      setImageUrl(res.data.imageUrl);
      setOriginalImageUrl(res.data.imageUrl);
    } catch (err) {
      console.error("Failed to fetch post", err);
      alert("Failed to load post!");
    } finally {
      setFetching(false);
    }
  };

  // convert image to base64
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.put(`http://localhost:5000/updatepost/${id}`, {
        caption,
        imageUrl
      });

      alert("Post updated successfully");
      navigate("/profile"); // back to profile
    } catch (err) {
      console.error("Update failed", err);
      alert("Failed to update post!");
      setLoading(false);
    }
  };

  const handleResetImage = () => {
    setImageUrl(originalImageUrl);
    setFileName("");
  };

  return (
    <div className="min-vh-100" style={{ background: 'linear-gradient(135deg, #07f385ff 0%, #dc1aeeff 100%)' }}>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark shadow-sm" style={{ background: 'linear-gradient(90deg, #edf4f7ff 0%, #5ebdc0ff 100%)' }}>
        <div className="container">
          <a className="navbar-brand fw-bold fs-3 d-flex align-items-center" href="/" style={{
            background: 'linear-gradient(135deg, #0e0d0dff 100%, #0b0b0cff 50%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            <i className="bi bi-newspaper me-2" style={{ fontSize: '1.4rem', color: '#050505ff' }}></i>
            Dailyhunt-News
          </a>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item me-2">
                <Link to="/" className="btn btn-outline-light btn-sm">
                  <i className="bi bi-house-fill me-1"></i>
                  Home
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/profile" className="btn btn-outline-light btn-sm">
                  <i className="bi bi-person-circle me-1"></i>
                  Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-8 col-xl-6">
            {/* Header */}
            <div className="text-center mb-4">
              <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow-sm"
                style={{ width: '70px', height: '70px', background: 'linear-gradient(45deg, #FF9A9E 0%, #f313a8ff 100%)' }}>
                <i className="bi bi-pencil-fill text-white" style={{ fontSize: '2rem' }}></i>
              </div>
              <h2 className="fw-bold text-white mb-2" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>Edit Post</h2>
              <p className="text-white-50">Update your post details</p>
            </div>

            {fetching ? (
              /* Loading State */
              <div className="card shadow-lg border-0 rounded-4">
                <div className="card-body p-5 text-center">
                  <div className="spinner-border text-primary mb-3" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="text-muted">Loading post...</p>
                </div>
              </div>
            ) : (
              /* Form Card */
              <div className="card shadow-lg border-0 rounded-4">
                <div className="card-body p-4 p-sm-5">
                  <form onSubmit={handleUpdate}>
                    {/* Current Image Section */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold">
                        <i className="bi bi-image me-2"></i>
                        Current Image
                      </label>

                      {imageUrl && (
                        <div className="position-relative">
                          <img
                            src={imageUrl}
                            alt="preview"
                            className="w-100 rounded-3 shadow-sm"
                            style={{ maxHeight: '400px', objectFit: 'cover' }}
                          />

                          {/* Image Changed Indicator */}
                          {imageUrl !== originalImageUrl && (
                            <div className="position-absolute top-0 start-0 m-3">
                              <span className="badge bg-success">
                                <i className="bi bi-check-circle me-1"></i>
                                New Image Selected
                              </span>
                            </div>
                          )}

                          {/* File Name */}
                          {fileName && (
                            <div className="mt-2 text-muted small">
                              <i className="bi bi-file-earmark-image me-1"></i>
                              {fileName}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Change Image Section */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold">
                        <i className="bi bi-arrow-repeat me-2"></i>
                        Change Image (Optional)
                      </label>

                      <div className="input-group">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="form-control"
                          id="imageUpload"
                        />
                        {imageUrl !== originalImageUrl && (
                          <button
                            type="button"
                            onClick={handleResetImage}
                            className="btn btn-outline-secondary"
                            title="Reset to original image"
                          >
                            <i className="bi bi-arrow-counterclockwise"></i>
                          </button>
                        )}
                      </div>
                      <div className="form-text">
                        Leave empty to keep the current image
                      </div>
                    </div>

                    {/* Caption Section */}
                    <div className="mb-4">
                      <label htmlFor="caption" className="form-label fw-semibold">
                        <i className="bi bi-chat-left-text me-2"></i>
                        Caption
                      </label>
                      <textarea
                        id="caption"
                        placeholder="Write a caption for your post..."
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        rows="4"
                        className="form-control form-control-lg"
                        required
                      />
                      <div className="form-text">
                        {caption.length}/500 characters
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="d-grid gap-2">
                      <button
                        type="submit"
                        className="btn btn-lg text-white border-0"
                        style={{ background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' }}
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Updating...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-check-circle-fill me-2"></i>
                            Update Post
                          </>
                        )}
                      </button>

                      <Link to="/profile" className="btn btn-outline-danger btn-lg">
                        <i className="bi bi-x-circle me-2"></i>
                        Cancel
                      </Link>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Info Card */}
            <div className="card border-0 mt-4 shadow-sm" style={{ background: 'linear-gradient(135deg, #6b43c9ff 0%, #fbc2eb 100%)' }}>
              <div className="card-body p-4">
                <h6 className="fw-bold text-white mb-3">
                  <i className="bi bi-info-circle me-2"></i>
                  Editing Tips
                </h6>
                <ul className="mb-0 text-white small opacity-75">
                  <li className="mb-2">You can update the caption without changing the image</li>
                  <li className="mb-2">Only upload a new image if you want to replace the current one</li>
                  <li className="mb-2">Use the reset button to revert to the original image</li>
                  <li>All changes will be saved when you click "Update Post"</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function AddPost() {
  const [imageUrl, setimageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");

  const userId = localStorage.getItem("userId");

  // Convert image to base64
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);

    const reader = new FileReader();
    reader.onloadend = () => {
      setimageUrl(reader.result); // base64
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    const postData = {
      imageUrl,      // base64 image
      caption,
      createdAt: new Date().toISOString(),
      userId
    };

    console.log("Post Data:", postData);

    axios.post("http://localhost:5000/addpost", postData)
      .then((res) => {
        console.log(res.data);
        alert("Post added successfully!");
        window.location.href = "/profile";
      }).catch((error) => {
        console.error("There was an error adding the post!", error);
        alert("Failed to add post!");
        setLoading(false);
      });
  };

  const handleRemoveImage = () => {
    setimageUrl("");
    setFileName("");
  };

  return (
    <div className="min-vh-100" style={{ background: 'linear-gradient(135deg, #56c0bbff 0%, #cecf8dff 100%)' }}>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark shadow-sm" style={{ background: 'linear-gradient(1000deg, #4556f0ff 0%, #333536ff 100%)' }}>
        <div className="container">
          <a className="navbar-brand fw-bold fs-3 d-flex align-items-center" href="/" style={{
            background: 'linear-gradient(135deg, #e2e2f0ff 100%, #fffafdff 50%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            <i className="bi bi-newspaper me-2" style={{ fontSize: '1.4rem', color: '#f0f2fcff' }}></i>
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
                style={{ width: '70px', height: '70px', background: 'white' }}>
                <i className="bi bi-pencil-fill" style={{ fontSize: '2rem', color: '#0093E9' }}></i>
              </div>
              <h2 className="fw-bold text-white mb-2" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>Add the news</h2>
              <p className="text-white-50">Share your story with the world.</p>
            </div>

            {/* Form Card */}
            <div className="card shadow-lg border-0 rounded-4">
              <div className="card-body p-4 p-sm-5">
                <form onSubmit={handleSubmit}>
                  {/* Image Upload Section */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      <i className="bi bi-image me-2"></i>
                      Upload Image
                    </label>

                    {!imageUrl ? (
                      <div className="upload-area border-2 border-dashed rounded-3 p-4 text-center position-relative" style={{ backgroundColor: '#f0f8ff', borderColor: '#0093E9' }}>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          required
                          className="position-absolute w-100 h-100 opacity-0"
                          style={{ cursor: 'pointer', top: 0, left: 0 }}
                        />
                        <div className="py-4">
                          <i className="bi bi-cloud-arrow-up" style={{ fontSize: '3rem', color: '#0093E9' }}></i>
                          <h5 className="mt-3 mb-2">Click to upload image</h5>
                          <p className="text-muted small mb-0">
                            PNG, JPG, GIF up to 10MB
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="position-relative">
                        {/* Image Preview */}
                        <img
                          src={imageUrl}
                          alt="preview"
                          className="w-100 rounded-3 shadow-sm"
                          style={{ maxHeight: '400px', objectFit: 'cover' }}
                        />

                        {/* Remove Button */}
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="btn btn-danger btn-sm position-absolute top-0 end-0 m-3"
                        >
                          <i className="bi bi-x-lg me-1"></i>
                          Remove
                        </button>

                        {/* File Name */}
                        <div className="mt-2 text-muted small">
                          <i className="bi bi-file-earmark-image me-1"></i>
                          {fileName}
                        </div>
                      </div>
                    )}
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
                      className="btn btn-lg text-white"
                      style={{ background: 'linear-gradient(135deg, #0093E9 0%, #80D0C7 100%)', border: 'none' }}
                      disabled={loading || !imageUrl}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Posting...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-send-fill me-2"></i>
                          Publish Post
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

            {/* Tips Section */}
            <div className="card border-0 mt-4 text-white shadow-sm" style={{ background: 'linear-gradient(to right, #f12711, #f5af19)' }}>
              <div className="card-body p-4">
                <h6 className="fw-bold mb-3">
                  <i className="bi bi-lightbulb me-2"></i>
                  Tips for a great post
                </h6>
                <ul className="mb-0 small opacity-75">
                  <li className="mb-2">Use high-quality, well-lit images</li>
                  <li className="mb-2">Write engaging captions that tell a story</li>
                  <li className="mb-2">Add relevant hashtags to increase visibility</li>
                  <li>Be authentic and share your unique perspective</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .upload-area {
          transition: all 0.3s ease;
        }
        .upload-area:hover {
          border-color: var(--bs-primary) !important;
          background-color: rgba(13, 110, 253, 0.05) !important;
        }
      `}</style>
    </div>
  );
}
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { postsApi } from "../api/posts";
import PostCard from "../components/Post/PostCard";
import Loader from "../components/Common/Loader";
import ErrorMessage from "../components/Common/ErrorMessage";
import Icon from "../components/Common/Icon";

const styles = {
  page: {
    maxWidth: 470,
    margin: "0 auto",
    padding: "20px 16px",
  },
  backBtn: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600,
    color: "#262626",
    padding: "8px 0",
    marginBottom: 16,
  },
};

export default function PostDetailPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPost();
  }, [postId]);

  const loadPost = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await postsApi.getPost(postId);
      setPost(data);
    } catch (err) {
      setError(err.message || "Post not found");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    navigate(-1);
  };

  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate(-1)}>
        <Icon name="arrowLeft" size={20} /> Back
      </button>
      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} onRetry={loadPost} />
      ) : post ? (
        <PostCard post={post} onDelete={handleDelete} />
      ) : null}
    </div>
  );
}

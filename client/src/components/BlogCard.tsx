import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import './BlogCard.css';

interface Blog {
  id: number;
  title: string;
  content: string;
  author_name: string;
  user_id: number;
  like_count: number;
  comment_count: number;
  created_at: string;
}

interface BlogCardProps {
  blog: Blog;
  currentUserId: number;
  onEdit: (blog: Blog) => void;
  onDelete: (id: number) => void;
  onUpdate: () => void;
}

const BlogCard: React.FC<BlogCardProps> = ({
  blog,
  currentUserId,
  onEdit,
  onDelete,
  onUpdate,
}) => {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(blog.like_count);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkLikeStatus();
  }, [blog.id]);

  const checkLikeStatus = async () => {
    try {
      const response = await api.get(`/blogs/${blog.id}/like-status`);
      setLiked(response.data.liked);
    } catch (error) {
      console.error('Error checking like status:', error);
    }
  };

  const handleLike = async () => {
    try {
      const response = await api.post(`/blogs/${blog.id}/like`);
      setLiked(response.data.liked);
      setLikeCount((prev) => (response.data.liked ? prev + 1 : prev - 1));
      onUpdate();
    } catch (error) {
      console.error('Error liking blog:', error);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await api.get(`/blogs/${blog.id}/comments`);
      setComments(response.data);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleToggleComments = () => {
    if (!showComments) {
      fetchComments();
    }
    setShowComments(!showComments);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setLoading(true);
    try {
      const response = await api.post(`/blogs/${blog.id}/comments`, {
        content: newComment,
      });
      setComments([response.data, ...comments]);
      setNewComment('');
      onUpdate();
    } catch (error) {
      console.error('Error adding comment:', error);
      alert('Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  const isOwner = blog.user_id === currentUserId;
  const truncatedContent =
    blog.content.length > 200
      ? blog.content.substring(0, 200) + '...'
      : blog.content;

  return (
    <div className="blog-card">
      <div className="blog-header">
        <h3>{blog.title}</h3>
        {isOwner && (
          <div className="blog-actions">
            <button onClick={() => onEdit(blog)} className="edit-btn">
              Edit
            </button>
            <button onClick={() => onDelete(blog.id)} className="delete-btn">
              Delete
            </button>
          </div>
        )}
      </div>
      <div className="blog-meta">
        <span className="author">By {blog.author_name}</span>
        <span className="date">
          {new Date(blog.created_at).toLocaleDateString()}
        </span>
      </div>
      <div className="blog-content">{truncatedContent}</div>
      <div className="blog-footer">
        <button
          onClick={handleLike}
          className={`like-btn ${liked ? 'liked' : ''}`}
        >
          ❤️ {likeCount}
        </button>
        <button onClick={handleToggleComments} className="comment-btn">
          💬 {blog.comment_count}
        </button>
      </div>

      {showComments && (
        <div className="comments-section">
          <h4>Comments</h4>
          <form onSubmit={handleAddComment} className="comment-form">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              rows={3}
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
          <div className="comments-list">
            {comments.length === 0 ? (
              <p className="no-comments">No comments yet. Be the first to comment!</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="comment-item">
                  <div className="comment-header">
                    <strong>{comment.author_name}</strong>
                    <span className="comment-date">
                      {new Date(comment.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="comment-content">{comment.content}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogCard;


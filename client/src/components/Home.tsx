import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import BlogCard from './BlogCard';
import BlogModal from './BlogModal';
import './Home.css';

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

const Home: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const response = await api.get('/blogs');
      setBlogs(response.data);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBlog = () => {
    setEditingBlog(null);
    setShowModal(true);
  };

  const handleEditBlog = (blog: Blog) => {
    setEditingBlog(blog);
    setShowModal(true);
  };

  const handleDeleteBlog = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this blog?')) {
      try {
        await api.delete(`/blogs/${id}`);
        fetchBlogs();
      } catch (error) {
        console.error('Error deleting blog:', error);
        alert('Failed to delete blog');
      }
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingBlog(null);
    fetchBlogs();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="home-container">
      <header className="home-header">
        <h1>LiteBlog</h1>
        <div className="header-actions">
          <span className="username">Welcome, {user?.username}!</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="blogs-container">
        {blogs.length === 0 ? (
          <div className="no-blogs">No blogs yet. Create your first blog!</div>
        ) : (
          blogs.map((blog) => (
            <BlogCard
              key={blog.id}
              blog={blog}
              currentUserId={user?.id || 0}
              onEdit={handleEditBlog}
              onDelete={handleDeleteBlog}
              onUpdate={fetchBlogs}
            />
          ))
        )}
      </div>

      <button className="fab" onClick={handleAddBlog} title="Add New Blog">
        +
      </button>

      {showModal && (
        <BlogModal
          blog={editingBlog}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
};

export default Home;


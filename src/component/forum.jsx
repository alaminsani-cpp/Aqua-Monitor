import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, push, onValue, off, set } from 'firebase/database';
import { MessageSquare, Send, User, Clock, ThumbsUp, MessageCircle, Search, Tag, Filter, TrendingUp, X } from 'lucide-react';

const firebaseConfig = {
  apiKey: "AIzaSyBS1fQp_IiKYathcRfU0ta4CxuIiyjYTYU",
  authDomain: "aqua-monitor-sani.firebaseapp.com",
  databaseURL: "https://aqua-monitor-sani-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "aqua-monitor-sani",
  storageBucket: "aqua-monitor-sani.firebasestorage.app",
  messagingSenderId: "593544808741",
  appId: "1:593544808741:web:65f34ee7a39ea749a472cc"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const AVAILABLE_TAGS = [
  'Water Quality',
  'Fish Health',
  'Equipment',
  'Feed Management',
  'Disease',
  'Pond Management',
  'Breeding',
  'Harvest',
  'Temperature',
  'Oxygen Levels',
  'General Question',
  'Tips & Tricks'
];

const Forum = () => {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [newPostTitle, setNewPostTitle] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [newComment, setNewComment] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTag, setFilterTag] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [showTagSelector, setShowTagSelector] = useState(false);

  useEffect(() => {
    const postsRef = ref(database, 'forum/posts');
    
    const handleData = (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const postsArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key],
          comments: data[key].comments ? Object.keys(data[key].comments).map(commentKey => ({
            id: commentKey,
            ...data[key].comments[commentKey]
          })) : []
        }));
        
        setPosts(postsArray);
      } else {
        setPosts([]);
      }
    };

    onValue(postsRef, handleData);
    return () => off(postsRef, 'value', handleData);
  }, []);

  useEffect(() => {
    let result = [...posts];

    // Apply search filter
    if (searchQuery.trim()) {
      result = result.filter(post => 
        post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply tag filter
    if (filterTag !== 'all') {
      result = result.filter(post => 
        post.tags && post.tags.includes(filterTag)
      );
    }

    // Apply sorting
    if (sortBy === 'recent') {
      result.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    } else if (sortBy === 'popular') {
      result.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    } else if (sortBy === 'discussed') {
      result.sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0));
    }

    setFilteredPosts(result);
  }, [posts, searchQuery, filterTag, sortBy]);

  const formatTime = (timestamp) => {
    if (!timestamp) return 'Just now';
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      const mins = Math.floor(diffInHours * 60);
      return mins === 0 ? 'Just now' : `${mins} min ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)} hours ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const handleCreatePost = async () => {
    if (!newPost.trim() || !newPostTitle.trim()) return;

    setLoading(true);
    try {
      const postsRef = ref(database, 'forum/posts');
      const newPostRef = push(postsRef);
      
      await set(newPostRef, {
        title: newPostTitle.trim(),
        content: newPost.trim(),
        author: 'John Smith',
        timestamp: Date.now(),
        likes: 0,
        tags: selectedTags,
        comments: {}
      });

      setNewPost('');
      setNewPostTitle('');
      setSelectedTags([]);
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (postId) => {
    const comment = newComment[postId];
    if (!comment || !comment.trim()) return;

    try {
      const commentsRef = ref(database, `forum/posts/${postId}/comments`);
      const newCommentRef = push(commentsRef);
      
      await set(newCommentRef, {
        content: comment.trim(),
        author: 'John Smith',
        timestamp: Date.now()
      });

      setNewComment(prev => ({ ...prev, [postId]: '' }));
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleLikePost = async (postId, currentLikes) => {
    try {
      const postRef = ref(database, `forum/posts/${postId}/likes`);
      await set(postRef, currentLikes + 1);
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else if (selectedTags.length < 3) {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const getTagColor = (tag) => {
    const colors = {
      'Water Quality': 'bg-blue-100 text-blue-700',
      'Fish Health': 'bg-green-100 text-green-700',
      'Equipment': 'bg-gray-100 text-gray-700',
      'Feed Management': 'bg-orange-100 text-orange-700',
      'Disease': 'bg-red-100 text-red-700',
      'Pond Management': 'bg-cyan-100 text-cyan-700',
      'Breeding': 'bg-pink-100 text-pink-700',
      'Harvest': 'bg-yellow-100 text-yellow-700',
      'Temperature': 'bg-red-100 text-red-600',
      'Oxygen Levels': 'bg-teal-100 text-teal-700',
      'General Question': 'bg-purple-100 text-purple-700',
      'Tips & Tricks': 'bg-indigo-100 text-indigo-700'
    };
    return colors[tag] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Community Forum</h2>
        <div className="text-sm text-gray-500">
          {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'}
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search posts..."
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Tag Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={filterTag}
              onChange={(e) => setFilterTag(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
            >
              <option value="all">All Tags</option>
              {AVAILABLE_TAGS.map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="relative">
            <TrendingUp className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
            >
              <option value="recent">Most Recent</option>
              <option value="popular">Most Popular</option>
              <option value="discussed">Most Discussed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Create New Post */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
          <MessageSquare className="w-5 h-5 mr-2" />
          Create New Post
        </h3>
        <div className="space-y-4">
          <input
            type="text"
            value={newPostTitle}
            onChange={(e) => setNewPostTitle(e.target.value)}
            placeholder="Post title..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            disabled={loading}
          />
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="Share your thoughts, questions, or experiences..."
            className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            disabled={loading}
          />

          {/* Tag Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700 flex items-center">
                <Tag className="w-4 h-4 mr-1" />
                Tags (select up to 3)
              </label>
              <button
                onClick={() => setShowTagSelector(!showTagSelector)}
                className="text-sm text-blue-500 hover:text-blue-600"
              >
                {showTagSelector ? 'Hide' : 'Show'} tags
              </button>
            </div>

            {/* Selected Tags */}
            {selectedTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {selectedTags.map(tag => (
                  <span
                    key={tag}
                    className={`${getTagColor(tag)} px-3 py-1 rounded-full text-sm flex items-center gap-1`}
                  >
                    {tag}
                    <button
                      onClick={() => toggleTag(tag)}
                      className="hover:opacity-70"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Tag Selector */}
            {showTagSelector && (
              <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-lg">
                {AVAILABLE_TAGS.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    disabled={!selectedTags.includes(tag) && selectedTags.length >= 3}
                    className={`${
                      selectedTags.includes(tag)
                        ? getTagColor(tag)
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                    } px-3 py-1 rounded-full text-sm border border-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleCreatePost}
              disabled={!newPost.trim() || !newPostTitle.trim() || loading}
              className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Posting...' : 'Post'}
            </button>
          </div>
        </div>
      </div>

      {/* Section Divider */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Posts</h3>
        <div className="h-px bg-gray-200"></div>
      </div>

      {/* Posts List */}
      <div className="space-y-6">
        {filteredPosts.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {posts.length === 0 ? 'No posts yet' : 'No posts found'}
            </h3>
            <p className="text-gray-500">
              {posts.length === 0 
                ? 'Be the first to start a discussion!' 
                : 'Try adjusting your search or filters'}
            </p>
          </div>
        ) : (
          filteredPosts.map((post) => (
            <div key={post.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
              {/* Post Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800">{post.author}</p>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTime(post.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>

                {post.title && (
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{post.title}</h3>
                )}

                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {post.tags.map(tag => (
                      <span
                        key={tag}
                        className={`${getTagColor(tag)} px-2 py-1 rounded-full text-xs`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
              </div>

              {/* Post Actions */}
              <div className="px-6 py-3 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center gap-6">
                  <button
                    onClick={() => handleLikePost(post.id, post.likes || 0)}
                    className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition-colors"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span className="font-medium">{post.likes || 0}</span>
                  </button>
                  <div className="flex items-center gap-2 text-gray-600">
                    <MessageCircle className="w-4 h-4" />
                    <span className="font-medium">{post.comments?.length || 0} comments</span>
                  </div>
                </div>
              </div>

              {/* Comments Section */}
              <div className="p-6">
                {/* Add Comment */}
                <div className="flex gap-3 mb-4">
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex-shrink-0 flex items-center justify-center">
                    <User className="w-4 h-4 text-gray-600" />
                  </div>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={newComment[post.id] || ''}
                      onChange={(e) => setNewComment(prev => ({ 
                        ...prev, 
                        [post.id]: e.target.value 
                      }))}
                      placeholder="Write a comment..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddComment(post.id);
                        }
                      }}
                    />
                    <button
                      onClick={() => handleAddComment(post.id)}
                      disabled={!newComment[post.id]?.trim()}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Comments List */}
                {post.comments && post.comments.length > 0 && (
                  <div className="space-y-4 mt-4">
                    {post.comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <div className="w-8 h-8 bg-gray-300 rounded-full flex-shrink-0 flex items-center justify-center">
                          <User className="w-4 h-4 text-gray-600" />
                        </div>
                        <div className="flex-1">
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-gray-800 text-sm">
                                {comment.author}
                              </span>
                              <span className="text-xs text-gray-500">
                                {formatTime(comment.timestamp)}
                              </span>
                            </div>
                            <p className="text-gray-700 text-sm">{comment.content}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Forum;
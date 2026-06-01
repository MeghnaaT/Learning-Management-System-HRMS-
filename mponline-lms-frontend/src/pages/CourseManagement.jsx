import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL, UPLOADS_BASE_URL } from '../config';
import { BookOpen, Plus, Video, FileText, CheckSquare, Edit, Trash2, X } from 'lucide-react';

export default function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  // Modal states
  const [activeModal, setActiveModal] = useState(null); // 'course' | 'video' | 'doc' | 'test'
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);

  // Form states - Course
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [thumbnail, setThumbnail] = useState(null);

  // Form states - Video
  const [videoTitle, setVideoTitle] = useState('');
  const [videoOrder, setVideoOrder] = useState(1);
  const [videoFile, setVideoFile] = useState(null);

  // Form states - Document
  const [docTitle, setDocTitle] = useState('');
  const [docFile, setDocFile] = useState(null);

  // Form states - Test (Quiz)
  const [questions, setQuestions] = useState([
    { questionId: 'q1', text: '', options: ['', '', '', ''], correctAnswer: '' }
  ]);
  const [passingScore, setPassingScore] = useState(1);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_BASE_URL}/courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(res.data);
    } catch (err) {
      setError('Failed to fetch courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Submit Course creation
  const handleCreateCourseSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !category || !thumbnail) {
      showToast('All course fields are required', 'error');
      return;
    }

    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('thumbnail', thumbnail);

    try {
      await axios.post(`${API_BASE_URL}/courses`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      showToast('Course created successfully');
      setActiveModal(null);
      fetchCourses();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create course.', 'error');
    }
  };

  // Submit Video Upload
  const handleUploadVideoSubmit = async (e) => {
    e.preventDefault();
    if (!videoTitle || !videoFile) {
      showToast('Video title and file are required', 'error');
      return;
    }

    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('title', videoTitle);
    formData.append('order', videoOrder);
    formData.append('video', videoFile);

    try {
      await axios.post(`${API_BASE_URL}/courses/${selectedCourse.id}/videos`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      showToast('Video lesson uploaded successfully');
      setActiveModal(null);
      fetchCourses();
    } catch (err) {
      showToast('Failed to upload video lesson.', 'error');
    }
  };

  // Submit Document Upload
  const handleUploadDocSubmit = async (e) => {
    e.preventDefault();
    if (!docTitle || !docFile) {
      showToast('Document title and file are required', 'error');
      return;
    }

    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('title', docTitle);
    formData.append('document', docFile);

    try {
      await axios.post(`${API_BASE_URL}/courses/${selectedCourse.id}/documents`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      showToast('Document attachment uploaded successfully');
      setActiveModal(null);
      fetchCourses();
    } catch (err) {
      showToast('Failed to upload document.', 'error');
    }
  };

  // Submit Quiz/Test Configuration
  const handleSaveQuizSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    // Validation: make sure all questions have text, options, and a correct answer selected
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text.trim()) {
        showToast(`Question ${i + 1} text is empty`, 'error');
        return;
      }
      if (q.options.some(o => !o.trim())) {
        showToast(`Question ${i + 1} has empty options`, 'error');
        return;
      }
      if (!q.correctAnswer || !q.options.includes(q.correctAnswer)) {
        showToast(`Question ${i + 1} must have a matching correct answer option`, 'error');
        return;
      }
    }

    try {
      await axios.post(
        `${API_BASE_URL}/tests/${selectedVideo.videoId}/manage`, 
        { questions, passingScore },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showToast('Quiz configured successfully');
      setActiveModal(null);
      fetchCourses();
    } catch (err) {
      showToast('Failed to configure quiz.', 'error');
    }
  };

  const handleOpenQuizModal = async (course, video) => {
    setSelectedCourse(course);
    setSelectedVideo(video);
    
    // Check if test already exists to pre-populate
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/tests/${video.videoId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data) {
        setQuestions(res.data.questions);
        setPassingScore(res.data.passingScore);
      }
    } catch (err) {
      // No test exists, set defaults
      setQuestions([
        { questionId: 'q1', text: '', options: ['', '', '', ''], correctAnswer: '' }
      ]);
      setPassingScore(1);
    }
    setActiveModal('test');
  };

  const handleAddQuestion = () => {
    const nextId = `q${questions.length + 1}`;
    setQuestions([
      ...questions,
      { questionId: nextId, text: '', options: ['', '', '', ''], correctAnswer: '' }
    ]);
  };

  const handleUpdateQuestion = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const handleUpdateOption = (qIndex, oIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course and all its uploaded videos and documents?')) return;
    
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`${API_BASE_URL}/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast('Course deleted successfully');
      fetchCourses();
    } catch (err) {
      showToast('Failed to delete course.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Course Management</h1>
          <p>Create training programs, upload learning materials, and set tests</p>
        </div>
        <button onClick={() => {
          setTitle(''); setDescription(''); setCategory(''); setThumbnail(null);
          setActiveModal('course');
        }} className="btn btn-primary">
          <Plus size={18} />
          <span>Add Course</span>
        </button>
      </div>

      {loading ? (
        <div>Loading courses catalogue...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="grid">
          {courses.map((course) => (
            <div key={course.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ position: 'relative', width: '100%', height: '180px', borderRadius: '8px', overflow: 'hidden', marginBottom: '16px' }}>
                <img 
                  src={`${UPLOADS_BASE_URL}${course.thumbnailUrl}`} 
                  alt={course.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span className="badge badge-completed" style={{ position: 'absolute', top: '10px', right: '10px' }}>
                  {course.category}
                </span>
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>{course.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', flexGrow: 1, marginBottom: '20px' }}>{course.description}</p>
              
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)' }}>
                  <span>Lessons: <strong>{course.videos.length}</strong></span>
                  <span>Documents: <strong>{course.documents.length}</strong></span>
                </div>
                
                {/* Video lessons listing under course */}
                {course.videos.length > 0 && (
                  <div style={{ fontSize: '13px', maxHeight: '100px', overflowY: 'auto', background: '#F8FAFC', padding: '10px', borderRadius: '6px' }}>
                    <div style={{ fontWeight: '700', marginBottom: '4px' }}>Videos list:</div>
                    {course.videos.map((vid) => (
                      <div key={vid.videoId} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                        <span>{vid.order}. {vid.title}</span>
                        <button 
                          onClick={() => handleOpenQuizModal(course, vid)}
                          style={{ border: 'none', background: 'none', color: vid.testId ? 'var(--success)' : 'var(--primary)', cursor: 'pointer', fontWeight: '600' }}
                        >
                          {vid.testId ? '✓ Quiz Configured' : '+ Add Quiz'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <button 
                    onClick={() => { setSelectedCourse(course); setVideoTitle(''); setVideoFile(null); setVideoOrder(course.videos.length + 1); setActiveModal('video'); }} 
                    className="btn btn-secondary" 
                    style={{ flex: 1, padding: '8px', fontSize: '12px' }}
                    title="Upload Video lesson"
                  >
                    <Video size={14} /> + Video
                  </button>
                  <button 
                    onClick={() => { setSelectedCourse(course); setDocTitle(''); setDocFile(null); setActiveModal('doc'); }} 
                    className="btn btn-secondary" 
                    style={{ flex: 1, padding: '8px', fontSize: '12px' }}
                    title="Attach PDF Document"
                  >
                    <FileText size={14} /> + PDF
                  </button>
                  <button 
                    onClick={() => handleDeleteCourse(course.id)} 
                    className="btn btn-danger" 
                    style={{ padding: '8px 12px' }}
                    title="Delete Course"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Course Modal */}
      {activeModal === 'course' && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2>Add Training Course</h2>
              <button onClick={() => setActiveModal(null)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreateCourseSubmit}>
              <div className="form-group">
                <label>Course Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Course Description</label>
                <textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Category (e.g. IT, Admin, Customer Support)</label>
                <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Course Thumbnail (Image)</label>
                <input type="file" accept="image/*" onChange={(e) => setThumbnail(e.target.files[0])} required />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button type="button" onClick={() => setActiveModal(null)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Course</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {activeModal === 'video' && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2>Upload Video Lesson: {selectedCourse?.title}</h2>
              <button onClick={() => setActiveModal(null)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleUploadVideoSubmit}>
              <div className="form-group">
                <label>Lesson Title</label>
                <input type="text" value={videoTitle} onChange={(e) => setVideoTitle(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Sequence Order</label>
                <input type="number" min="1" value={videoOrder} onChange={(e) => setVideoOrder(parseInt(e.target.value))} required />
              </div>
              <div className="form-group">
                <label>Video File (MP4)</label>
                <input type="file" accept="video/mp4" onChange={(e) => setVideoFile(e.target.files[0])} required />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button type="button" onClick={() => setActiveModal(null)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Upload Video</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Modal */}
      {activeModal === 'doc' && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2>Attach PDF Document: {selectedCourse?.title}</h2>
              <button onClick={() => setActiveModal(null)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleUploadDocSubmit}>
              <div className="form-group">
                <label>Document Title</label>
                <input type="text" value={docTitle} onChange={(e) => setDocTitle(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Document File (PDF)</label>
                <input type="file" accept="application/pdf" onChange={(e) => setDocFile(e.target.files[0])} required />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button type="button" onClick={() => setActiveModal(null)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Attach Document</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quiz Configuration Modal */}
      {activeModal === 'test' && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2>Configure Quiz: {selectedVideo?.title}</h2>
              <button onClick={() => setActiveModal(null)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveQuizSubmit}>
              {questions.map((q, qIndex) => (
                <div key={q.questionId} className="card" style={{ marginBottom: '20px', padding: '16px', background: '#F8FAFC' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span style={{ fontWeight: '700' }}>Question {qIndex + 1}</span>
                    {questions.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => setQuestions(questions.filter((_, idx) => idx !== qIndex))}
                        style={{ border: 'none', background: 'none', color: 'var(--error)', cursor: 'pointer', fontSize: '13px' }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Question Text</label>
                    <input 
                      type="text" 
                      value={q.text} 
                      onChange={(e) => handleUpdateQuestion(qIndex, 'text', e.target.value)} 
                      required 
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                    {q.options.map((option, oIndex) => (
                      <div key={oIndex} className="form-group" style={{ margin: 0 }}>
                        <label>Option {oIndex + 1}</label>
                        <input 
                          type="text" 
                          value={option} 
                          onChange={(e) => handleUpdateOption(qIndex, oIndex, e.target.value)} 
                          required 
                        />
                      </div>
                    ))}
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label>Correct Answer (Exact option text)</label>
                    <select
                      value={q.correctAnswer}
                      onChange={(e) => handleUpdateQuestion(qIndex, 'correctAnswer', e.target.value)}
                      required
                    >
                      <option value="">-- Select Correct Answer --</option>
                      {q.options.filter(o => o.trim()).map((o, idx) => (
                        <option key={idx} value={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}

              <button type="button" onClick={handleAddQuestion} className="btn btn-secondary" style={{ width: '100%', marginBottom: '20px' }}>
                + Add Question
              </button>

              <div className="form-group">
                <label>Passing Score (Number of correct answers required)</label>
                <input 
                  type="number" 
                  min="1" 
                  max={questions.length} 
                  value={passingScore} 
                  onChange={(e) => setPassingScore(parseInt(e.target.value))} 
                  required 
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button type="button" onClick={() => setActiveModal(null)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Quiz</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL, UPLOADS_BASE_URL } from '../config';
import { Play, Lock, CheckCircle, FileDown, AlertTriangle, Check, X, GraduationCap } from 'lucide-react';

export default function CoursePlayer() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);

  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Anti-scrubbing state
  const lastTimeRef = useRef(0);

  // Quiz/Test states
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [quizData, setQuizData] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [quizSubmitting, setQuizSubmitting] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [courseRes, progRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/courses/${courseId}`, { headers }),
        axios.get(`${API_BASE_URL}/progress/course/${courseId}/employee/${user.id}`, { headers })
      ]);

      setCourse(courseRes.data);
      setProgress(progRes.data);

      // Determine active video: the first video that is NOT completed
      const sortedVideos = courseRes.data.videos.sort((a, b) => a.order - b.order);
      let initialVideo = sortedVideos[0];

      for (let vid of sortedVideos) {
        const vp = progRes.data.videoProgress.find(item => item.videoId === vid.videoId);
        if (!vp || !vp.isWatched || !vp.testPassed) {
          initialVideo = vid;
          break;
        }
      }

      setActiveVideo(initialVideo);
    } catch (err) {
      setError('Failed to load course details or enrollment progress.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [courseId]);

  // Anti-scrubbing video timeline validation
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const currentTime = videoRef.current.currentTime;
    
    // Prevent scrubbing forward more than 2 seconds
    if (currentTime - lastTimeRef.current > 2) {
      videoRef.current.currentTime = lastTimeRef.current;
      showToast('Fast forwarding / scrubbing is disabled for training compliance.', 'error');
    } else {
      lastTimeRef.current = currentTime;
    }
  };

  // Video finished watching
  const handleVideoEnded = async () => {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    try {
      // 1. Mark video as watched on backend
      const res = await axios.put(
        `${API_BASE_URL}/progress/video-complete`, 
        { courseId, videoId: activeVideo.videoId }, 
        { headers }
      );
      setProgress(res.data);
      showToast('Video lesson completed.');

      // 2. Fetch associated test/quiz if exists
      if (activeVideo.testId) {
        const quizRes = await axios.get(`${API_BASE_URL}/tests/${activeVideo.videoId}`, { headers });
        setQuizData(quizRes.data);
        setSelectedAnswers({});
        setQuizResult(null);
        setIsQuizModalOpen(true);
      } else {
        // No test, automatically re-sync progress (which unlocks next video)
        fetchData();
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to log watch progress.', 'error');
    }
  };

  // Select quiz option
  const handleOptionChange = (questionId, option) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionId]: option
    });
  };

  // Submit Quiz Answers
  const handleQuizSubmit = async (e) => {
    e.preventDefault();
    if (Object.keys(selectedAnswers).length < quizData.questions.length) {
      showToast('Please answer all questions before submitting', 'error');
      return;
    }

    setQuizSubmitting(true);
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    // Format answers payload
    const answersPayload = Object.entries(selectedAnswers).map(([qId, val]) => ({
      questionId: qId,
      selectedAnswer: val
    }));

    try {
      const res = await axios.post(
        `${API_BASE_URL}/tests/${quizData.id}/submit`, 
        { answers: answersPayload },
        { headers }
      );

      setQuizResult(res.data);
      
      if (res.data.passed) {
        showToast('Congratulations! You passed the quiz.');
        // Re-fetch progress to unlock next lesson
        fetchData();
      } else {
        showToast('Quiz failed. Please review the material and try again.', 'error');
      }
    } catch (err) {
      showToast('Failed to submit quiz.', 'error');
    } finally {
      setQuizSubmitting(false);
    }
  };

  // Check if a video is locked
  const isVideoLocked = (vid) => {
    if (!progress) return true;
    const sorted = course.videos.sort((a, b) => a.order - b.order);
    const index = sorted.findIndex(v => v.videoId === vid.videoId);
    
    if (index === 0) return false; // first is always unlocked

    // Locked if previous video is not completed (watched AND test passed)
    const prev = sorted[index - 1];
    const prevProgress = progress.videoProgress.find(vp => vp.videoId === prev.videoId);
    return !prevProgress || !prevProgress.isWatched || !prevProgress.testPassed;
  };

  // Check if a video is completed
  const isVideoCompleted = (vidId) => {
    if (!progress) return false;
    const vp = progress.videoProgress.find(item => item.videoId === vidId);
    return vp && vp.isWatched && vp.testPassed;
  };

  // Play a video from playlist click
  const handleSelectVideo = (vid) => {
    if (isVideoLocked(vid)) {
      showToast('Please complete previous lessons and tests first.', 'error');
      return;
    }
    setActiveVideo(vid);
    lastTimeRef.current = 0;
    if (videoRef.current) {
      videoRef.current.load();
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading course content...</div>;
  if (error) return <div className="error-message" style={{ padding: '20px' }}>{error}</div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>{course.title}</h1>
          <p>{course.category} • Module Progress: {progress?.completionPercentage}%</p>
        </div>
        <button onClick={() => navigate('/employee/dashboard')} className="btn btn-secondary">
          Back to Dashboard
        </button>
      </div>

      {progress?.courseCompleted && (
        <div className="card" style={{ background: 'rgba(16, 185, 129, 0.1)', borderColor: 'var(--success)', display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
          <CheckCircle size={32} style={{ color: 'var(--success)' }} />
          <div>
            <h3 style={{ color: 'var(--success)', fontWeight: '700' }}>Course Completed!</h3>
            <p style={{ color: 'var(--text-main)', fontSize: '14px' }}>
              Excellent job! You have watched all videos and successfully passed all mandatory tests. Your qualification has been updated.
            </p>
          </div>
        </div>
      )}

      <div className="player-container">
        {/* Left Side: Video Player & Description */}
        <div>
          {activeVideo ? (
            <>
              <div className="video-wrapper">
                <video
                  ref={videoRef}
                  src={`${UPLOADS_BASE_URL}${activeVideo.videoUrl}`}
                  controls
                  controlsList="nodownload"
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={handleVideoEnded}
                />
              </div>
              <div style={{ marginTop: '25px' }} className="card">
                <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '10px' }}>
                  Lesson {activeVideo.order}: {activeVideo.title}
                </h2>
                <p style={{ color: 'var(--text-muted)' }}>
                  {course.description}
                </p>
              </div>
            </>
          ) : (
            <div className="card" style={{ padding: '80px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No videos uploaded for this course yet.
            </div>
          )}

          {/* Reference Materials / PDF Downloads */}
          <div className="card" style={{ marginTop: '30px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '15px', color: 'var(--secondary)' }}>
              Course Attachments & Reference Materials
            </h3>
            {course.documents.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No documents attached to this course.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px' }}>
                {course.documents.map((doc) => (
                  <a 
                    key={doc.docId}
                    href={`${UPLOADS_BASE_URL}${doc.fileUrl}`} 
                    target="_blank" 
                    rel="noreferrer"
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '12px', 
                      padding: '12px 16px', 
                      background: '#F8FAFC', 
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      color: 'var(--text-main)',
                      fontWeight: '600',
                      fontSize: '14px',
                      transition: 'all 0.2s ease'
                    }}
                    className="attachment-link"
                  >
                    <FileDown size={20} style={{ color: 'var(--primary)' }} />
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {doc.title}
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Playlist Sidebar */}
        <div className="card playlist-card">
          <h3 className="playlist-title">Course Modules</h3>
          <div className="playlist-items">
            {course.videos.sort((a, b) => a.order - b.order).map((vid) => {
              const isLocked = isVideoLocked(vid);
              const isCompleted = isVideoCompleted(vid.videoId);
              const isActive = activeVideo?.videoId === vid.videoId;

              return (
                <div 
                  key={vid.videoId} 
                  className={`playlist-item ${isActive ? 'active' : ''} ${isLocked ? 'locked' : ''}`}
                  onClick={() => handleSelectVideo(vid)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                    {isLocked ? (
                      <Lock size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    ) : (
                      <Play size={16} style={{ color: isActive ? 'var(--primary)' : 'var(--text-muted)', flexShrink: 0 }} />
                    )}
                    <span style={{ 
                      fontSize: '14px', 
                      whiteSpace: 'nowrap', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis' 
                    }}>
                      {vid.order}. {vid.title}
                    </span>
                  </div>
                  
                  {isCompleted && (
                    <CheckCircle size={16} style={{ color: 'var(--success)', flexShrink: 0 }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quiz Modal */}
      {isQuizModalOpen && quizData && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ color: 'var(--primary)', marginBottom: '10px' }}>
                <GraduationCap size={44} style={{ margin: '0 auto' }} />
              </div>
              <h2 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--secondary)' }}>
                Mandatory Assessment Gate
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                You must pass this quiz before unlocking the next module. Passing score: <strong>{quizData.passingScore} of {quizData.questions.length} correct</strong>
              </p>
            </div>

            {quizResult ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                {quizResult.passed ? (
                  <div style={{ color: 'var(--success)' }}>
                    <CheckCircle size={64} style={{ margin: '0 auto 15px' }} />
                    <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>Test Passed Successfully!</h3>
                    <p style={{ color: 'var(--text-main)', fontSize: '15px' }}>
                      Score: <strong>{quizResult.score} / {quizResult.totalQuestions}</strong>. The next lesson is now unlocked!
                    </p>
                    <button 
                      onClick={() => {
                        setIsQuizModalOpen(false);
                        setQuizResult(null);
                      }} 
                      className="btn btn-primary" 
                      style={{ marginTop: '24px', padding: '12px 30px' }}
                    >
                      Continue Course
                    </button>
                  </div>
                ) : (
                  <div style={{ color: 'var(--error)' }}>
                    <AlertTriangle size={64} style={{ margin: '0 auto 15px' }} />
                    <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>Assessment Failed</h3>
                    <p style={{ color: 'var(--text-main)', fontSize: '15px' }}>
                      Score: <strong>{quizResult.score} / {quizResult.totalQuestions}</strong> (Required: {quizResult.passingScore}).
                    </p>
                    <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '8px' }}>
                      Please review the lesson material and retake the test.
                    </p>
                    <button 
                      onClick={() => {
                        setQuizResult(null);
                        setSelectedAnswers({});
                      }} 
                      className="btn btn-danger" 
                      style={{ marginTop: '24px', padding: '12px 30px' }}
                    >
                      Retake Quiz
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleQuizSubmit}>
                {quizData.questions.map((q, idx) => (
                  <div key={q.questionId} className="card" style={{ marginBottom: '20px', background: '#F8FAFC', padding: '20px' }}>
                    <div style={{ fontWeight: '700', marginBottom: '12px', fontSize: '15px' }}>
                      Q{idx + 1}. {q.text}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {q.options.map((opt, optIdx) => (
                        <label 
                          key={optIdx} 
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '10px', 
                            padding: '10px 14px', 
                            background: '#FFFFFF', 
                            border: selectedAnswers[q.questionId] === opt ? '2px solid var(--primary)' : '1px solid var(--border)',
                            borderRadius: '8px', 
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '500'
                          }}
                        >
                          <input
                            type="radio"
                            name={q.questionId}
                            value={opt}
                            checked={selectedAnswers[q.questionId] === opt}
                            onChange={() => handleOptionChange(q.questionId, opt)}
                            style={{ width: 'auto' }}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ width: '100%', padding: '14px', marginTop: '10px' }}
                  disabled={quizSubmitting || Object.keys(selectedAnswers).length < quizData.questions.length}
                >
                  {quizSubmitting ? 'Evaluating...' : 'Submit Answers'}
                </button>
              </form>
            )}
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

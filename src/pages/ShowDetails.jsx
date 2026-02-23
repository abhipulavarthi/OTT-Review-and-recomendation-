import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, ThumbsUp, ThumbsDown, Zap, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useData } from '../context/DataContext';
import './ShowDetails.css';

export default function ShowDetails() {
    const { id } = useParams();
    const { data, loading, error } = useData();

    if (loading) return <div className="dashboard page-transition" style={{ padding: '2rem' }}>Loading Netflix Review Intelligence Data...</div>;
    if (error) return <div className="dashboard page-transition" style={{ padding: '2rem', color: 'red' }}>Error loading data: {error}</div>;

    const show = data?.find(s => s.id === parseInt(id));
    const [dbReviews, setDbReviews] = useState([]);

    useEffect(() => {
        if (show) {
            fetch(`http://localhost:3001/api/reviews/${encodeURIComponent(show.title)}`)
                .then(res => res.json())
                .then(json => setDbReviews(json))
                .catch(err => console.error("Error fetching db reviews:", err));
        }
    }, [show]);

    if (!show) {
        return (
            <div className="error-state">
                <h2>Show not found</h2>
                <Link to="/" className="btn-secondary">Return Home</Link>
            </div>
        );
    }

    return (
        <div className="show-details page-transition">
            <Link to="/" className="back-link">
                <ArrowLeft size={20} /> Back to Dashboard
            </Link>

            <div className="details-header">
                <div className="details-poster-wrapper">
                    <img src={show.image} alt={show.title} className="details-poster fade-in" />
                    <div className="match-overlay">
                        <CheckCircle2 size={18} /> {show.matchPercentage}% Match
                    </div>
                </div>

                <div className="details-info fade-in" style={{ animationDelay: '0.1s' }}>
                    <div className="tags-row">
                        <span className="platform-tag glass-panel">{show.platform}</span>
                        <span className="genre-tag glass-panel">{show.genre}</span>
                    </div>
                    <h1>{show.title}</h1>
                    <p className="synopsis">{show.synopsis}</p>

                    <div className="stats-row">
                        <div className="stat-card glass-panel glow-effect">
                            <Zap color="var(--primary)" size={24} />
                            <div className="stat-card-text">
                                <span className="stat-value">{show.sentimentScore}/100</span>
                                <span className="stat-label">AI Sentiment Score</span>
                            </div>
                        </div>
                        <div className="stat-card glass-panel">
                            <Star color="var(--warning)" size={24} />
                            <div className="stat-card-text">
                                <span className="stat-value">{show.totalReviews}</span>
                                <span className="stat-label">Reviews Analyzed</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="intelligence-grid fade-in" style={{ animationDelay: '0.2s' }}>
                <div className="intel-card glass-panel full-width">
                    <h3>🧠 AI Review Summary</h3>
                    <p className="ai-summary-text">{show.aiSummary}</p>
                </div>

                <div className="intel-card glass-panel">
                    <h3>Sentiment Breakdown</h3>
                    <div className="sentiment-bars-vertical">
                        <div className="sentiment-row">
                            <div className="sentiment-label">
                                <ThumbsUp size={16} color="var(--success)" /> Positive
                            </div>
                            <div className="bar-bg">
                                <div className="bar-fill bg-success" style={{ width: `${show.sentimentSplit.positive}%` }}></div>
                            </div>
                            <span className="percent-label">{show.sentimentSplit.positive}%</span>
                        </div>
                        <div className="sentiment-row">
                            <div className="sentiment-label">
                                <ShieldAlert size={16} color="var(--warning)" /> Neutral
                            </div>
                            <div className="bar-bg">
                                <div className="bar-fill bg-warning" style={{ width: `${show.sentimentSplit.neutral}%` }}></div>
                            </div>
                            <span className="percent-label">{show.sentimentSplit.neutral}%</span>
                        </div>
                        <div className="sentiment-row">
                            <div className="sentiment-label">
                                <ThumbsDown size={16} color="var(--danger)" /> Negative
                            </div>
                            <div className="bar-bg">
                                <div className="bar-fill bg-danger" style={{ width: `${show.sentimentSplit.negative}%` }}></div>
                            </div>
                            <span className="percent-label">{show.sentimentSplit.negative}%</span>
                        </div>
                    </div>
                </div>

                <div className="intel-card glass-panel">
                    <h3>Top Highlighted Reviews</h3>
                    <div className="reviews-list">
                        {show.reviews.map(review => (
                            <div key={review.id} className="review-item">
                                <div className="review-header">
                                    <span className="review-user">{review.user}</span>
                                    <div className="review-rating">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={14} fill={i < review.rating ? "var(--warning)" : "none"} color="var(--warning)" />
                                        ))}
                                    </div>
                                </div>
                                <p className="review-text">"{review.text}"</p>
                                <span className={`review-sentiment-tag ${review.sentiment}`}>
                                    {review.sentiment} Context
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {dbReviews.length > 0 && (
                <div className="intelligence-grid fade-in" style={{ animationDelay: '0.3s', marginTop: '1.5rem' }}>
                    <div className="intel-card glass-panel full-width" style={{ gridColumn: '1 / -1' }}>
                        <h3>🗄️ Analyst Database: Recent Reviews</h3>
                        <div className="reviews-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                            {dbReviews.map(review => (
                                <div key={review.id} className="review-item" style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px' }}>
                                    <div className="review-header">
                                        <span className="review-user" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{review.language} | {review.structure}</span>
                                        <div className="review-rating">
                                            <span className={`review-sentiment-tag ${review.sentiment.toLowerCase()}`}>
                                                {review.sentiment} ({review.confidence})
                                            </span>
                                        </div>
                                    </div>
                                    <p className="review-text" style={{ fontStyle: 'italic', fontSize: '1.2rem', margin: '10px 0' }}>"{review.review_text}"</p>
                                    <div className="nlp-keywords">
                                        {review.keywords && String(review.keywords).split(',').map((kw, i) => (
                                            <span key={i} className="nlp-keyword" style={{ fontSize: '0.7rem', color: '#a78bfa', marginRight: '5px' }}>#{kw.trim()}</span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

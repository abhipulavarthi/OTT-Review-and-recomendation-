import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Info, TrendingUp, BarChart, CheckCircle } from 'lucide-react';
import { useData } from '../context/DataContext';
import './Dashboard.css';

export default function Dashboard() {
    const { data, loading, error } = useData();
    const [heroIndex, setHeroIndex] = useState(0);

    useEffect(() => {
        if (data && data.length > 0) {
            const interval = setInterval(() => {
                // Randomly pick one of the top 50 shows
                const randomIndex = Math.floor(Math.random() * Math.min(data.length, 50));
                setHeroIndex(randomIndex);
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [data]);

    if (loading) return <div className="dashboard page-transition" style={{ padding: '2rem' }}>Loading Netflix Review Intelligence Data...</div>;
    if (error) return <div className="dashboard page-transition" style={{ padding: '2rem', color: 'red' }}>Error loading data: {error}</div>;
    if (!data || data.length === 0) return <div className="dashboard page-transition" style={{ padding: '2rem' }}>No data available.</div>;

    const trendingShows = data.slice(0, 12);
    const heroShow = data[heroIndex] || data[0];

    return (
        <div className="dashboard page-transition">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-background" style={{ backgroundImage: `url(${heroShow.image})` }}>
                    <div className="hero-gradient"></div>
                </div>

                <div key={heroShow.id} className="hero-content fade-in">
                    <div className="match-badge">
                        <CheckCircle size={16} color="var(--success)" />
                        <span>{heroShow.matchPercentage}% Match for you</span>
                    </div>
                    <h2 className="hero-title">{heroShow.title}</h2>

                    <div className="hero-meta">
                        <span className="platform-tag">{heroShow.platform}</span>
                        <span className="genre-tag">{heroShow.genre}</span>
                        <div className="sentiment-score-badge">
                            <BarChart size={16} />
                            Sentiment: {heroShow.sentimentScore}/100
                        </div>
                    </div>

                    <p className="hero-summary">{heroShow.aiSummary}</p>

                    <div className="hero-actions">
                        <a href={heroShow.netflixLink} target="_blank" rel="noopener noreferrer" className="btn-primary">
                            <Play fill="currentColor" size={20} /> Watch Now
                        </a>
                        <Link to={`/show/${heroShow.id}`} className="btn-secondary glass-panel">
                            <Info size={20} /> Info
                        </Link>
                    </div>
                </div>
            </section>

            {/* Trending Intel Section */}
            <section className="trending-section">
                <div className="section-header">
                    <h3>
                        <TrendingUp color="var(--secondary)" size={24} />
                        Trending Intel
                    </h3>
                    <button className="view-all-btn">View All</button>
                </div>

                <div className="trending-grid">
                    {trendingShows.map((show, index) => (
                        <Link to={`/show/${show.id}`} key={show.id} className="show-card fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                            <div className="card-image-wrapper">
                                <img src={show.image} alt={show.title} className="card-image" />
                                <div className="card-overlay">
                                    <div className="overlay-score">{show.sentimentScore}</div>
                                    <span className="overlay-label">AI Score</span>
                                </div>
                            </div>
                            <div className="card-content">
                                <div className="card-header">
                                    <h4>{show.title}</h4>
                                    <span className="platform-micro-tag">{show.platform}</span>
                                </div>
                                <div className="card-stats">
                                    <span>{show.genre}</span>
                                    <span className="dot">•</span>
                                    <span>{show.totalReviews} Reviews</span>
                                </div>

                                <div className="sentiment-bar">
                                    <div className="sentiment-fill positive" style={{ width: `${show.sentimentSplit.positive}%` }}></div>
                                    <div className="sentiment-fill neutral" style={{ width: `${show.sentimentSplit.neutral}%` }}></div>
                                    <div className="sentiment-fill negative" style={{ width: `${show.sentimentSplit.negative}%` }}></div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
}

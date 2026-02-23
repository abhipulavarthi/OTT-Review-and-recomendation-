import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Compass, Star } from 'lucide-react';
import { useData } from '../context/DataContext';
import './Discover.css';

export default function Discover() {
    const { data, loading, error } = useData();
    const [searchQuery, setSearchQuery] = useState('');

    // Memoize filtered results to improve performance, especially with a large dataset
    const filteredShows = useMemo(() => {
        if (!data) return [];
        if (!searchQuery.trim()) return data; // Return first 100 initially to not overload DOM if no search

        return data.filter(show =>
            show.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            show.genre.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [data, searchQuery]);

    // Display only first 50 results to prevent browser lag with large DOM
    const displayShows = filteredShows.slice(0, 50);

    if (loading) return <div className="discover-page page-transition"><div className="loading-state">Loading Netflix Discover...</div></div>;
    if (error) return <div className="discover-page page-transition"><div className="error-state">Error: {error}</div></div>;

    return (
        <div className="discover-page page-transition">
            <div className="discover-header">
                <div className="discover-title">
                    <Compass size={32} color="var(--primary)" />
                    <h1>Discover Movies & Shows</h1>
                </div>

                <div className="search-bar-container glass-panel">
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search by title, genre, or keywords..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="search-results-meta">
                {searchQuery.trim() ? (
                    <p>Found <strong>{filteredShows.length}</strong> results for "{searchQuery}"</p>
                ) : (
                    <p>Showing <strong>{displayShows.length}</strong> top trending entries. Use search to find more.</p>
                )}
            </div>

            <div className="discover-grid">
                {displayShows.map((show, index) => (
                    <Link to={`/show/${show.id}`} key={show.id} className="discover-card fade-in" style={{ animationDelay: `${(index % 10) * 0.05}s` }}>
                        <div className="discover-card-img-wrapper">
                            <img src={show.image} alt={show.title} className="discover-card-img" />
                            <div className="match-badge-small">
                                {show.matchPercentage}% Match
                            </div>
                        </div>
                        <div className="discover-card-info">
                            <h3 className="discover-card-title">{show.title}</h3>
                            <div className="discover-card-meta">
                                <span className="genre-pill">{show.genre.split(',')[0]}</span>
                                <span className="platform-pill">{show.platform}</span>
                            </div>
                            <div className="discover-card-stats">
                                <span className="sentiment-stat">
                                    <Star size={14} fill="var(--warning)" color="var(--warning)" />
                                    {show.sentimentScore}/100
                                </span>
                                <span className="reviews-stat">{show.totalReviews} votes</span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {filteredShows.length === 0 && (
                <div className="empty-state glass-panel">
                    <Search size={48} color="var(--text-muted)" />
                    <h2>No matches found</h2>
                    <p>Try adjusting your search terms or keywords.</p>
                </div>
            )}
        </div>
    );
}

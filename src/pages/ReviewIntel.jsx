import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BarChart2, Filter, Star, Globe, Film } from 'lucide-react';
import { useData } from '../context/DataContext';
import './ReviewIntel.css';

export default function ReviewIntel() {
    const { data, loading, error } = useData();
    const [selectedLanguage, setSelectedLanguage] = useState('');
    const [selectedGenre, setSelectedGenre] = useState('');

    // Extract unique languages and genres for the dropdowns
    const { languages, genres } = useMemo(() => {
        if (!data) return { languages: [], genres: [] };

        const langSet = new Set();
        const genreSet = new Set();

        data.forEach(show => {
            if (show.language && show.language !== 'Unknown') {
                langSet.add(show.language);
            }

            if (show.originalData.Genre) {
                // Split by comma in case there are multiple, trim whitespace
                show.originalData.Genre.split(',').forEach(g => {
                    const trimmed = g.trim();
                    if (trimmed) genreSet.add(trimmed);
                });
            }
        });

        return {
            languages: Array.from(langSet).sort(),
            genres: Array.from(genreSet).sort(),
        };
    }, [data]);

    // Filter shows based on selected language and genre
    const filteredShows = useMemo(() => {
        if (!data) return [];

        return data.filter(show => {
            const matchLanguage = selectedLanguage === '' || show.language === selectedLanguage;

            const showGenres = show.originalData.Genre ? show.originalData.Genre.split(',').map(g => g.trim()) : [];
            const matchGenre = selectedGenre === '' || showGenres.includes(selectedGenre);

            return matchLanguage && matchGenre;
        });
    }, [data, selectedLanguage, selectedGenre]);

    const displayShows = filteredShows.slice(0, 50); // Limit to top 50 for performance

    if (loading) return <div className="intel-page page-transition"><div className="loading-state">Loading Review Intelligence Data...</div></div>;
    if (error) return <div className="intel-page page-transition"><div className="error-state">Error: {error}</div></div>;

    return (
        <div className="intel-page page-transition">
            <div className="intel-header">
                <div className="intel-title">
                    <BarChart2 size={32} color="var(--primary)" />
                    <h1>Review Intelligence Explorer</h1>
                </div>
                <p className="intel-subtitle">Cross-reference genres and languages to uncover audience sentiment patterns.</p>

                <div className="filters-container glass-panel">
                    <div className="filter-group">
                        <label className="filter-label">
                            <Globe size={16} /> Language
                        </label>
                        <select
                            className="filter-dropdown"
                            value={selectedLanguage}
                            onChange={(e) => setSelectedLanguage(e.target.value)}
                        >
                            <option value="">All Languages</option>
                            {languages.map(lang => (
                                <option key={lang} value={lang}>{lang}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label className="filter-label">
                            <Film size={16} /> Genre
                        </label>
                        <select
                            className="filter-dropdown"
                            value={selectedGenre}
                            onChange={(e) => setSelectedGenre(e.target.value)}
                        >
                            <option value="">All Genres</option>
                            {genres.map(genre => (
                                <option key={genre} value={genre}>{genre}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="results-meta">
                <Filter size={16} color="var(--primary)" />
                <p>
                    Found <strong>{filteredShows.length}</strong> titles
                    {selectedLanguage ? ` in ${selectedLanguage}` : ' across all languages'}
                    {selectedGenre ? ` for ${selectedGenre}` : ' across all genres'}
                </p>
            </div>

            <div className="intel-grid">
                {displayShows.map((show, index) => (
                    <Link to={`/show/${show.id}`} key={show.id} className="intel-card fade-in" style={{ animationDelay: `${(index % 10) * 0.05}s` }}>
                        <div className="intel-card-header">
                            <div className="intel-card-title-container">
                                <h3 className="intel-card-title" title={show.title}>{show.title}</h3>
                                <span className="intel-language-tag">{show.language}</span>
                            </div>
                            <div className="sentiment-circular">
                                <span className="sc-value">{show.sentimentScore}</span>
                            </div>
                        </div>

                        <div className="intel-card-body">
                            <div className="intel-tags-scroll">
                                {show.originalData.Genre?.split(',').map(g => g.trim()).map(genre => (
                                    <span key={genre} className={`intel-tag ${genre === selectedGenre ? 'active' : ''}`}>
                                        {genre}
                                    </span>
                                ))}
                            </div>

                            <div className="intel-sentiment-bars">
                                <div className="intel-bar-wrapper">
                                    <div className="intel-bar positive" style={{ width: `${show.sentimentSplit.positive}%` }}></div>
                                </div>
                                <div className="intel-bar-labels">
                                    <span className="pos">+{show.sentimentSplit.positive}%</span>
                                    <span className="neg">-{show.sentimentSplit.negative}%</span>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {filteredShows.length === 0 && (
                <div className="empty-state glass-panel fade-in">
                    <Filter size={48} color="var(--text-muted)" />
                    <h2>No matching titles</h2>
                    <p>No titles found that match both the selected language and genre.</p>
                    <button
                        className="btn-secondary"
                        style={{ marginTop: '1.5rem' }}
                        onClick={() => {
                            setSelectedLanguage('');
                            setSelectedGenre('');
                        }}
                    >
                        Clear Filters
                    </button>
                </div>
            )}
        </div>
    );
}

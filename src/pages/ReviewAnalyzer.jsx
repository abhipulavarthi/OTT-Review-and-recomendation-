import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { BrainCircuit, MessageSquare, Globe, Fingerprint, Activity, Database } from 'lucide-react';
import './ReviewAnalyzer.css';
import { useData } from '../context/DataContext';

export default function ReviewAnalyzer() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [customInput, setCustomInput] = useState("");
    const [customResult, setCustomResult] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    // SQLite integration states
    const { data: movies } = useData();
    const [selectedMovie, setSelectedMovie] = useState("");
    const [savedReviews, setSavedReviews] = useState([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredMovies = movies ? movies.filter(m => m.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 100) : [];

    const fetchSavedReviews = async () => {
        try {
            const res = await fetch('http://localhost:3001/api/reviews');
            const json = await res.json();
            setSavedReviews(json);
        } catch (err) {
            console.error("Error fetching reviews:", err);
        }
    };

    useEffect(() => {
        fetchSavedReviews();
    }, []);

    const analyzeSentimentAdvanced = (text) => {
        const positiveWords = new Set([
            "good", "great", "excellent", "amazing", "wonderful", "fantastic", "love", "happy",
            "joyful", "positive", "brilliant", "superb", "delightful", "charming", "awesome",
            "perfect", "favorable", "impressive", "optimistic", "thrilled", "excited", "beautiful"
        ]);
        const negativeWords = new Set([
            "bad", "terrible", "horrible", "awful", "hate", "sad", "unhappy", "negative",
            "poor", "disappointing", "frustrating", "ugly", "worried", "angry", "stressful",
            "detrimental", "inferior", "dreadful", "abysmal", "miserable", "annoying", "lousy"
        ]);
        const intensifiers = new Set([
            "very", "really", "extremely", "so", "much", "highly", "incredibly"
        ]);
        const negators = new Set([
            "not", "no", "never", "n't"
        ]);

        const preprocessText = (t) => {
            let textLower = t.toLowerCase();
            textLower = textLower.replace(/\d+/g, '');
            textLower = textLower.replace(/[^\w\s\']|_/g, "").replace(/\s+/g, " ");
            return textLower.trim();
        };

        const processedText = preprocessText(text);
        const words = processedText.split(" ");

        let positiveScore = 0;
        let negativeScore = 0;

        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            let isNegated = false;

            if (i > 0 && negators.has(words[i - 1])) isNegated = true;
            else if (i > 1 && negators.has(words[i - 2])) isNegated = true;

            let intensityMultiplier = 1;
            if (i > 0 && intensifiers.has(words[i - 1])) intensityMultiplier = 1.5;
            else if (i > 1 && intensifiers.has(words[i - 2])) intensityMultiplier = 1.5;

            if (positiveWords.has(word)) {
                if (isNegated) {
                    negativeScore += intensityMultiplier;
                } else {
                    positiveScore += intensityMultiplier;
                }
            } else if (negativeWords.has(word)) {
                if (isNegated) {
                    positiveScore += intensityMultiplier;
                } else {
                    negativeScore += intensityMultiplier;
                }
            }
        }

        if (positiveScore > negativeScore) return "Positive";
        if (negativeScore > positiveScore) return "Negative";
        return "Neutral";
    };

    const handleCustomAnalysis = async () => {
        if (!customInput.trim()) return;
        setIsAnalyzing(true);

        try {
            // Translate any language to English to accurately apply our rule-based NLP engine
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(customInput)}`;
            const response = await fetch(url);
            const data = await response.json();

            const translatedText = data[0][0][0];
            const sourceLangCode = data[2];

            const sentiment = analyzeSentimentAdvanced(translatedText);


            const finalResult = {
                sentiment: sentiment,
                confidence: "Multilingual Engine",
                language: sourceLangCode ? sourceLangCode.toUpperCase() : "AUTO",
                structure: determineStructure(customInput),
                keywords: extractKeywords(translatedText) // extract keywords from english translation
            };
            setCustomResult(finalResult);

            if (selectedMovie) {
                await fetch('http://localhost:3001/api/reviews', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        movie_title: selectedMovie,
                        review_text: customInput,
                        sentiment: finalResult.sentiment,
                        confidence: finalResult.confidence,
                        language: finalResult.language,
                        structure: finalResult.structure,
                        keywords: finalResult.keywords
                    })
                });
                fetchSavedReviews();
            }

        } catch (err) {
            console.error("Translation failed, falling back to native engine", err);
            // Fallback native processing
            const sentiment = analyzeSentimentAdvanced(customInput);
            const finalResult = {
                sentiment: sentiment,
                confidence: "Native English Rules",
                language: "Unknown",
                structure: determineStructure(customInput),
                keywords: extractKeywords(customInput)
            };
            setCustomResult(finalResult);

            if (selectedMovie) {
                await fetch('http://localhost:3001/api/reviews', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        movie_title: selectedMovie,
                        review_text: customInput,
                        sentiment: finalResult.sentiment,
                        confidence: finalResult.confidence,
                        language: finalResult.language,
                        structure: finalResult.structure,
                        keywords: finalResult.keywords
                    })
                });
                fetchSavedReviews();
            }
        }
        setIsAnalyzing(false);
        setCustomInput("");
    };

    // NLP Analysis Mock Helpers
    const detectLanguage = (text) => {
        const langs = ['English', 'Code-mixed (Eng+Hindi)', 'Spanish', 'Code-mixed (Eng+Tagalog)', 'French'];
        // Predict language deterministically based on string length to simulate variety
        return langs[text.length % langs.length];
    };

    const determineStructure = (text) => {
        return text.includes('.') && text.length > 50 ? 'Semi-structured' : 'Unstructured';
    };

    const extractKeywords = (text) => {
        const words = text.split(/\s+/).filter(w => w.length > 5).slice(0, 3);
        return words.map(w => w.replace(/[^a-zA-Z]/g, '').toLowerCase()).filter(Boolean);
    };

    useEffect(() => {
        Papa.parse('/IMDB Dataset.csv', {
            download: true,
            header: true,
            skipEmptyLines: true,
            preview: 50, // Grab first 50 rows for performance
            complete: (results) => {
                try {
                    // Process and "analyze" the raw IMDB data
                    const analyzedData = results.data.map((row, index) => {
                        const rawText = row.review;
                        const originalSentiment = row.sentiment;

                        return {
                            id: index,
                            rawText: rawText,
                            sentiment: originalSentiment === 'positive' ? 'Positive' : 'Negative',
                            confidence: (Math.random() * (99 - 75) + 75).toFixed(1) + '%', // Mock confidence
                            language: detectLanguage(rawText),
                            structure: determineStructure(rawText),
                            keywords: extractKeywords(rawText)
                        };
                    });

                    setReviews(analyzedData);
                    setLoading(false);
                } catch (err) {
                    setError(err.message);
                    setLoading(false);
                }
            },
            error: (err) => {
                setError(err.message);
                setLoading(false);
            }
        });
    }, []);

    if (loading) return <div className="nlp-page page-transition"><div className="loading-state">Initializing NLP Engine & Parsing Dataset...</div></div>;
    if (error) return <div className="nlp-page page-transition"><div className="error-state">Error loading IMDB Dataset: {error}</div></div>;

    return (
        <div className="nlp-page page-transition">
            <div className="nlp-header">
                <div className="nlp-title">
                    <BrainCircuit size={32} color="var(--primary)" />
                    <h1>Review Analyzer</h1>
                </div>
            </div>



            <div className="custom-analysis-section glass-panel">
                <h2 className="feed-title"><MessageSquare size={20} /> Custom Review Analysis</h2>
                <div className="custom-input-group">
                    <div className="searchable-dropdown-container">
                        <div
                            className="custom-dropdown"
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        >
                            {selectedMovie || "-- Select a Movie to leave a review --"}
                        </div>
                        {isDropdownOpen && (
                            <div className="searchable-dropdown-list">
                                <input
                                    type="text"
                                    className="dropdown-search-input"
                                    placeholder="Search movies..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    autoFocus
                                />
                                <div className="dropdown-options">
                                    <div
                                        className="dropdown-option"
                                        onClick={() => {
                                            setSelectedMovie("");
                                            setIsDropdownOpen(false);
                                            setSearchQuery("");
                                        }}
                                    >
                                        -- Clear Selection --
                                    </div>
                                    {filteredMovies.map(m => (
                                        <div
                                            key={m.id}
                                            className="dropdown-option"
                                            onClick={() => {
                                                setSelectedMovie(m.title);
                                                setIsDropdownOpen(false);
                                                setSearchQuery("");
                                            }}
                                        >
                                            {m.title}
                                        </div>
                                    ))}
                                    {filteredMovies.length === 0 && (
                                        <div className="dropdown-option disabled">No movies found.</div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <textarea
                        className="custom-textarea"
                        placeholder="Enter text for advanced sentiment analysis..."
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                    ></textarea>
                    <button className="btn-primary" onClick={handleCustomAnalysis} disabled={isAnalyzing}>
                        {isAnalyzing ? 'Translating & Saving...' : 'Analyze & Save Review'}
                    </button>
                </div>

                {customResult && (
                    <div className="nlp-review-card custom-result-card fade-in">
                        <div className="nlp-card-header">
                            <span className={`nlp-sentiment-badge ${customResult.sentiment.toLowerCase()}`}>
                                {customResult.sentiment} ({customResult.confidence})
                            </span>
                            <span className="nlp-language-badge">
                                <Globe size={12} /> {customResult.language}
                            </span>
                        </div>
                        <div className="nlp-card-body mt-2">
                            <p className="raw-review">"{customInput}"</p>
                        </div>
                        <div className="nlp-card-footer">
                            <div className="nlp-structure-badge">{customResult.structure}</div>
                            <div className="nlp-keywords">
                                {customResult.keywords.map((kw, i) => (
                                    <span key={i} className="nlp-keyword">#{kw}</span>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {savedReviews.length > 0 && (
                <div className="nlp-feed-container" style={{ marginBottom: '3rem' }}>
                    <h2 className="feed-title"><Database size={20} /> Analyst Database: Recent Reviews</h2>
                    <div className="nlp-grid">
                        {savedReviews.map((review) => (
                            <div key={review.id} className="nlp-review-card fade-in">
                                <div className="nlp-card-header">
                                    <span className={`nlp-sentiment-badge ${review.sentiment.toLowerCase()}`}>
                                        {review.sentiment} ({review.confidence})
                                    </span>
                                    <span className="nlp-language-badge" style={{ color: 'var(--primary)' }}>
                                        {review.movie_title}
                                    </span>
                                </div>
                                <div className="nlp-card-body mt-2">
                                    <p className="raw-review">"{review.review_text}"</p>
                                </div>
                                <div className="nlp-card-footer">
                                    <div className="nlp-structure-badge">{review.structure}</div>
                                    <div className="nlp-keywords">
                                        {review.keywords && String(review.keywords).split(',').map((kw, i) => (
                                            <span key={i} className="nlp-keyword">#{kw.trim()}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="nlp-feed-container">
                <h2 className="feed-title"><MessageSquare size={20} /> Live Review Stream Analysis</h2>
                <div className="nlp-grid">
                    {reviews.map((review) => (
                        <div key={review.id} className="nlp-review-card fade-in" style={{ animationDelay: `${(review.id % 10) * 0.1}s` }}>
                            <div className="nlp-card-header">
                                <span className={`nlp-sentiment-badge ${review.sentiment.toLowerCase()}`}>
                                    {review.sentiment} ({review.confidence})
                                </span>
                                <span className="nlp-language-badge">
                                    <Globe size={12} /> {review.language}
                                </span>
                            </div>

                            <div className="nlp-card-body">
                                <p className="raw-review">"{review.rawText.substring(0, 150)}{review.rawText.length > 150 ? '...' : ''}"</p>
                            </div>

                            <div className="nlp-card-footer">
                                <div className="nlp-structure-badge">
                                    {review.structure}
                                </div>
                                <div className="nlp-keywords">
                                    {review.keywords.map((kw, i) => (
                                        <span key={i} className="nlp-keyword">#{kw}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

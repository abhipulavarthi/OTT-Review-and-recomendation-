import React, { createContext, useState, useEffect, useContext } from 'react';
import Papa from 'papaparse';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        Papa.parse('/NetflixDataset.csv', {
            download: true,
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                try {
                    // Parse and map the dataset to our app's format
                    const parsedData = results.data
                        .filter(row => row.Title && row.Image) // Filter rows with essential data
                        .map((row, index) => {
                            const imdbScore = parseFloat(row['IMDb Score']) || 5.0;
                            const hiddenGemScore = parseFloat(row['Hidden Gem Score']) || 5.0;

                            const sentimentScore = Math.floor(imdbScore * 10);
                            const matchPercentage = Math.floor(hiddenGemScore * 10);
                            const totalReviews = row['IMDb Votes'] ? row['IMDb Votes'] : 'Unknown';

                            // Calculate split loosely based on imdbScore
                            const positive = Math.min(Math.floor(imdbScore * 10), 95);
                            const neutral = Math.max(Math.floor((100 - positive) * 0.7), 2);
                            const negative = 100 - positive - neutral;

                            return {
                                id: index + 1,
                                title: row.Title,
                                platform: 'Netflix',
                                genre: row.Genre || 'Entertainment',
                                language: row.Languages ? row.Languages.split(',')[0].trim() : 'Unknown', // Primary language
                                allLanguages: row.Languages || 'Unknown',
                                image: row.Image,
                                netflixLink: row['Netflix Link'] || '#',
                                sentimentScore,
                                totalReviews,
                                matchPercentage,
                                synopsis: row.Summary || 'No summary available.',
                                aiSummary: `AI Analysis based on ${totalReviews} ratings: Audiences gave this an average IMDb score of ${imdbScore}. It is widely regarded as a ${imdbScore >= 8 ? 'must-watch' : imdbScore >= 6 ? 'decent choice' : 'mixed bag'}, featuring tags like ${row.Tags || 'various themes'}. Directed by ${row.Director || 'various'}.`,
                                sentimentSplit: { positive, neutral, negative },
                                reviews: [
                                    {
                                        id: 1,
                                        user: "Critic101",
                                        rating: Math.ceil(imdbScore / 2),
                                        text: `Really enjoyed the ${row.Genre} elements.`,
                                        sentiment: imdbScore > 7 ? "positive" : "neutral"
                                    },
                                    {
                                        id: 2,
                                        user: "BingeWatcher",
                                        rating: imdbScore > 6 ? 4 : 2,
                                        text: `The pacing was interesting, especially with ${row.Actors ? row.Actors.split(',')[0] : 'the lead cast'}.`,
                                        sentiment: imdbScore > 6 ? "positive" : "negative"
                                    },
                                    {
                                        id: 3,
                                        user: "CasualViewer",
                                        rating: Math.floor(imdbScore / 2) || 1,
                                        text: `It's pretty good for a ${row['Series or Movie']}!`,
                                        sentiment: "neutral"
                                    }
                                ],
                                originalData: row
                            };
                        });

                    setData(parsedData);
                    setLoading(false);
                } catch (err) {
                    setError(err.message);
                    setLoading(false);
                }
            },
            error: (error) => {
                setError(error.message);
                setLoading(false);
            }
        });
    }, []);

    return (
        <DataContext.Provider value={{ data, loading, error }}>
            {children}
        </DataContext.Provider>
    );
};

export const trendingShows = [
    {
        id: 1,
        title: "Quantum Paradox",
        platform: "Netflix",
        genre: "Sci-Fi",
        image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop",
        sentimentScore: 92,
        totalReviews: "124K",
        matchPercentage: 98,
        synopsis: "A brilliant physicist discovers a way to alter past decisions, but each change splinters reality into increasingly unstable parallel dimensions.",
        aiSummary: "Viewers overwhelmingly praise the mind-bending plot and stunning visual effects. The pacing in season 1 is sometimes criticized, but the emotional depth of the protagonist keeps audiences hooked. Highly recommended for fans of cerebral sci-fi.",
        reviews: [
            { id: 101, user: "Alex J.", rating: 5, text: "Absolutely blew my mind. The writing is incredibly tight for a time travel show.", sentiment: "positive" },
            { id: 102, user: "Sarah M.", rating: 4, text: "Great visuals but the middle episodes were a bit slow. Still worth the watch!", sentiment: "neutral" },
            { id: 103, user: "Dave R.", rating: 5, text: "Best sci-fi series since Dark. The acting is top tier.", sentiment: "positive" }
        ],
        sentimentSplit: { positive: 75, neutral: 18, negative: 7 }
    },
    {
        id: 2,
        title: "Neon Shadows",
        platform: "Prime Video",
        genre: "Cyberpunk Thriller",
        image: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?q=80&w=1000&auto=format&fit=crop",
        sentimentScore: 84,
        totalReviews: "89K",
        matchPercentage: 85,
        synopsis: "In a dystopian cyberpunk city, a rogue corporate detective unravels a conspiracy involving AI-driven augmentations.",
        aiSummary: "The aesthetic and action sequences are consistently praised. However, some reviewers feel the plot relies too heavily on established cyberpunk tropes. Overall positive sentiment driven by high-octane entertainment.",
        reviews: [
            { id: 201, user: "Chris L.", rating: 5, text: "Visual masterpiece! The neon cityscapes feel incredibly lived in.", sentiment: "positive" },
            { id: 202, user: "Pat T.", rating: 3, text: "Cool action, but the story is nothing we haven't seen before in Blade Runner.", sentiment: "neutral" }
        ],
        sentimentSplit: { positive: 60, neutral: 30, negative: 10 }
    },
    {
        id: 3,
        title: "The Silent Crown",
        platform: "HBO Max",
        genre: "Historical Drama",
        image: "https://images.unsplash.com/photo-1599827552599-2f3b904eb1ea?q=80&w=1000&auto=format&fit=crop",
        sentimentScore: 96,
        totalReviews: "210K",
        matchPercentage: 70,
        synopsis: "An intimate look into the hidden lives of the European monarchs during the tumultuous 18th century.",
        aiSummary: "Critically acclaimed for its historical accuracy, costume design, and powerhouse performances. Viewers describe it as a 'slow burn' that heavily rewards patience.",
        reviews: [
            { id: 301, user: "Emma W.", rating: 5, text: "The attention to detail in the costumes alone deserves every award.", sentiment: "positive" },
            { id: 302, user: "John D.", rating: 2, text: "Far too slow. I gave up after 3 episodes. Not for me.", sentiment: "negative" }
        ],
        sentimentSplit: { positive: 88, neutral: 7, negative: 5 }
    }
];

export const userProfile = {
    name: "Alex Vance",
    avatar: "https://i.pravatar.cc/150?img=11",
    favoriteGenres: ["Sci-Fi", "Thriller", "Documentary"],
    recentActivity: "Reviewed 'Neon Shadows'"
};

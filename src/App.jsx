import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ShowDetails from './pages/ShowDetails';
import Discover from './pages/Discover';
import ReviewIntel from './pages/ReviewIntel';
import ReviewAnalyzer from './pages/ReviewAnalyzer';
import NotFound from './pages/NotFound';
import './App.css'; // Add app-specific CSS for layout

function App() {
  return (
    <Router>
      <div className="layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/intel" element={<ReviewIntel />} />
            <Route path="/nlp" element={<ReviewAnalyzer />} />
            <Route path="/show/:id" element={<ShowDetails />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

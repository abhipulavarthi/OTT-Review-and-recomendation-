import { Link, useLocation } from 'react-router-dom';
import { Home, Compass, BarChart2, BrainCircuit } from 'lucide-react';
import './Sidebar.css';

export default function Sidebar() {
    const location = useLocation();

    const navItems = [
        { name: 'Dashboard', path: '/', icon: <Home size={20} /> },
        { name: 'Discover', path: '/discover', icon: <Compass size={20} /> },
        { name: 'Review Intel', path: '/intel', icon: <BarChart2 size={20} /> },
        { name: 'Review Analyzer', path: '/nlp', icon: <BrainCircuit size={20} /> },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <h2>SMART<span>OTT</span></h2>
            </div>

            <nav className="sidebar-nav">
                <ul>
                    {navItems.map((item) => (
                        <li key={item.name}>
                            <Link
                                to={item.path}
                                className={location.pathname === item.path ? 'nav-link active' : 'nav-link'}
                            >
                                {item.icon}
                                <span>{item.name}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
}

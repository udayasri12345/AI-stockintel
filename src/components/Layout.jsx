import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, LineChart, Bookmark, Compass, Briefcase, Moon, Sun, Menu, X, Bell, Search, Hexagon, LogOut, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Watchlist', path: '/watchlist', icon: Bookmark },
    { name: 'Discover', path: '/discover', icon: Compass },
    { name: 'Portfolio', path: '/portfolio', icon: Briefcase },
];

export default function Layout({ children }) {
    const [theme, setTheme] = useState('dark');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();
    const location = useLocation();
    const { currentUser, logout } = useAuth();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    // Close mobile menu on route change
    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const profileRef = useRef(null);

    const toggleTheme = () => {
        setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
    };

    useEffect(() => {
        function handleClickOutside(event) {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setProfileMenuOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/stock/${searchQuery.trim().toUpperCase()}`);
            setSearchQuery('');
        }
    };

    return (
        <div className="flex h-screen overflow-hidden bg-[var(--bg-primary)] transition-colors duration-300">
            {/* Sidebar (Desktop) */}
            <aside className="hidden md:flex flex-col w-64 border-r border-[var(--border-color)] bg-[var(--bg-card)] shrink-0 transition-colors duration-300">
                <div className="h-16 flex items-center px-6 border-b border-[var(--border-color)]">
                    <Hexagon className="w-8 h-8 text-blue-500 mr-2" />
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-blue-600">
                        StockIntel
                    </span>
                </div>

                <nav className="flex-1 overflow-y-auto py-6 flex flex-col gap-2 px-4">
                    <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 px-2">Menu</div>
                    {navItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 group relative ${isActive
                                    ? 'bg-[var(--accent-blue-glow)] text-blue-400'
                                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <item.icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-blue-500' : 'group-hover:text-blue-400'}`} />
                                    <span className="font-medium">{item.name}</span>
                                    {isActive && (
                                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.5)] fade-in" />
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-[var(--border-color)]">
                    <div className="flex items-center p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                        <div className="w-10 h-10 rounded-full shrink-0 bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30">
                            {currentUser?.email?.[0].toUpperCase() || 'U'}
                        </div>
                        <div className="ml-3 overflow-hidden flex-1">
                            <div className="text-sm font-semibold text-[var(--text-primary)] truncate" title={currentUser?.email}>{currentUser?.email || 'Logged In'}</div>
                            <button onClick={handleLogout} className="text-xs text-red-500 hover:text-red-400 mt-0.5 font-medium flex items-center gap-1 transition-colors"><LogOut className="w-3 h-3" /> Sign Out</button>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Top Header */}
                <header className="h-20 flex items-center justify-between px-6 sm:px-12 lg:px-16 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/80 backdrop-blur-md z-10 shrink-0">
                    <div className="flex items-center flex-1 mr-4">
                        <button
                            onClick={() => setMobileMenuOpen(true)}
                            className="p-2 mr-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] md:hidden"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <form onSubmit={handleSearch} className="relative w-full max-w-md hidden sm:block">
                            <div className="absolute inset-y-0 left-0 w-16 flex items-center justify-center border-r border-[var(--border-color)] my-2">
                                <Search className="h-4 w-4 text-[var(--text-muted)]" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search ticker (e.g. AAPL, TSLA)..."
                                value={searchQuery}
                                style={{ marginLeft: 40 }}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="block w-full pl-20 pr-3 py-2 border border-[var(--border-color)] rounded-full leading-5 bg-[var(--bg-card)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all shadow-sm"
                            />
                        </form>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-3">
                        <button
                            onClick={toggleTheme}
                            className="p-2.5 rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-blue-400 transition-colors"
                            aria-label="Toggle theme"
                        >
                            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>
                        <button className="p-2.5 rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-blue-400 transition-colors relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[var(--bg-secondary)]"></span>
                        </button>
                        <div className="flex items-center ml-2 hidden sm:flex relative" ref={profileRef}>
                            <button
                                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                                className={`w-9 h-9 rounded-full border-2 transition-all p-0.5 relative overflow-hidden ${profileMenuOpen ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-[var(--border-color)] hover:border-blue-400'}`}
                                title={currentUser?.email}
                            >
                                <img src={`https://ui-avatars.com/api/?name=${currentUser?.email?.[0] || 'U'}&background=3b82f6&color=fff`} alt="User" className="w-full h-full rounded-full" />
                            </button>

                            {profileMenuOpen && (
                                <div className="absolute p-4 right-0 top-full mt-2 w-56 card py-2 z-50 animate-fade-in shadow-2xl border border-[var(--border-color)] glass">
                                    <div className="px-4 py-3 border-b border-[var(--border-color)] mb-1">
                                        <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1">Signed in as</p>
                                        <p className="text-sm font-semibold truncate text-[var(--text-primary)]" title={currentUser?.email}>
                                            {currentUser?.email}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setProfileMenuOpen(false);
                                            // Handle other profile actions if any
                                        }}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors text-left"
                                    >
                                        <User className="w-4 h-4" />
                                        Profile Settings
                                    </button>
                                    <button
                                        onClick={() => {
                                            setProfileMenuOpen(false);
                                            handleLogout();
                                        }}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 transition-colors text-left"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Search bar for mobile (shows only on very small screens) */}
                <div className="p-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] sm:hidden">
                    <form onSubmit={handleSearch} className="relative w-full">
                        <div className="absolute inset-y-0 left-0 w-16 flex items-center justify-center border-r border-[var(--border-color)] my-1">
                            <Search className="h-4 w-4 text-[var(--text-muted)]" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search ticker..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="block w-full pl-20 pr-3 py-2 border border-[var(--border-color)] rounded-lg leading-5 bg-[var(--bg-card)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-500 sm:text-sm"
                        />
                    </form>
                </div>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden pt-8 pb-20 md:pb-12 px-6 sm:px-12 lg:px-16 relative animate-fade-in">
                    {children}
                </main>
            </div>

            {/* Mobile Navigation Sidebar Overlay */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setMobileMenuOpen(false)}
                    />

                    {/* Sidebar */}
                    <div className="fixed inset-y-0 left-0 w-64 bg-[var(--bg-card)] border-r border-[var(--border-color)] shadow-2xl flex flex-col transform transition-transform animate-slide-in-right">
                        <div className="h-16 flex items-center justify-between px-6 border-b border-[var(--border-color)]">
                            <div className="flex items-center">
                                <Hexagon className="w-6 h-6 text-blue-500 mr-2" />
                                <span className="text-lg font-bold">StockIntel</span>
                            </div>
                            <button
                                onClick={() => setMobileMenuOpen(false)}
                                className="p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <nav className="flex-1 py-4 flex flex-col gap-1 px-3">
                            {navItems.map((item) => (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    className={({ isActive }) =>
                                        `flex items-center px-4 py-3 rounded-xl transition-colors ${isActive
                                            ? 'bg-[var(--accent-blue-glow)] text-blue-400 font-medium'
                                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'
                                        }`
                                    }
                                >
                                    <item.icon className="w-5 h-5 mr-3" />
                                    {item.name}
                                </NavLink>
                            ))}
                        </nav>
                    </div>
                </div>
            )}

            {/* Mobile Bottom Navigation (Alternative to sidebar for phones) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[var(--bg-secondary)] border-t border-[var(--border-color)] flex justify-around items-center h-16 pb-safe z-40 px-2 box-content">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex flex-col items-center justify-center w-16 h-full transition-colors ${isActive ? 'text-blue-500' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                            }`
                        }
                    >
                        <item.icon className={`w-6 h-6 mb-1 ${"" /* isActive is handled by parent class */}`} />
                        <span className="text-[10px] font-medium">{item.name}</span>
                    </NavLink>
                ))}
            </div>
        </div>
    );
}

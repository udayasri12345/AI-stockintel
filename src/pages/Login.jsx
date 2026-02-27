import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Zap, Target } from 'lucide-react';

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, signup } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || '/';

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setError('');
            setLoading(true);
            if (isLogin) {
                await login(email, password);
            } else {
                await signup(email, password);
            }
            navigate(from, { replace: true });
        } catch (err) {
            if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
                setError('Failed to sign in. Please verify your email and password.');
            } else if (err.code === 'auth/email-already-in-use') {
                setError('Account already exists. Please log in.');
            } else if (err.code === 'auth/weak-password') {
                setError('Password must be at least 6 characters.');
            } else {
                setError('Failed to authenticate. ' + err.message);
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg-main)] relative overflow-hidden">
            {/* Background decorations */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="w-full max-w-7xl grid grid-cols-1 md:grid-cols-2 gap-16 items-center z-10 p-6 md:p-12">
                {/* Left Side Branding */}
                <div className="hidden md:flex flex-col justify-center pr-16 animate-fade-in">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-blue-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 transform -rotate-6">
                            <span className="text-white font-black text-3xl font-mono tracking-tighter">SI</span>
                        </div>
                        <span className="text-5xl font-black tracking-tight">Stock<span className="text-blue-500">Intel</span></span>
                    </div>
                    <h1 className="text-6xl font-black mb-10 leading-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                        Institutional Grade AI for the Retail Investor.
                    </h1>
                    <p className="text-[var(--text-secondary)] text-xl mb-12 leading-relaxed max-w-xl">
                        Gain an edge with real-time Claude AI analysis, advanced sentiment tracking, and algorithmically generated discovery queues.
                    </p>

                    <div className="space-y-6">
                        <div className="flex items-center gap-4 text-[var(--text-primary)]">
                            <div className="p-3 rounded-xl bg-green-500/10 text-green-500"><Zap className="w-6 h-6" /></div>
                            <span className="font-semibold text-lg">Real-time Yahoo Finance Data Feeds</span>
                        </div>
                        <div className="flex items-center gap-4 text-[var(--text-primary)]">
                            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-500"><Target className="w-6 h-6" /></div>
                            <span className="font-semibold text-lg">Claude Engineered Market Recommendations</span>
                        </div>
                    </div>
                </div>

                {/* Right Side Form */}
                <div className="card p-10 sm:p-16 relative overflow-hidden border border-[var(--border-color)] shadow-2xl animate-slide-up">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-purple-600"></div>

                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold mb-2 tracking-tight">
                            {isLogin ? 'Welcome Back' : 'Create an Account'}
                        </h2>
                        <p className="text-[var(--text-muted)] text-sm">
                            {isLogin ? 'Enter your credentials to access your dashboard' : 'Join to start analyzing the markets with AI'}
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">Email Address</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 flex items-center">
                                    <div className="pl-4 pr-3 border-r border-[var(--border-color)] h-5 flex items-center">
                                        <Mail className="h-5 w-5 text-[var(--text-muted)]" />
                                    </div>
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    style={{ marginLeft: 25 }}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-16 pr-4 py-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder:text-gray-500"
                                    placeholder="investor@example.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 flex items-center">
                                    <div className="pl-4 pr-3 border-r border-[var(--border-color)] h-5 flex items-center">
                                        <Lock className="h-5 w-5 text-[var(--text-muted)]" />
                                    </div>
                                </div>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    style={{ marginLeft: 25 }}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-16 pr-4 py-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder:text-gray-500"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full btn-primary py-3.5 flex justify-center items-center mt-4 disabled:opacity-50 disabled:cursor-not-allowed group text-base shadow-lg shadow-blue-500/20"
                        >
                            {loading ? (
                                <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                            ) : (
                                <>
                                    {isLogin ? 'Access Dashboard' : 'Create Account'}
                                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center border-t border-[var(--border-color)] pt-6">
                        <p className="text-sm text-[var(--text-muted)]">
                            {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
                            <button
                                onClick={() => {
                                    setIsLogin(!isLogin);
                                    setError('');
                                }}
                                className="font-bold text-blue-500 hover:text-blue-400 hover:underline transition-colors"
                            >
                                {isLogin ? 'Sign Up' : 'Log In'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

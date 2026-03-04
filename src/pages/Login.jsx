import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Lock, AlertCircle, Layout } from 'lucide-react';

const Login = () => {
    const [loginId, setLoginId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!loginId.trim() || !password.trim()) {
            setError('Please enter both ID and Password');
            return;
        }

        const result = await login(loginId, password);

        if (result.success) {
            const role = result.user.role;
            if (role === 'student') navigate('/student-dashboard');
            else if (role === 'staff') navigate('/staff-dashboard');
            else if (role === 'admin') navigate('/admin-dashboard');
        } else {
            setError(result.error);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyItems: 'center', background: 'var(--bg-main)' }}>

            <div style={{ width: '100%', maxWidth: '420px', margin: '0 auto', padding: '2rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', fontWeight: 700, fontSize: '1.5rem', color: 'var(--text-main)', marginBottom: '1.5rem' }}>
                        <div style={{ background: 'var(--primary)', color: 'white', padding: '8px', borderRadius: '10px', display: 'flex' }}>
                            <Layout size={24} />
                        </div>
                        <span>Project<span style={{ color: 'var(--primary)' }}>Tracker</span></span>
                    </div>

                    <h2 style={{ fontSize: '1.5rem', color: 'var(--text-main)' }}>Welcome back</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.5rem' }}>Enter your credentials to access your account</p>
                </div>

                <div className="saas-card animate-fade-in" style={{ padding: '2.5rem 2rem' }}>
                    {error && (
                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <AlertCircle size={16} /> {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)', fontSize: '0.9rem', fontWeight: 500 }}>Email Address</label>
                            <input
                                type="text"
                                value={loginId}
                                onChange={(e) => setLoginId(e.target.value)}
                                placeholder="name@college.edu"
                                className="saas-input"
                            />
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <label style={{ color: 'var(--text-main)', fontSize: '0.9rem', fontWeight: 500 }}>Password</label>
                                <a href="#" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 500 }}>Forgot password?</a>
                            </div>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="saas-input"
                            />
                        </div>

                        <button type="submit" className="btn-primary" style={{ padding: '0.875rem', marginTop: '0.5rem', fontSize: '1rem', width: '100%' }}>
                            Sign In
                        </button>
                    </form>
                </div>

                <div style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Protected by Role-Based Access Control
                </div>
            </div>
        </div>
    );
};

export default Login;

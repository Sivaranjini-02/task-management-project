import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AuthPortal() {
    const [mode, setMode] = useState('login'); 
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isAdmin, setIsAdmin] = useState(false);
    const navigate = useNavigate();

   const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        if (mode === 'register') {
            // 🟢 Change this back to 5000
            await axios.post('http://127.0.0.1:5000/api/auth/register', { email, password, isAdmin });
            alert("Account created successfully! Please Log In.");
            setMode('login');
        } else if (mode === 'login') {
            // 🟢 Change this back to 5000
            const res = await axios.post('http://127.0.0.1:5000/api/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('email', res.data.email);
            localStorage.setItem('role', res.data.role);
            navigate('/dashboard');
        } else if (mode === 'forgot') {
            // 🟢 Change this back to 5000
            await axios.post('http://127.0.0.1:5000/api/auth/forgot-password', { email, newPassword });
            alert("Password update complete!");
            setMode('login');
        }
    } catch (err) {
        alert(err.response?.data?.error || "Error executing verification route.");
    }
};

    return (
        <div className="auth-wrapper">
            <div className="auth-container">
                <h2 style={{ textAlign: 'center' }}>Portal Identity Entrance</h2>
                
                <div className="tab-header">
                    <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
                    <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <label>Account Email ID:</label>
                    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@domain.com" />

                    <label>{mode === 'forgot' ? 'Write New Target Password:' : 'Password Matrix:'}</label>
                    <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />

                    {mode === 'register' && (
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '15px' }}>
                            <input type="checkbox" id="admin" checked={isAdmin} onChange={e => setIsAdmin(e.target.checked)} />
                            <label htmlFor="admin">Request Admin Profile Privileges</label>
                        </div>
                    )}

                    <button type="submit" className="action-btn">
                        {mode === 'login' && 'Login'}
                        {mode === 'register' && 'Register Account'}
                        {mode === 'forgot' && 'Reset My Password'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '14px' }}>
                    {mode !== 'forgot' ? (
                        <span style={{ color: '#2563eb', cursor: 'pointer' }} onClick={() => setMode('forgot')}>🔑 Forgot Password Security Link?</span>
                    ) : (
                        <span style={{ color: '#2563eb', cursor: 'pointer' }} onClick={() => setMode('login')}>Return to Login Panel</span>
                    )}
                </p>
            </div>
        </div>
    );
}
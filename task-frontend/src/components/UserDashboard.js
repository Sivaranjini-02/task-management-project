import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';

export default function UserDashboard() {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [currentTab, setCurrentTab] = useState('tasks'); 
    const navigate = useNavigate();

    const email = localStorage.getItem('email');
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('token');
    
    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

    const loadTasks = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:5000/api/tasks', authHeaders);
            setTasks(res.data);
        } catch (err) { navigate('/auth'); }
    };

    useEffect(() => {
        if (!token) { navigate('/auth'); return; }
        loadTasks();

        const socket = io('http://127.0.0.1:5000');
        socket.on('taskChange', loadTasks); 

        return () => socket.disconnect();
    }, [token]);

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        try {
            await axios.post('http://127.0.0.1:5000/api/tasks', { title }, authHeaders);
            setTitle('');
        } catch (err) { alert("Error generating task item row."); }
    };

    const handleToggle = async (id) => {
        try { 
            await axios.put(`http://127.0.0.1:5000/api/tasks/${id}`, {}, authHeaders); 
        } catch (err) { alert(err.message); }
    };

    const handleDelete = async (id) => {
        try { 
            await axios.delete(`http://127.0.0.1:5000/api/tasks/${id}`, authHeaders); 
        } catch (err) { alert(err.message); }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/auth');
    };

    // 📊 NEW: Dynamic Metrics Engine Calculations
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;

    return (
        <div className="dashboard-layout">
            {/* Primary Main Content Canvas Area */}
            <main className="main-content">
                {currentTab === 'home' ? (
                    <div>
                        <h1>Dashboard Summary Landing Hub</h1>
                        <p>Welcome back to your workspace module engine. Track your operations metrics dynamically here.</p>
                        
                        {/* Landing Hub Metrics Showcase */}
                        <div className="metrics-grid" style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
                            <div className="metric-card" style={{ background: '#1e293b', padding: '20px', borderRadius: '8px', flex: 1, borderLeft: '4px solid #3b82f6' }}>
                                <span style={{ color: '#94a3b8', fontSize: '14px' }}>System Total Volume</span>
                                <h2 style={{ fontSize: '32px', marginTop: '5px' }}>{totalTasks} Items</h2>
                            </div>
                            <div className="metric-card" style={{ background: '#1e293b', padding: '20px', borderRadius: '8px', flex: 1, borderLeft: '4px solid #10b981' }}>
                                <span style={{ color: '#94a3b8', fontSize: '14px' }}>Completed Pipelines</span>
                                <h2 style={{ fontSize: '32px', marginTop: '5px' }}>{completedTasks} Fixed</h2>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div>
                        <h1>Action Pipelines Panel</h1>
                        <p>Manage and dispatch technical task parameters dynamically over Port 5000.</p>
                        
                        {/* ⚡ NEW: Live Status Analytics Row */}
                        <div className="status-bar" style={{ display: 'flex', gap: '15px', marginBottom: '25px' }}>
                            <div style={{ background: '#1e293b', padding: '10px 20px', borderRadius: '6px', border: '1px solid #334155', fontSize: '13px' }}>
                                📁 Total Logged: <strong style={{ color: '#3b82f6' }}>{totalTasks}</strong>
                            </div>
                            <div style={{ background: '#1e293b', padding: '10px 20px', borderRadius: '6px', border: '1px solid #334155', fontSize: '13px' }}>
                                ⏳ Pending Execution: <strong style={{ color: '#f59e0b' }}>{pendingTasks}</strong>
                            </div>
                            <div style={{ background: '#1e293b', padding: '10px 20px', borderRadius: '6px', border: '1px solid #334155', fontSize: '13px' }}>
                                ✅ Success Output: <strong style={{ color: '#10b981' }}>{completedTasks}</strong>
                            </div>
                        </div>

                        {/* Interactive Parameters Entry Form */}
                        <form onSubmit={handleCreate} className="task-form">
                            <input type="text" placeholder="Write parameters for new task..." required value={title} onChange={e => setTitle(e.target.value)} />
                            <button type="submit" className="action-btn" style={{ width: '130px', textAlign: 'center' }}>Save Task</button>
                        </form>

                        {/* Task Cards Container Stream */}
                        <div className="task-list">
                            {tasks.map(t => (
                                <div key={t.id} className="task-item" style={{ borderLeft: t.completed ? '5px solid #10b981' : '5px solid #ef4444' }}>
                                    <div className="task-meta">
                                        <input type="checkbox" checked={t.completed} onChange={() => handleToggle(t.id)} />
                                        <span className="task-text" style={{ textDecoration: t.completed ? 'line-through' : 'none', color: t.completed ? '#64748b' : '#fff' }}>
                                            {t.title}
                                        </span>
                                        {role === 'Admin' && <small style={{ color: '#64748b', marginLeft: '10px' }}>(Created by: {t.email})</small>}
                                    </div>
                                    <button onClick={() => handleDelete(t.id)} className="delete-btn">Delete</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>

            {/* Right Anchored Navigation Command Menu Component Panel */}
            <aside className="sidebar-right">
                <div className="identity-card">
                    <span style={{ color: '#94a3b8', fontSize: '13px' }}>Identity Context:</span>
                    <p>{email}</p>
                    <span className={`role-badge ${role === 'Admin' ? 'admin' : ''}`}>{role} Profile</span>
                </div>
                
                <button className={`action-btn ${currentTab === 'home' ? 'active' : ''}`} onClick={() => setCurrentTab('home')}>📊 Dashboard Home</button>
                <button className={`action-btn ${currentTab === 'tasks' ? 'active' : ''}`} onClick={() => setCurrentTab('tasks')}>📋 Active Tasks Feed</button>
                <button className="action-btn logout" onClick={handleLogout}>🚪 Logout Session</button>
            </aside>
        </div>
    );
}
import React, { useState, useEffect } from 'react';
import { ProjectService } from '../services/storage';
import { Users, BarChart2, Trash2, Plus, Briefcase, Activity, Clock, CheckCircle, XCircle, LayoutDashboard } from 'lucide-react';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('stats'); // stats, users, projects
    const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, rejected: 0 });
    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);

    const [newUser, setNewUser] = useState({ name: '', email: '', role: 'student', password: '' });

    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        setStats(await ProjectService.getStats());
        setUsers(await ProjectService.getAllUsers());
        setProjects(await ProjectService.getAllProposals());
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        if (!newUser.name || !newUser.email || !newUser.password) {
            alert("All fields including password are required.");
            return;
        }

        const result = await ProjectService.addUser(newUser);
        if (result.success) {
            setNewUser({ name: '', email: '', role: 'student', password: '' });
            loadData();
            alert('User created successfully');
        } else {
            alert('Error: ' + result.error);
        }
    };

    const handleDeleteUser = async (id) => {
        if (window.confirm('Are you sure you want to PERMANENTLY delete this user? This cannot be undone.')) {
            const user = users.find(u => u.id === id);
            if (user.role === 'admin') {
                alert("Cannot delete admin.");
                return;
            }

            const result = await ProjectService.deleteUser(id);
            if (result.success) {
                loadData();
            } else {
                alert("Failed to delete: " + result.error);
            }
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            'TITLE_PENDING': { color: 'var(--warning)', bg: '#FEF3C7', label: 'IN REVIEW' },
            'RESUBMITTED': { color: 'var(--warning)', bg: '#FEF3C7', label: 'IN REVIEW' },
            'CHANGES_REQUESTED': { color: 'var(--danger)', bg: '#FEE2E2', label: 'ATTENTION' },
            'TITLE_REJECTED': { color: 'var(--danger)', bg: '#FEE2E2', label: 'REJECTED' },
            'TITLE_APPROVED': { color: 'var(--primary)', bg: '#EFF6FF', label: 'IN PROGRESS' },
            'PROJECT_SUBMITTED': { color: '#8B5CF6', bg: '#F3E8FF', label: 'FINAL REVIEW' },
            'DOCUMENTS_VERIFIED': { color: 'var(--success)', bg: '#DCFCE7', label: 'VERIFIED' },
            'PROJECT_COMPLETED': { color: 'var(--success-deep)', bg: '#DCFCE7', label: 'DONE' },
        };
        const conf = config[status] || { color: 'var(--text-muted)', bg: '#F1F5F9', label: 'UNKNOWN' };

        return (
            <span style={{
                fontSize: '0.7rem', fontWeight: 600, padding: '0.25rem 0.6rem', borderRadius: '12px',
                background: conf.bg, color: conf.color, letterSpacing: '0.05em'
            }}>
                {conf.label}
            </span>
        );
    };

    const StatCard = ({ title, value, icon, color, bg }) => (
        <div className="saas-card animate-fade-in hover-scale" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--border-color)' }}>
            <div style={{ padding: '1rem', borderRadius: 'var(--radius-full)', background: bg, color: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {icon}
            </div>
            <div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>{title}</div>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.2 }}>{value}</div>
            </div>
        </div>
    );

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem 4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.75rem' }}><LayoutDashboard size={24} color="var(--primary)" /> Admin Console</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.5rem' }}>Manage users, view system statistics, and oversee all projects.</p>
                </div>

                <div style={{ display: 'flex', background: '#F1F5F9', borderRadius: 'var(--radius-md)', padding: '0.35rem', border: '1px solid var(--border-color)' }}>
                    <button
                        onClick={() => setActiveTab('stats')}
                        style={{ padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', background: activeTab === 'stats' ? 'white' : 'transparent', color: activeTab === 'stats' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: activeTab === 'stats' ? 600 : 500, border: 'none', boxShadow: activeTab === 'stats' ? 'var(--shadow-sm)' : 'none', cursor: 'pointer', transition: 'var(--transition)', display: 'flex', alignItems: 'center' }}
                    ><BarChart2 size={18} style={{ marginRight: '0.5rem' }} /> Overview</button>
                    <button
                        onClick={() => setActiveTab('users')}
                        style={{ padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', background: activeTab === 'users' ? 'white' : 'transparent', color: activeTab === 'users' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: activeTab === 'users' ? 600 : 500, border: 'none', boxShadow: activeTab === 'users' ? 'var(--shadow-sm)' : 'none', cursor: 'pointer', transition: 'var(--transition)', display: 'flex', alignItems: 'center' }}
                    ><Users size={18} style={{ marginRight: '0.5rem' }} /> Users</button>
                    <button
                        onClick={() => setActiveTab('projects')}
                        style={{ padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', background: activeTab === 'projects' ? 'white' : 'transparent', color: activeTab === 'projects' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: activeTab === 'projects' ? 600 : 500, border: 'none', boxShadow: activeTab === 'projects' ? 'var(--shadow-sm)' : 'none', cursor: 'pointer', transition: 'var(--transition)', display: 'flex', alignItems: 'center' }}
                    ><Briefcase size={18} style={{ marginRight: '0.5rem' }} /> Projects</button>
                </div>
            </div>

            {activeTab === 'stats' && (
                <div className="animate-fade-in">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                        <StatCard title="Total Projects" value={stats.total} icon={<Activity size={24} />} color="#8B5CF6" bg="#F3E8FF" />
                        <StatCard title="Active / In Progress" value={stats.pending} icon={<Clock size={24} />} color="var(--warning)" bg="#FEF3C7" />
                        <StatCard title="Completed" value={stats.completed} icon={<CheckCircle size={24} />} color="var(--success-deep)" bg="#DCFCE7" />
                        <StatCard title="Rejected" value={stats.rejected} icon={<XCircle size={24} />} color="var(--danger)" bg="#FEE2E2" />
                    </div>

                    <div className="saas-card" style={{ padding: '2.5rem', textAlign: 'center', background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#DCFCE7', color: 'var(--success-deep)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-full)', fontWeight: 500, fontSize: '0.9rem', marginBottom: '1rem' }}>
                            <div style={{ width: '8px', height: '8px', background: 'var(--success-deep)', borderRadius: '50%', animation: 'pulse 2s infinite' }}></div>
                            System Operational
                        </div>
                        <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>Database Sync Normal</h3>
                        <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto' }}>All services are running smoothly. Project data and user authentication endpoints are responding optimally.</p>
                    </div>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                    {/* Create User Form */}
                    <div className="saas-card" style={{ padding: '1.5rem', height: 'fit-content' }}>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', color: 'var(--text-main)' }}><Plus size={18} /> Add New User</h3>
                        <form onSubmit={handleCreateUser}>
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <input className="form-input" value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })} required placeholder="e.g. Jane Doe" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email (Login ID)</label>
                                <input className="form-input" type="text" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} required placeholder="unique_id@university.edu" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input className="form-input" type="password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} required placeholder="Temporary password" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Role</label>
                                <select className="form-input" value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                                    <option value="student">Student</option>
                                    <option value="staff">Staff Guide</option>
                                    <option value="admin">Administrator</option>
                                </select>
                            </div>
                            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>Create User</button>
                        </form>
                    </div>

                    {/* User List */}
                    <div className="saas-card" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>System Users <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 400, marginLeft: '0.5rem' }}>({users.length})</span></h3>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {users.map(u => (
                                <div key={u.id} className="hover-scale" style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFC', border: '1px solid var(--border-color)', transition: 'var(--transition)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: u.role === 'admin' ? '#F3E8FF' : u.role === 'staff' ? '#EFF6FF' : '#F1F5F9', color: u.role === 'admin' ? '#8B5CF6' : u.role === 'staff' ? 'var(--primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
                                            {u.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{u.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                                                {u.email} <span style={{ margin: '0 0.5rem', color: 'var(--border-color)' }}>|</span>
                                                <span style={{ textTransform: 'capitalize', color: u.role === 'admin' ? '#8B5CF6' : u.role === 'staff' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: 500 }}>{u.role}</span>
                                            </div>
                                        </div>
                                    </div>
                                    {u.role !== 'admin' && (
                                        <button onClick={() => handleDeleteUser(u.id)} style={{ padding: '0.5rem', background: '#FEE2E2', color: 'var(--danger)', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'var(--transition)' }} title="Delete User">
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'projects' && (
                <div className="animate-fade-in saas-card" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>All Projects <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 400, marginLeft: '0.5rem' }}>({projects.length})</span></h3>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {projects.map(p => (
                            <div key={p.id} className="hover-scale" style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFC', border: '1px solid var(--border-color)', transition: 'var(--transition)' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
                                        <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', background: '#E2E8F0', padding: '2px 6px', borderRadius: '4px', letterSpacing: '0.05em' }}>{p.ticketId}</span>
                                        <span style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '1rem' }}>{p.title}</span>
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{p.studentName}</span>
                                        <span style={{ color: 'var(--border-color)' }}>•</span>
                                        <span>{p.domain}</span>
                                        {p.guideName && (
                                            <>
                                                <span style={{ color: 'var(--border-color)' }}>•</span>
                                                <span>Guide: {p.guideName}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    {getStatusBadge(p.status)}
                                </div>
                            </div>
                        ))}
                        {projects.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', background: '#F8FAFC', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border-color)' }}>
                                <Briefcase size={32} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                                <p>No projects found in the system yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;

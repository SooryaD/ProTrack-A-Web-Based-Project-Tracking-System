import React, { useState, useEffect } from 'react';
import { ProjectService } from '../services/storage';
import { useAuth } from '../context/AuthContext';
import { Check, X, Clock, FileText, User, MessageSquare, AlertTriangle, Send, MoreHorizontal, LayoutDashboard } from 'lucide-react';

const StaffDashboard = () => {
    const { user } = useAuth();
    const [proposals, setProposals] = useState([]);
    const [comment, setComment] = useState({});

    useEffect(() => {
        if (user) {
            loadProposals();
            const interval = setInterval(loadProposals, 3000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const loadProposals = async () => {
        const allProposals = await ProjectService.getAllProposals();
        const myProposals = allProposals.filter(p => p.guideId === user.id);
        setProposals(myProposals);
    };

    const handleAction = async (id, status) => {
        if ((status === 'CHANGES_REQUESTED' || status === 'TITLE_REJECTED') && !comment[id]) {
            alert('Please provide a comment/reason when requesting changes or rejecting.');
            return;
        }

        const response = await ProjectService.updateStatus(id, status, comment[id], user.name, user.role, user.id);

        if (response.success) {
            setComment(prev => ({ ...prev, [id]: '' }));
            loadProposals();
        } else {
            alert('Action Failed: ' + response.error);
        }
    };

    const columns = [
        {
            id: 'review',
            title: 'TITLE REVIEW',
            color: 'var(--warning)',
            bg: '#FEF3C7',
            filter: (p) => ['TITLE_PENDING', 'RESUBMITTED'].includes(p.status)
        },
        {
            id: 'progress',
            title: 'IN PROGRESS',
            color: 'var(--primary)',
            bg: '#EFF6FF',
            filter: (p) => ['TITLE_APPROVED', 'CHANGES_REQUESTED'].includes(p.status)
        },
        {
            id: 'final_review',
            title: 'FINAL REVIEW',
            color: '#8B5CF6',
            bg: '#F3E8FF',
            filter: (p) => ['PROJECT_SUBMITTED', 'DOCUMENTS_VERIFIED'].includes(p.status)
        },
        {
            id: 'done',
            title: 'DONE',
            color: 'var(--success-deep)',
            bg: '#DCFCE7',
            filter: (p) => ['PROJECT_COMPLETED', 'TITLE_REJECTED'].includes(p.status)
        }
    ];

    const getStatusMeta = (status) => {
        const meta = {
            'TITLE_PENDING': { label: 'Pending Review', color: 'var(--warning)' },
            'RESUBMITTED': { label: 'Resubmitted', color: 'var(--warning)' },
            'CHANGES_REQUESTED': { label: 'Changes Requested', color: 'var(--danger)' },
            'TITLE_REJECTED': { label: 'Rejected', color: 'var(--danger)' },
            'TITLE_APPROVED': { label: 'Approved', color: 'var(--success)' },
            'PROJECT_SUBMITTED': { label: 'Files Submitted', color: 'var(--primary)' },
            'DOCUMENTS_VERIFIED': { label: 'Verified', color: 'var(--success)' },
            'PROJECT_COMPLETED': { label: 'Completed', color: 'var(--success-deep)' },
        };
        return meta[status] || { label: 'Unknown', color: 'var(--text-muted)' };
    };

    return (
        <div style={{ height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.75rem' }}><LayoutDashboard size={24} color="var(--primary)" /> Staff Kanban Board</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.5rem' }}>Review and manage student project statuses.</p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', flex: 1, overflowX: 'auto', paddingBottom: '1rem' }}>
                {columns.map(col => {
                    const columnProposals = proposals.filter(col.filter);
                    return (
                        <div key={col.id} style={{ flex: '1', minWidth: '320px', background: '#F8FAFC', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <div style={{ padding: '1.25rem', borderBottom: '3px solid', borderColor: col.color, background: 'white' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h3 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{col.title}</h3>
                                    <div style={{ background: col.bg, color: col.color, fontWeight: 700, fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px' }}>{columnProposals.length}</div>
                                </div>
                            </div>

                            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem' }}>
                                {columnProposals.map(p => (
                                    <div key={p.id} className="saas-card animate-fade-in hover-scale" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', background: '#F1F5F9', padding: '2px 6px', borderRadius: '4px', letterSpacing: '0.05em' }}>{p.ticketId}</span>
                                            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: getStatusMeta(p.status).color }}>{getStatusMeta(p.status).label}</span>
                                        </div>

                                        <div style={{ fontWeight: 600, fontSize: '1rem', lineHeight: 1.3, color: 'var(--text-main)' }}>{p.title}</div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                                            <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 600 }}>{p.studentName.charAt(0)}</div>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>{p.studentName}</span>
                                        </div>

                                        {/* File Links for Review */}
                                        {(['PROJECT_SUBMITTED', 'DOCUMENTS_VERIFIED', 'PROJECT_COMPLETED'].includes(p.status) && p.repository) && (
                                            <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                                                {p.repository.code && (
                                                    <a href={`http://localhost:5000/${p.repository.code}`} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary)', fontWeight: 500, textDecoration: 'none', padding: '0.25rem 0.5rem', background: '#EFF6FF', borderRadius: 'var(--radius-sm)' }}>
                                                        <FileText size={14} /> Code
                                                    </a>
                                                )}
                                                {p.repository.report && (
                                                    <a href={`http://localhost:5000/${p.repository.report}`} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary)', fontWeight: 500, textDecoration: 'none', padding: '0.25rem 0.5rem', background: '#EFF6FF', borderRadius: 'var(--radius-sm)' }}>
                                                        <FileText size={14} /> Report
                                                    </a>
                                                )}
                                            </div>
                                        )}

                                        {/* Actions Area */}
                                        {col.id !== 'done' && (
                                            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                                                {col.id !== 'progress' ? (
                                                    <>
                                                        <textarea
                                                            placeholder="Add reason/comment (required for Rejection/Changes)"
                                                            value={comment[p.id] || ''}
                                                            onChange={(e) => setComment({ ...comment, [p.id]: e.target.value })}
                                                            style={{ width: '100%', background: '#F8FAFC', border: '1px solid var(--border-color)', color: 'var(--text-main)', fontSize: '0.8rem', padding: '0.6rem', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem', resize: 'none', outline: 'none' }}
                                                            rows={2}
                                                        />
                                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                            {['TITLE_PENDING', 'RESUBMITTED'].includes(p.status) && (
                                                                <>
                                                                    <button onClick={() => handleAction(p.id, 'TITLE_APPROVED')} style={{ flex: 1, background: '#DCFCE7', color: 'var(--success-deep)', border: '1px solid #BBF7D0', padding: '0.4rem', fontSize: '0.75rem', fontWeight: 600, borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'var(--transition)' }}>Approve</button>
                                                                    <button onClick={() => handleAction(p.id, 'CHANGES_REQUESTED')} style={{ flex: 1, background: '#FEE2E2', color: 'var(--danger)', border: '1px solid #FECACA', padding: '0.4rem', fontSize: '0.75rem', fontWeight: 600, borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'var(--transition)' }}>Changes</button>
                                                                </>
                                                            )}
                                                            {p.status === 'PROJECT_SUBMITTED' && (
                                                                <>
                                                                    <button onClick={() => handleAction(p.id, 'DOCUMENTS_VERIFIED')} style={{ flex: 1, background: '#DCFCE7', color: 'var(--success-deep)', border: '1px solid #BBF7D0', padding: '0.4rem', fontSize: '0.75rem', fontWeight: 600, borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'var(--transition)' }}>Verify Docs</button>
                                                                    <button onClick={() => handleAction(p.id, 'CHANGES_REQUESTED')} style={{ flex: 1, background: '#FEE2E2', color: 'var(--danger)', border: '1px solid #FECACA', padding: '0.4rem', fontSize: '0.75rem', fontWeight: 600, borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'var(--transition)' }}>Changes</button>
                                                                </>
                                                            )}
                                                            {p.status === 'DOCUMENTS_VERIFIED' && (
                                                                <>
                                                                    <button onClick={() => handleAction(p.id, 'PROJECT_COMPLETED')} style={{ flex: 1, background: '#DCFCE7', color: 'var(--success-deep)', border: '1px solid #BBF7D0', padding: '0.4rem', fontSize: '0.75rem', fontWeight: 600, borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'var(--transition)' }}>Mark Done</button>
                                                                    <button onClick={() => handleAction(p.id, 'CHANGES_REQUESTED')} style={{ flex: 1, background: '#FEE2E2', color: 'var(--danger)', border: '1px solid #FECACA', padding: '0.4rem', fontSize: '0.75rem', fontWeight: 600, borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'var(--transition)' }}>Changes</button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', background: '#F8FAFC', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px dashed var(--border-color)' }}>
                                                        <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} /> Awaiting student files
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {columnProposals.length === 0 && (
                                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', padding: '2rem 1rem' }}>No projects</div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

export default StaffDashboard;

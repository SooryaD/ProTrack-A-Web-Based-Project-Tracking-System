import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ProjectService } from '../services/storage';
import { FileText, Send, CheckCircle, Code, AlertCircle, Briefcase, Plus, ArrowLeft } from 'lucide-react';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [proposals, setProposals] = useState([]);
    const [guides, setGuides] = useState([]);
    const [view, setView] = useState('list');
    const [selectedProject, setSelectedProject] = useState(null);
    const fileInputRef = React.useRef(null);
    const [uploadType, setUploadType] = useState(null);
    const [formData, setFormData] = useState({
        title: '', domain: '', techStack: '', abstract: '', guideId: '', guideName: ''
    });
    const [activeTab, setActiveTab] = useState('details');

    useEffect(() => {
        if (user) {
            loadProposals();
            loadGuides();
        }
    }, [user, view]);

    const loadProposals = async () => {
        const data = await ProjectService.getStudentProposals(user.id);
        setProposals(data);
        if (selectedProject) {
            const fresh = data.find(p => p.id === selectedProject.id);
            if (fresh) setSelectedProject(fresh);
        }
    };

    const loadGuides = async () => {
        const staffList = await ProjectService.getStaffUsers();
        setGuides(staffList);
    };

    const handleCreateClick = () => {
        const activeProject = proposals.find(p => p.status !== 'TITLE_REJECTED');
        if (activeProject) {
            alert("You already have an active project.");
            return;
        }
        setFormData({ title: '', domain: '', techStack: '', abstract: '', guideId: '', guideName: '' });
        setSelectedProject(null);
        setView('create');
    };

    const handleViewProject = (project) => {
        setSelectedProject(project);
        setFormData({ title: project.title, domain: project.domain, techStack: project.techStack, abstract: project.abstract, guideId: project.guideId || '', guideName: project.guideName || '' });
        setView('details');
        setActiveTab('details');
    };

    const handleChange = (e) => {
        if (e.target.name === 'guideId') {
            const selectedGuide = guides.find(g => g.id === e.target.value);
            setFormData({ ...formData, guideId: e.target.value, guideName: selectedGuide ? selectedGuide.name : '' });
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedProject && !formData.guideId) {
            alert('Please select a project guide.');
            return;
        }
        const payload = selectedProject ? { ...formData, id: selectedProject.id } : formData;
        const response = await ProjectService.submitProposal(user.id, user.name, payload);
        if (response.success) {
            alert(selectedProject ? 'Project updated!' : 'Project Created!');
            loadProposals();
            if (!selectedProject) setView('list');
            else setSelectedProject(response.data);
        } else {
            alert('Error: ' + response.error);
        }
    };

    const handleFileUpload = (type) => {
        setUploadType(type);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
            fileInputRef.current.click();
        }
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file || !selectedProject) return;
        if (uploadType === 'code' && !file.name.endsWith('.zip')) return alert('Upload a .zip file.');
        if (uploadType === 'report' && !file.name.endsWith('.pdf')) return alert('Upload a .pdf file.');

        const response = await ProjectService.uploadFile(selectedProject.id, uploadType, file);
        if (response.success) {
            alert('File uploaded successfully!');
            setSelectedProject(response.data);
            setProposals(prev => prev.map(p => p.id === response.data.id ? response.data : p));
        } else alert('Upload Failed: ' + response.error);
    };

    const handleSubmitForReview = async () => {
        if (!window.confirm('Submit project? Files will be locked.')) return;
        const response = await ProjectService.updateStatus(selectedProject.id, 'PROJECT_SUBMITTED', 'Project submitted for final review.', user.name, user.role, user.id);
        if (response.success) {
            alert('Submitted successfully!');
            setSelectedProject(response.data);
            setProposals(prev => prev.map(p => p.id === response.data.id ? response.data : p));
        } else alert('Submission Failed: ' + response.error);
    };

    const getStatusMeta = (status) => {
        const meta = {
            'TITLE_PENDING': { label: 'Pending', color: '#3B82F6', bg: '#EFF6FF', step: 1 },
            'RESUBMITTED': { label: 'Pending', color: '#3B82F6', bg: '#EFF6FF', step: 1 },
            'CHANGES_REQUESTED': { label: 'Changes Requested', color: '#F59E0B', bg: '#FEF3C7', step: 1 },
            'TITLE_REJECTED': { label: 'Rejected', color: '#EF4444', bg: '#FEE2E2', step: 0 },
            'TITLE_APPROVED': { label: 'Approved', color: '#22C55E', bg: '#DCFCE7', step: 2 },
            'PROJECT_SUBMITTED': { label: 'Final Review', color: '#3B82F6', bg: '#EFF6FF', step: 3 },
            'DOCUMENTS_VERIFIED': { label: 'Verified', color: '#22C55E', bg: '#DCFCE7', step: 3 },
            'PROJECT_COMPLETED': { label: 'Completed', color: '#16A34A', bg: '#DCFCE7', step: 4 },
        };
        return meta[status] || { label: 'Draft', color: '#64748B', bg: '#F1F5F9', step: 0 };
    };

    const StatusBadge = ({ status }) => {
        const meta = getStatusMeta(status);
        return (
            <span style={{ padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, color: meta.color, background: meta.bg, border: `1px solid ${meta.color}30` }}>
                {meta.label}
            </span>
        );
    };

    const WorkflowBar = () => {
        const currentStep = getStatusMeta(selectedProject.status).step;
        const steps = ['Draft', 'In Review', 'In Progress', 'Final Review', 'Done'];

        return (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '12px', left: 0, right: 0, height: '4px', background: 'var(--border-color)', zIndex: 0, borderRadius: '2px' }}></div>
                {steps.map((label, idx) => {
                    const stepNum = idx;
                    const isCompleted = stepNum <= currentStep;
                    const isCurrent = stepNum === currentStep;
                    return (
                        <div key={label} style={{ zIndex: 1, textAlign: 'center', background: 'var(--bg-main)', padding: '0 10px', minWidth: '80px' }}>
                            <div style={{
                                width: '24px', height: '24px', borderRadius: '50%',
                                background: isCompleted ? (isCurrent ? 'var(--primary)' : 'var(--success)') : 'var(--border-color)',
                                border: `2px solid ${isCurrent ? '#fff' : 'var(--border-color)'}`, margin: '0 auto 8px',
                                boxShadow: isCurrent ? '0 0 0 2px var(--primary)' : 'none'
                            }}></div>
                            <span style={{ fontSize: '0.7rem', color: isCompleted ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: isCurrent ? 700 : 500, textTransform: 'uppercase' }}>{label}</span>
                        </div>
                    )
                })}
            </div>
        )
    };


    if (view === 'list') {
        const hasActiveProject = proposals.some(p => p.status !== 'TITLE_REJECTED');
        return (
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div>
                        <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>My Projects</h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Manage your academic projects and track submission status.</p>
                    </div>
                    {!hasActiveProject && (
                        <button onClick={handleCreateClick} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.25rem' }}>
                            <Plus size={18} /> New Project
                        </button>
                    )}
                </div>

                {proposals.length === 0 ? (
                    <div className="saas-card" style={{ textAlign: 'center', padding: '4rem 2rem', background: 'transparent', borderStyle: 'dashed' }}>
                        <div style={{ width: '48px', height: '48px', background: '#F1F5F9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                            <Briefcase size={24} color="var(--text-muted)" />
                        </div>
                        <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>No Projects Yet</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Create a project to start the approval workflow.</p>
                        <button onClick={handleCreateClick} style={{ color: 'var(--primary)', background: 'none', fontWeight: 600 }}>Create your first project</button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                        {proposals.map(p => (
                            <div key={p.id} onClick={() => handleViewProject(p)} className="saas-card animate-fade-in hover-scale" style={{ padding: '1.5rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', background: '#F1F5F9', padding: '2px 8px', borderRadius: '4px' }}>{p.ticketId}</span>
                                    <StatusBadge status={p.status} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', lineHeight: 1.3 }}>{p.title}</h3>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.abstract}</p>
                                </div>
                                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    <span>{p.domain}</span>
                                    <span>{new Date(p.updatedAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    if (view === 'create') {
        return (
            <div style={{ maxWidth: '700px', margin: '0 auto' }}>
                <button onClick={() => setView('list')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', color: 'var(--text-muted)', marginBottom: '1.5rem', fontWeight: 500 }}>
                    <ArrowLeft size={16} /> Back to Projects
                </button>
                <div className="saas-card animate-fade-in" style={{ padding: '2.5rem' }}>
                    <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Project Proposal</h2>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {guides.length === 0 && (
                            <div style={{ padding: '1rem', background: '#FEE2E2', border: '1px solid #FCA5A5', borderRadius: 'var(--radius-md)', color: '#DC2626', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                                <AlertCircle size={20} style={{ marginTop: '2px' }} />
                                <div>
                                    <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>No Staff Guides Available</div>
                                    <div style={{ fontSize: '0.85rem' }}>You cannot submit a project right now. Please test this with an admin account or wait.</div>
                                </div>
                            </div>
                        )}
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Project Title</label>
                            <input name="title" value={formData.title} onChange={handleChange} required disabled={guides.length === 0} className="saas-input" />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Domain</label>
                                <input name="domain" value={formData.domain} onChange={handleChange} required disabled={guides.length === 0} className="saas-input" />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Tech Stack</label>
                                <input name="techStack" value={formData.techStack} onChange={handleChange} required disabled={guides.length === 0} className="saas-input" placeholder="e.g. React, Node.js" />
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Assign Staff Guide</label>
                            <select name="guideId" value={formData.guideId} onChange={handleChange} required disabled={guides.length === 0} className="saas-input">
                                <option value="">Select a guide...</option>
                                {guides.map(g => <option key={g.id} value={g.id}>{g.name} ({g.email})</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Abstract</label>
                            <textarea name="abstract" value={formData.abstract} onChange={handleChange} required disabled={guides.length === 0} className="saas-input" rows={4} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                            <button type="submit" disabled={guides.length === 0} className="btn-primary" style={{ padding: '0.75rem 1.75rem' }}>Submit Proposal</button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    if (!selectedProject) return null;
    const isSubmitted = ['PROJECT_SUBMITTED', 'DOCUMENTS_VERIFIED', 'PROJECT_COMPLETED'].includes(selectedProject.status);
    const canUpload = ['TITLE_APPROVED'].includes(selectedProject.status);

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <button onClick={() => setView('list')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', color: 'var(--text-muted)', marginBottom: '1.5rem', fontWeight: 500 }}>
                <ArrowLeft size={16} /> Back to Projects
            </button>

            <div style={{ marginBottom: '2.5rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Briefcase size={14} /> {selectedProject.ticketId}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h1 style={{ fontSize: '1.75rem', lineHeight: 1.2, fontWeight: 700 }}>{selectedProject.title}</h1>
                    <div style={{ marginTop: '0.25rem' }}><StatusBadge status={selectedProject.status} /></div>
                </div>
            </div>

            <WorkflowBar />

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
                <div>
                    <div style={{ display: 'flex', gap: '1.5rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                        <button onClick={() => setActiveTab('details')} style={{ padding: '0.75rem 0', fontWeight: 500, borderBottom: activeTab === 'details' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'details' ? 'var(--primary)' : 'var(--text-muted)', background: 'none' }}>Project Details</button>
                        <button onClick={() => setActiveTab('repository')} style={{ padding: '0.75rem 0', fontWeight: 500, borderBottom: activeTab === 'repository' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'repository' ? 'var(--primary)' : 'var(--text-muted)', background: 'none' }}>Repository & Files</button>
                    </div>

                    {activeTab === 'details' && (
                        <div className="saas-card animate-fade-in" style={{ padding: '2rem' }}>
                            <div style={{ marginBottom: '2.5rem' }}>
                                <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.05em' }}>Abstract & Description</h3>
                                <p style={{ fontSize: '0.95rem', color: 'var(--text-main)', lineHeight: 1.6 }}>{selectedProject.abstract}</p>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', padding: '1.5rem', background: '#F8FAFC', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                                <div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Domain</div><div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{selectedProject.domain}</div></div>
                                <div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Tech Stack</div><div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{selectedProject.techStack}</div></div>
                                <div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Guide</div><div style={{ fontWeight: 500, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem' }}>{selectedProject.guideName?.charAt(0)}</div>
                                    {selectedProject.guideName}
                                </div></div>
                                <div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Last Updated</div><div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{new Date(selectedProject.updatedAt).toLocaleDateString()}</div></div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'repository' && (
                        <div className="saas-card animate-fade-in" style={{ padding: '2rem' }}>
                            {!canUpload && !isSubmitted ? (
                                <div style={{ textAlign: 'center', padding: '3rem', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                                    <div style={{ width: '48px', height: '48px', background: '#F1F5F9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                                        <AlertCircle size={24} color="var(--text-muted)" />
                                    </div>
                                    <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Repository Locked</h3>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Files can only be uploaded once the title is Approved.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ background: '#EFF6FF', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}><Code size={20} color="var(--primary)" /></div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>Source Code (.zip)</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Contains full project codebase</div>
                                            </div>
                                        </div>
                                        {selectedProject.repository?.code ?
                                            <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 500, padding: '0.5rem 0.75rem', background: '#DCFCE7', borderRadius: 'var(--radius-sm)' }}><CheckCircle size={16} /> Uploaded</span> :
                                            <button onClick={() => handleFileUpload('code')} disabled={isSubmitted} style={{ padding: '0.5rem 1rem', background: '#F1F5F9', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontWeight: 500, fontSize: '0.85rem' }}>Upload File</button>
                                        }
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ background: '#FEE2E2', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}><FileText size={20} color="var(--danger)" /></div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>Project Report (.pdf)</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Final documentation and thesis</div>
                                            </div>
                                        </div>
                                        {selectedProject.repository?.report ?
                                            <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 500, padding: '0.5rem 0.75rem', background: '#DCFCE7', borderRadius: 'var(--radius-sm)' }}><CheckCircle size={16} /> Uploaded</span> :
                                            <button onClick={() => handleFileUpload('report')} disabled={isSubmitted} style={{ padding: '0.5rem 1rem', background: '#F1F5F9', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontWeight: 500, fontSize: '0.85rem' }}>Upload File</button>
                                        }
                                    </div>

                                    {!isSubmitted && selectedProject.repository?.code && selectedProject.repository?.report && (
                                        <div style={{ marginTop: '1.5rem', padding: '2rem', background: '#F8FAFC', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                                            <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Ready for Final Submission</h4>
                                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Once submitted, you will not be able to modify the repository files.</p>
                                            <button onClick={handleSubmitForReview} className="btn-primary" style={{ padding: '0.875rem 2.5rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <Send size={16} /> Submit to Guide
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="saas-card" style={{ padding: '1.5rem', position: 'sticky', top: '100px' }}>
                    <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '0.05em' }}>Activity History</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {selectedProject.history?.slice().reverse().map((h, i, arr) => (
                            <div key={i} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                                {i !== arr.length - 1 && <div style={{ position: 'absolute', top: '24px', left: '11px', bottom: '-20px', width: '2px', background: 'var(--border-color)' }}></div>}
                                <div style={{ flexShrink: 0, width: '24px', height: '24px', borderRadius: '50%', background: '#F8FAFC', border: '2px solid white', boxShadow: '0 0 0 1px var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)', zIndex: 1 }}>
                                    {h.by.charAt(0)}
                                </div>
                                <div style={{ flex: 1, paddingBottom: i === arr.length - 1 ? 0 : '0.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                                        <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{h.by}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(h.date).toLocaleDateString()}</div>
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                                        {h.comment || `Updated status to ${h.action}`}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', padding: '0.15rem 0.5rem', background: '#F1F5F9', display: 'inline-block', borderRadius: '4px', color: 'var(--text-muted)', fontWeight: 500, border: '1px solid var(--border-color)' }}>
                                        {statusMapDisplay(h.action)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} accept={uploadType === 'code' ? '.zip' : '.pdf'} />
        </div>
    );
};

const statusMapDisplay = (action) => {
    const map = {
        'SUBMITTED': 'Proposal Created',
        'TITLE_APPROVED': 'Title Approved',
        'PROJECT_SUBMITTED': 'Files Submitted',
        'DOCUMENTS_VERIFIED': 'Docs Verified',
        'CHANGES_REQUESTED': 'Requested Changes',
        'PROJECT_COMPLETED': 'Project Completed',
        'RESUBMITTED': 'Resubmitted'
    };
    return map[action] || action;
}

export default StudentDashboard;

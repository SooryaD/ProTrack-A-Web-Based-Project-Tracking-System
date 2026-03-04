import API from './api';

// Helper to normalize _id to id
const normalize = (data) => {
    if (Array.isArray(data)) {
        return data.map(item => ({ ...item, id: item._id || item.id }));
    }
    if (data && typeof data === 'object') {
        return { ...data, id: data._id || data.id };
    }
    return data;
};

export const ProjectService = {
    // --- User Management (Admin) ---
    getAllUsers: async () => {
        try {
            const { data } = await API.get('/users');
            return normalize(data);
        } catch (error) {
            console.error("Fetch Users Error:", error);
            return [];
        }
    },

    getStaffUsers: async () => {
        try {
            const { data } = await API.get('/users');
            return normalize(data).filter(u => u.role === 'staff' && u.isActive);
        } catch (error) {
            console.error("Fetch Staff Error:", error);
            return [];
        }
    },

    // Authenticate User
    authenticate: async (loginId, password) => {
        try {
            const { data } = await API.post('/auth/login', { loginId, password });
            return { success: true, user: normalize(data) };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Authentication failed'
            };
        }
    },

    addUser: async (user) => {
        try {
            const { data } = await API.post('/users', user);
            return { success: true, user: normalize(data) };
        } catch (error) {
            return { success: false, error: error.response?.data?.message || 'Failed to create user' };
        }
    },

    updateUserStatus: async (userId, isActive) => {
        // Not implemented in backend yet.
        return { success: false, error: "Not implemented in API yet" };
    },

    deleteUser: async (userId) => {
        try {
            await API.delete(`/users/${userId}`);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.response?.data?.message || 'Delete failed' };
        }
    },

    // --- Project / Proposal Management ---

    getStudentProposals: async (studentId) => {
        try {
            const { data } = await API.get('/projects');
            const normalized = normalize(data);
            return normalized.filter(p => p.studentId === studentId);
        } catch (error) {
            return [];
        }
    },

    getProposalById: async (proposalId) => {
        try {
            const { data } = await API.get('/projects');
            const normalized = normalize(data);
            return normalized.find(p => p.id === proposalId || p.ticketId === proposalId) || null;
        } catch (error) {
            return null;
        }
    },

    // Submit a new proposal or Update existing
    submitProposal: async (studentId, studentName, proposalData) => {
        try {
            const payload = { ...proposalData, studentId, studentName };
            const { data } = await API.post('/projects', payload);
            return { success: true, data: normalize(data) };
        } catch (error) {
            return { success: false, error: error.response?.data?.message || 'Submission failed' };
        }
    },

    // Get all proposals (Staff/Admin)
    getAllProposals: async () => {
        try {
            const { data } = await API.get('/projects');
            return normalize(data);
        } catch (error) {
            console.error("Fetch Projects Error:", error);
            return [];
        }
    },

    updateStatus: async (proposalId, status, comment, actorName, actorRole, actorId) => {
        try {
            const { data } = await API.put(`/projects/${proposalId}/status`, {
                status, comment, actorName, actorRole, actorId
            });
            return { success: true, data: normalize(data) };
        } catch (error) {
            return { success: false, error: error.response?.data?.message || 'Update failed' };
        }
    },

    getStats: async () => {
        try {
            const { data } = await API.get('/projects');
            const total = data.length;
            const completed = data.filter(p => p.status === 'PROJECT_COMPLETED').length;
            const rejected = data.filter(p => p.status === 'TITLE_REJECTED').length;
            const pending = total - completed - rejected;
            return { total, completed, pending, rejected };
        } catch (error) {
            return { total: 0, completed: 0, pending: 0, rejected: 0 };
        }
    },

    uploadFile: async (projectId, type, file) => {
        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('type', type);

            const { data } = await API.post(`/projects/${projectId}/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return { success: true, data: normalize(data) };
        } catch (error) {
            return { success: false, error: error.response?.data?.message || 'Upload failed' };
        }
    }
};

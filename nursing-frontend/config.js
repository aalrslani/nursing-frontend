// Backend API URL
const API_URL = 'https://nursing-backend-production-90f8.up.railway.app';

// API Endpoints
const API_ENDPOINTS = {
    login: `${API_URL}/api/auth/login`,
    myTasks: `${API_URL}/api/tasks/my-tasks`,
    allTasks: `${API_URL}/api/tasks/all`,
    addTask: `${API_URL}/api/tasks/add`,
    updateTask: (id) => `${API_URL}/api/tasks/${id}`,
    deleteTask: (id) => `${API_URL}/api/tasks/${id}`,
    stats: `${API_URL}/api/tasks/stats/summary`,
    supervisors: `${API_URL}/api/users/supervisors`,
    profile: `${API_URL}/api/users/profile`
};

// Helper function to get auth header
function getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
}

// Helper function to check if user is logged in
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Helper function to logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Helper function to get current user
function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

// Helper function to format date
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

// Helper function to get status badge class
function getStatusBadge(status) {
    if (!status) return 'badge-gray';
    if (status.includes('مكتملة') || status.includes('Completed')) return 'badge-green';
    if (status.includes('قيد التنفيذ') || status.includes('In Progress')) return 'badge-yellow';
    if (status.includes('معلقة') || status.includes('On Hold')) return 'badge-red';
    if (status.includes('لم تبدأ') || status.includes('Not Started')) return 'badge-gray';
    return 'badge-gray';
}

// Helper function to get priority badge class
function getPriorityBadge(priority) {
    if (!priority) return 'badge-gray';
    if (priority.includes('عالية') || priority.includes('High')) return 'badge-red';
    if (priority.includes('متوسطة') || priority.includes('Medium')) return 'badge-yellow';
    if (priority.includes('منخفضة') || priority.includes('Low')) return 'badge-green';
    return 'badge-gray';
}

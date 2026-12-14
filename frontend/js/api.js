const API_BASE_URL = '/api';

const handleRes = async (res) => {
    let data;
    const contentType = res.headers.get("content-type");
    
    // Safety check for non-JSON responses (Express/Railway often send HTML on crash)
    if (contentType && contentType.indexOf("application/json") !== -1) {
        data = await res.json();
    } else {
        const text = await res.text();
        data = { error: `Server returned non-JSON response (${res.status})`, details: text.substring(0, 300) };
    }

    if (!res.ok) {
        const err = new Error(data.error || `Server Error ${res.status}: ${res.statusText}`);
        err.details = data.details || ''; 
        throw err;
    }
    return data;
};

const api = {
    // Auth
    login: (data) => fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(handleRes),

    register: (data) => fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(handleRes),

    bulkRegister: (data) => fetch(`${API_BASE_URL}/auth/bulk-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(handleRes),

    createStaff: (data) => fetch(`${API_BASE_URL}/auth/create-staff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(handleRes),

    changePassword: (data) => fetch(`${API_BASE_URL}/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(handleRes),

    // Events
    getEvents: () => fetch(`${API_BASE_URL}/events`).then(handleRes),

    getEventsWithCounts: (dept) => fetch(`${API_BASE_URL}/events/with-counts/${dept}`).then(handleRes),

    addEvent: async (formData) => {
        const res = await fetch(`${API_BASE_URL}/events/add`, {
            method: 'POST',
            body: formData
        });
        return handleRes(res);
    },

    updateEvent: async (id, formData) => {
        const res = await fetch(`${API_BASE_URL}/events/${id}`, {
            method: 'PUT',
            body: formData
        });
        return handleRes(res);
    },

    deleteEvent: (id) => fetch(`${API_BASE_URL}/events/${id}`, {
        method: 'DELETE'
    }).then(handleRes),

    // Registrations
    registerForEvent: (data) => fetch(`${API_BASE_URL}/events/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(handleRes),

    getStudentRegistrations: (userId) => fetch(`${API_BASE_URL}/events/registrations/student/${userId}`).then(handleRes),

    getEventParticipants: (eventId, adminDept) => fetch(`${API_BASE_URL}/events/registrations/event/${eventId}/${encodeURIComponent(adminDept)}`).then(handleRes),

    uploadCertificate: (registrationId, formData) => fetch(`${API_BASE_URL}/events/upload-certificate/${registrationId}`, {
        method: 'POST',
        body: formData
    }).then(handleRes),

    updateRegistrationStatus: (id, status) => fetch(`${API_BASE_URL}/events/registrations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
    }).then(handleRes),

    // Super Admin Global Access
    getGlobalEvents: () => fetch(`${API_BASE_URL}/events/all-with-counts`).then(handleRes),
    getGlobalStats: () => fetch(`${API_BASE_URL}/events/global-stats`).then(handleRes),
    getAllRegistrations: () => fetch(`${API_BASE_URL}/events/registrations/all`).then(handleRes),
    getGlobalEventParticipants: (eventId) => fetch(`${API_BASE_URL}/events/registrations/event/${eventId}`).then(handleRes),
    getAnalytics: () => fetch(`${API_BASE_URL}/events/analytics`).then(handleRes)
};

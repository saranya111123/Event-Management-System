// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.getRegistrations().then(function(registrations) {
            for(let registration of registrations) {
                registration.unregister();
                console.log('[PWA] Service Worker Unregistered to clear cache!');
            }
        });
        navigator.serviceWorker.register('/sw.js')
            .then(reg => {
                console.log('[PWA] Service Worker Active', reg.scope);
                reg.update(); // Force update
            })
            .catch(err => console.log('[PWA] Registration Failed', err));
    });

    // Capture install prompt
    let deferredPrompt;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        console.log('[PWA] Install prompt detected and deferred.');
    });
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.style.background = type === 'success' ? 'var(--success)' : 'var(--error)';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function openAuth(type, role = 'user') {
    const modal = document.getElementById('auth-modal');
    if (modal) {
        modal.style.display = 'flex';
        const deptGroup = document.getElementById('dept-login-group');
        const navContainer = document.getElementById('auth-nav-container');

        if (deptGroup) {
            deptGroup.style.display = role === 'superadmin' ? 'none' : 'block';
        }
        if (navContainer) {
            navContainer.style.display = role === 'superadmin' ? 'none' : 'flex';
        }

        switchAuthTab(type);
    }
}

function closeAuth() {
    const modal = document.getElementById('auth-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function switchAuthTab(type) {
    const isLogin = type === 'login';
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const toggleLogin = document.getElementById('toggle-login');
    const toggleRegister = document.getElementById('toggle-register');
    
    if (loginForm && registerForm) {
        loginForm.style.display = isLogin ? 'block' : 'none';
        registerForm.style.display = isLogin ? 'none' : 'block';
        toggleLogin.classList.toggle('active', isLogin);
        toggleRegister.classList.toggle('active', !isLogin);
    }
}

async function handleRegister() {
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const role = document.getElementById('register-role').value;
    const department = document.getElementById('register-department').value;

    if (!username || !email || !password || !department) return showToast('Please fill all fields', 'error');

    if (!email.endsWith('@krce.ac.in')) {
        return showToast('Registration is restricted to @krce.ac.in email addresses', 'error');
    }

    try {
        const res = await api.register({ username, email, password, role, department });
        if (res.error) throw new Error(res.error);
        showToast('Registration successful! Please login.');
        switchAuthTab('login');
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function handleLogin() {
    const email = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    // Special bypass for Super Admin
    if (email === 'admin' && password === 'admin@123') {
        try {
            const res = await api.login({ email, password });
            if (res.error) throw new Error(res.error);
            localStorage.setItem('user', JSON.stringify(res.user));
            showToast('Central Admin Login Successful!');
            window.location.href = 'superadmin.html';
            return;
        } catch (err) {
            return showToast(err.message, 'error');
        }
    }

    if (!email || !password) return showToast('Please enter your email and password', 'error');

    // Strict domain criteria
    if (!email.toLowerCase().endsWith('@krce.ac.in')) {
        return showToast('You must use your @krce.ac.in domain email to login.', 'warning');
    }

    try {
        const res = await api.login({ email, password });
        if (res.error) throw new Error(res.error);
        
        localStorage.setItem('user', JSON.stringify(res.user));
        showToast('Login successful!');
        
        // Redirect based on role
        if (res.user.role === 'superadmin') {
            window.location.href = 'superadmin.html';
        } else if (res.user.role === 'admin') {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'student.html';
        }
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Check if user is logged in and on the correct page
function checkAuth(requiredRole) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'index.html';
        return null;
    }
    
    // Prevent infinite redirect: If we are already on the correct page for our role, STOP.
    const currentPage = window.location.pathname.split('/').pop();
    
    if (requiredRole && user.role !== requiredRole) {
        let destination = 'student.html';
        if (user.role === 'superadmin') destination = 'superadmin.html';
        else if (user.role === 'admin') destination = 'admin.html';

        if (currentPage !== destination) {
            window.location.href = destination;
        }
        return null;
    }
    return user;
}

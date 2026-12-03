(() => {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const isLoginPage = currentPage === 'login.html';

    async function checkSession() {
        try {
            const response = await fetch('/api/auth/me');
            if (isLoginPage && response.ok) window.location.replace('index.html');
            if (!isLoginPage && response.status === 401) window.location.replace('login.html');
            if (response.ok && !isLoginPage) {
                const { user } = await response.json();
                const identity = document.getElementById('accountName');
                if (identity) identity.textContent = user.name;
                const avatar = document.getElementById('accountAvatar');
                if (avatar) avatar.textContent = user.name.trim().charAt(0).toUpperCase() || 'U';
            }
        } catch {
            if (!isLoginPage) window.location.replace('login.html');
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        checkSession();
        const logoutButton = document.getElementById('logoutButton');
        logoutButton?.addEventListener('click', async () => {
            await fetch('/api/auth/logout', { method: 'POST' });
            window.location.replace('login.html');
        });
    });
})();

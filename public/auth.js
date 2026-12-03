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

    function confirmWithModal({ title, message, confirmLabel = 'Continue' }) {
        let modal = document.getElementById('siteConfirmModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'siteConfirmModal';
            modal.className = 'site-confirm-backdrop';
            modal.innerHTML = '<section class="site-confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="siteConfirmTitle" aria-describedby="siteConfirmMessage"><span class="site-confirm-icon" aria-hidden="true">?</span><h2 id="siteConfirmTitle"></h2><p id="siteConfirmMessage"></p><div class="site-confirm-actions"><button type="button" class="site-confirm-cancel">Cancel</button><button type="button" class="site-confirm-accept">Continue</button></div></section>';
            document.body.appendChild(modal);
        }
        const cancelButton = modal.querySelector('.site-confirm-cancel');
        const acceptButton = modal.querySelector('.site-confirm-accept');
        modal.querySelector('#siteConfirmTitle').textContent = title;
        modal.querySelector('#siteConfirmMessage').textContent = message;
        acceptButton.textContent = confirmLabel;
        modal.classList.add('show');
        acceptButton.focus();

        return new Promise(resolve => {
            const finish = accepted => {
                modal.classList.remove('show');
                cancelButton.removeEventListener('click', onCancel);
                acceptButton.removeEventListener('click', onAccept);
                modal.removeEventListener('click', onBackdrop);
                document.removeEventListener('keydown', onKeyDown);
                resolve(accepted);
            };
            const onCancel = () => finish(false);
            const onAccept = () => finish(true);
            const onBackdrop = event => { if (event.target === modal) finish(false); };
            const onKeyDown = event => { if (event.key === 'Escape') finish(false); };
            cancelButton.addEventListener('click', onCancel);
            acceptButton.addEventListener('click', onAccept);
            modal.addEventListener('click', onBackdrop);
            document.addEventListener('keydown', onKeyDown);
        });
    }

    window.confirmWithModal = confirmWithModal;

    document.addEventListener('DOMContentLoaded', () => {
        checkSession();
        const logoutButton = document.getElementById('logoutButton');
        logoutButton?.addEventListener('click', async () => {
            const confirmed = await confirmWithModal({
                title: 'Log out?',
                message: 'You will need to sign in again to return to the dashboard.',
                confirmLabel: 'Log out'
            });
            if (!confirmed) return;
            try {
                const response = await fetch('/api/auth/logout', { method: 'POST' });
                if (response.ok) window.location.replace('login.html');
            } catch { /* Keep the current session if the request could not reach the server. */ }
        });
    });
})();

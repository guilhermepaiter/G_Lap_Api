// assets/js/auth.js
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('glap_token');
    const usuario = localStorage.getItem('glap_user');
    const menu = document.querySelector('.menu');

    if (token && usuario && menu) {
        // Localiza o link de Login para substituir pelo nome do usuário
        const loginLink = menu.querySelector('a[href*="login.html"]');
        if (loginLink) {
            const li = loginLink.parentElement;
            li.innerHTML = `
                <div class="user-info" style="display:flex; flex-direction:column; align-items:center;">
                    <span style="color: #fff; font-weight: bold; font-size: 0.9rem;">Olá, ${usuario.split(' ')[0]}</span>
                    <a href="#" id="logout-btn" style="color: #ff4d4d; font-size: 0.7rem; text-decoration: underline;">Sair</a>
                </div>
            `;
            
            document.getElementById('logout-btn').addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('glap_token');
                localStorage.removeItem('glap_user');
                window.location.href = '/index.html';
            });
        }
    }
});
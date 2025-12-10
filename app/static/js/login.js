document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const alertDiv = document.getElementById('alert');

    try {
        const res = await fetch('/api/usuarios/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (res.ok) {
            const data = await res.json();
            localStorage.setItem('token', data.access_token || 'authenticated');
            localStorage.setItem('user', JSON.stringify(data));
            window.location.href = '/dashboard.html';
        } else {
            alertDiv.className = 'alert alert-danger';
            alertDiv.innerHTML = '❌ Credenciales incorrectas';
            alertDiv.style.display = 'flex';
        }
    } catch (error) {
        alertDiv.className = 'alert alert-danger';
        alertDiv.innerHTML = '❌ Error de conexión: ' + error.message;
        alertDiv.style.display = 'flex';
    }
});

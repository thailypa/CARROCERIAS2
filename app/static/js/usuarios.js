async function cargarUsuarios() {
    try {
        const res = await fetch('/api/usuarios/');
        if (res.ok) {
            const datos = await res.json();
            const tbody = document.getElementById('tabla');
            tbody.innerHTML = '';

            datos.forEach(u => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${u.nombre}</td>
                    <td>${u.email}</td>
                    <td><span style="background: var(--secondary); color: white; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.875rem;">${u.rol}</span></td>
                    <td><span style="background: ${u.activo ? 'var(--success)' : 'var(--danger)'}; color: white; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.875rem;">${u.activo ? 'Activo' : 'Inactivo'}</span></td>
                    <td class="table-actions">
                        <button class="btn btn-sm btn-danger" onclick="eliminarUsuario(${u.id})">🗑️</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function abrirFormulario() {
    document.getElementById('forma').reset();
    abrirModal('modal');
}

document.getElementById('forma')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
        nombre: document.getElementById('nombre').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        rol: document.getElementById('rol').value
    };

    try {
        const res = await fetch('/api/usuarios/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (res.ok) {
            mostrarAlerta('Usuario creado', 'success');
            cerrarModal('modal');
            cargarUsuarios();
        } else {
            mostrarAlerta('Error', 'danger');
        }
    } catch (error) {
        mostrarAlerta('Error: ' + error.message, 'danger');
    }
});

async function eliminarUsuario(id) {
    if (!confirm('¿Eliminar usuario?')) return;
    try {
        const res = await fetch(`/api/usuarios/${id}`, { method: 'DELETE' });
        if (res.ok) {
            mostrarAlerta('Usuario eliminado', 'success');
            cargarUsuarios();
        }
    } catch (error) {
        mostrarAlerta('Error: ' + error.message, 'danger');
    }
}

cargarUsuarios();

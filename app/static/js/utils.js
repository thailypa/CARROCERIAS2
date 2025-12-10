// Funciones auxiliares globales

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

function abrirModal(modalId) {
    document.getElementById(modalId).classList.add('show');
}

function cerrarModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

// Cerrar modal al hacer clic fuera
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});

// Función para formatear dinero
function formatearDinero(valor) {
    return 'S/ ' + parseFloat(valor).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Función para formatear fecha
function formatearFecha(fecha) {
    if (!fecha) return 'N/A';
    try {
        const date = new Date(fecha);
        // Verificar que sea una fecha válida
        if (isNaN(date.getTime())) {
            return 'N/A';
        }
        return date.toLocaleDateString('es-ES');
    } catch (e) {
        return 'N/A';
    }
}

// Función para mostrar alertas
function mostrarAlerta(mensaje, tipo = 'success') {
    const alerta = document.createElement('div');
    alerta.className = `alert alert-${tipo}`;
    alerta.innerHTML = `<span>${mensaje}</span>`;
    alerta.style.position = 'fixed';
    alerta.style.top = '80px';
    alerta.style.right = '20px';
    alerta.style.zIndex = '9999';
    alerta.style.maxWidth = '400px';
    document.body.appendChild(alerta);
    
    setTimeout(() => alerta.remove(), 3000);
}

// Función para descargar PDF
function descargarPDF(contenido, nombre) {
    const elemento = document.createElement('div');
    elemento.innerHTML = contenido;
    elemento.style.padding = '20px';
    elemento.style.backgroundColor = 'white';
    
    const opt = {
        margin: 10,
        filename: nombre + '.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
    };
    
    html2pdf().set(opt).from(elemento).save();
}

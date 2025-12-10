// SPA Router
const router = {
    routes: {},
    currentRoute: 'dashboard',

    register(path, renderFn) {
        this.routes[path] = renderFn;
    },

    async navigate(path) {
        path = path.replace('#/', '').split('?')[0] || 'dashboard';
        this.currentRoute = path;

        const container = document.getElementById('view-container');
        
        if (this.routes[path]) {
            const html = await this.routes[path]();
            container.innerHTML = html;
        } else {
            container.innerHTML = '<div class="container"><h2>Página no encontrada</h2></div>';
        }

        // Scroll al inicio
        window.scrollTo(0, 0);
    },

    init() {
        // Listener para cambios de hash
        window.addEventListener('hashchange', () => {
            this.navigate(window.location.hash);
        });

        // Cargar ruta inicial
        this.navigate(window.location.hash);
    }
};

// Rutas
router.register('dashboard', renderDashboard);
router.register('cotizacion', renderCotizacion);
router.register('mantenimiento', renderMantenimiento);
router.register('cronograma', renderCronograma);
router.register('maquinaria', renderMaquinaria);
router.register('procesos', renderProcesos);
router.register('costos', renderCostos);
router.register('usuarios', renderUsuarios);
router.register('logout', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.href = '/login.html';
});

// Inicializar router cuando DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    router.init();
});

// API Helper
const api = {
    async call(method, endpoint, data = null) {
        const token = localStorage.getItem('token');
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(endpoint, options);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            showAlert('Error en la solicitud', 'danger');
            return null;
        }
    },

    get(endpoint) {
        return this.call('GET', endpoint);
    },

    post(endpoint, data) {
        return this.call('POST', endpoint, data);
    },

    put(endpoint, data) {
        return this.call('PUT', endpoint, data);
    },

    delete(endpoint) {
        return this.call('DELETE', endpoint);
    }
};

// Helper para mostrar alertas
function showAlert(message, type = 'info') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    const container = document.getElementById('view-container');
    container.insertBefore(alert, container.firstChild);
    
    setTimeout(() => alert.remove(), 4000);
}

// Funciones render (placeholder)
async function renderDashboard() {
    const data = await api.get('/api/dashboard');
    return `
        <div class="container">
            <h2>Dashboard</h2>
            ${data ? `
                <div class="dashboard-grid">
                    <div class="stat-card">
                        <div class="stat-label">Total Cotizaciones</div>
                        <div class="stat-number">${data.total_cotizaciones}</div>
                    </div>
                    <div class="stat-card success">
                        <div class="stat-label">Aprobadas</div>
                        <div class="stat-number">${data.cotizaciones_aprobadas}</div>
                    </div>
                    <div class="stat-card warning">
                        <div class="stat-label">Pendientes</div>
                        <div class="stat-number">${data.cotizaciones_pendientes}</div>
                    </div>
                    <div class="stat-card danger">
                        <div class="stat-label">Rechazadas</div>
                        <div class="stat-number">${data.cotizaciones_rechazadas}</div>
                    </div>
                    <div class="stat-card info">
                        <div class="stat-label">Máquinaria Activa</div>
                        <div class="stat-number">${data.maquinaria_activa}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Ingresos (Total)</div>
                        <div class="stat-number">$${data.ingresos_total.toFixed(0)}</div>
                    </div>
                </div>
            ` : '<p>Cargando...</p>'}
        </div>
    `;
}

async function renderCotizacion() {
    return `<div class="container"><h2>Cotización</h2><p>Módulo de cotización</p></div>`;
}

async function renderMantenimiento() {
    return `<div class="container"><h2>Mantenimiento</h2><p>Módulo de mantenimiento</p></div>`;
}

async function renderCronograma() {
    return `<div class="container"><h2>Cronograma</h2><p>Módulo de cronograma</p></div>`;
}

async function renderMaquinaria() {
    return `<div class="container"><h2>Máquinas</h2><p>Módulo de maquinaria</p></div>`;
}

async function renderProcesos() {
    return `<div class="container"><h2>Procesos Productivos</h2><p>Módulo de procesos</p></div>`;
}

async function renderCostos() {
    return `<div class="container"><h2>Costos</h2><p>Módulo de costos</p></div>`;
}

async function renderUsuarios() {
    return `<div class="container"><h2>Usuarios</h2><p>Módulo de usuarios</p></div>`;
}

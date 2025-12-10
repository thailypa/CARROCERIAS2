let chartEstadoCotizaciones, chartCotizacionesMes, chartCostos, chartCronogramas, chartCategoria, chartMaquinaMantenimiento;

// Cargar datos del dashboard
async function cargarDashboard() {
    try {
        const res = await fetch('/api/dashboard/');
        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();

        console.log('Dashboard data:', data);

        document.getElementById('totalCotizaciones').textContent = data.total_cotizaciones || 0;
        document.getElementById('mantenimientosCompletados').textContent = data.mantenimientos_completados || 0;
        document.getElementById('procesosActivos').textContent = data.total_maquinaria || 0;
        document.getElementById('cronogramasActivos').textContent = data.cronogramas_activos || 0;
        document.getElementById('totalMaquinas').textContent = data.total_maquinaria || 0;
        document.getElementById('maquinasActivas').textContent = data.maquinaria_activa || 0;
        document.getElementById('mantenimientosPendientes').textContent = data.mantenimientos_pendientes || 0;
        document.getElementById('ingresosTotales').textContent = 'S/ ' + (data.ingresos_total || 0).toLocaleString('es-ES', { minimumFractionDigits: 2 });

        // Actualizar gráficos
        cargarGraficoEstadoCotizaciones();
        cargarGraficoCotizacionesPorMes();
        actualizarGraficoCronogramas(data);
        cargarCostosParaGraficos();
        cargarCostosMantenimientoMaquinas();
    } catch (error) {
        console.error('Error cargando dashboard:', error);
    }
}

// Gráfico 1: Estado de Cotizaciones (Doughnut)
async function cargarGraficoEstadoCotizaciones() {
    try {
        const res = await fetch('/api/cotizaciones/');
        if (!res.ok) return;

        const cotizaciones = await res.json();

        // Contar por estado
        const estados = {
            'pendiente': 0,
            'aprobada': 0,
            'rechazada': 0,
            'parcial': 0,
            'cancelada': 0
        };

        cotizaciones.forEach(c => {
            const estado = c.estado || 'pendiente';
            if (estado in estados) {
                estados[estado]++;
            }
        });

        // Filtrar solo estados con datos
        const estadosConDatos = Object.entries(estados).filter(([_, count]) => count > 0);
        const labels = estadosConDatos.map(([estado, _]) => {
            return estado.charAt(0).toUpperCase() + estado.slice(1);
        });
        const datos = estadosConDatos.map(([_, count]) => count);

        const colores = {
            'pendiente': '#f59e0b',
            'aprobada': '#10b981',
            'rechazada': '#ef4444',
            'parcial': '#8b5cf6',
            'cancelada': '#6b7280'
        };

        const coloresGrafico = estadosConDatos.map(([estado, _]) => colores[estado]);

        if (chartEstadoCotizaciones) chartEstadoCotizaciones.destroy();

        const ctx = document.getElementById('chartEstadoCotizaciones');
        if (!ctx) return;

        chartEstadoCotizaciones = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: datos,
                    backgroundColor: coloresGrafico,
                    borderColor: 'white',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            font: { size: 12 }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percent = ((value / total) * 100).toFixed(1);
                                return `${label}: ${value} (${percent}%)`;
                            }
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error cargando gráfico estado cotizaciones:', error);
    }
}

// Gráfico 2: Cotizaciones por Mes (Bar Chart)
async function cargarGraficoCotizacionesPorMes() {
    try {
        const res = await fetch('/api/cotizaciones/');
        if (!res.ok) return;

        const cotizaciones = await res.json();

        // Agrupar por mes
        const meses = {};
        const mesesOrden = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

        cotizaciones.forEach(c => {
            if (c.fecha_creacion) {
                const fecha = new Date(c.fecha_creacion);
                const mesKey = `${mesesOrden[fecha.getMonth()]} ${fecha.getFullYear()}`;
                meses[mesKey] = (meses[mesKey] || 0) + 1;
            }
        });

        // Ordenar por fecha
        const mesesOrdenados = Object.keys(meses).sort();
        const datosFormatados = mesesOrdenados.map(mes => meses[mes]);

        if (chartCotizacionesMes) chartCotizacionesMes.destroy();

        const ctx = document.getElementById('chartCotizacionesMes');
        if (!ctx) return;

        chartCotizacionesMes = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: mesesOrdenados,
                datasets: [{
                    label: 'Cantidad de Cotizaciones',
                    data: datosFormatados,
                    backgroundColor: '#3b82f6',
                    borderColor: '#1e40af',
                    borderWidth: 1,
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error cargando gráfico cotizaciones por mes:', error);
    }
}

function actualizarGraficoCronogramas(data) {
    const canvasEl = document.getElementById('chartCronogramas');
    if (!canvasEl) {
        console.warn('Elemento chartCronogramas no encontrado');
        return;
    }

    const ctx = canvasEl.getContext('2d');
    if (!ctx) {
        console.error('No se pudo obtener contexto para chartCronogramas');
        return;
    }

    if (chartCronogramas) chartCronogramas.destroy();

    chartCronogramas = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Activos', 'Completados'],
            datasets: [{
                data: [
                    data.cronogramas_activos || 0,
                    data.cronogramas_completados || 0
                ],
                backgroundColor: [
                    '#4f46e5', // azul
                    '#10b981'  // verde
                ],
                borderColor: 'white',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: { size: 12 }
                    }
                }
            }
        }
    });
}

async function cargarCostosParaGraficos() {
    try {
        const res = await fetch('/api/costo/');
        if (!res.ok) return;

        const costos = await res.json();

        // Agrupar por categoría
        const porCategoria = {};
        costos.forEach(c => {
            const cat = c.categoria || 'Otro';
            const monto = c.monto || 0;
            porCategoria[cat] = (porCategoria[cat] || 0) + monto;
        });

        actualizarGraficoCategoria(porCategoria);
        actualizarGraficoCostos(porCategoria);
    } catch (error) {
        console.error('Error cargando costos:', error);
    }
}

function actualizarGraficoCostos(porCategoria) {
    const canvasEl = document.getElementById('chartCostos');
    if (!canvasEl) {
        console.warn('Elemento chartCostos no encontrado');
        return;
    }

    const ctx = canvasEl.getContext('2d');
    if (!ctx) {
        console.error('No se pudo obtener contexto para chartCostos');
        return;
    }

    if (chartCostos) chartCostos.destroy();

    const colores = {
        'material': '#4f46e5',
        'mano_obra': '#4f46e5',
        'mantenimiento': '#7c3aed',
        'operacion': '#7c3aed',
        'Otro': '#a78bfa'
    };

    chartCostos = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(porCategoria),
            datasets: [{
                data: Object.values(porCategoria),
                backgroundColor: Object.keys(porCategoria).map(cat => colores[cat] || '#a78bfa'),
                borderColor: 'white',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: { size: 12 },
                        generateLabels: (chart) => {
                            const data = chart.data;
                            return data.labels.map((label, i) => ({
                                text: label + ' (S/ ' + data.datasets[0].data[i].toFixed(2) + ')',
                                fillStyle: data.datasets[0].backgroundColor[i],
                                hidden: false,
                                index: i
                            }));
                        }
                    }
                }
            }
        }
    });
}

function actualizarGraficoCategoria(porCategoria) {
    const canvasEl = document.getElementById('chartCategoria');
    if (!canvasEl) {
        console.warn('Elemento chartCategoria no encontrado');
        return;
    }

    const ctx = canvasEl.getContext('2d');
    if (!ctx) {
        console.error('No se pudo obtener contexto para chartCategoria');
        return;
    }

    if (chartCategoria) chartCategoria.destroy();

    chartCategoria = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(porCategoria),
            datasets: [{
                label: 'Costo (S/)',
                data: Object.values(porCategoria),
                backgroundColor: [
                    '#4f46e5',
                    '#7c3aed',
                    '#a78bfa',
                    '#c4b5fd'
                ],
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            indexAxis: 'x',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => 'S/ ' + value.toFixed(2)
                    }
                }
            }
        }
    });
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

// Hacer las funciones disponibles globalmente
window.cargarDashboard = cargarDashboard;
window.actualizarGraficoCotizaciones = function () {
    cargarDashboard();
};

// Cargar al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    // Pequeño delay para asegurar que el DOM esté completamente renderizado
    setTimeout(cargarDashboard, 100);
});

async function cargarCostosMantenimientoMaquinas() {
    try {
        const res = await fetch('/api/dashboard/costos-mantenimiento-maquinas');
        if (!res.ok) return;

        const costos = await res.json();

        console.log('Costos mantenimiento por máquina:', costos);
        actualizarGraficoMaquinaMantenimiento(costos);
    } catch (error) {
        console.error('Error cargando costos mantenimiento máquinas:', error);
    }
}

function actualizarGraficoMaquinaMantenimiento(costos) {
    const canvasEl = document.getElementById('chartMaquinaMantenimiento');
    if (!canvasEl) {
        console.warn('Elemento chartMaquinaMantenimiento no encontrado');
        return;
    }

    const ctx = canvasEl.getContext('2d');
    if (!ctx) {
        console.error('No se pudo obtener contexto para chartMaquinaMantenimiento');
        return;
    }

    if (chartMaquinaMantenimiento) chartMaquinaMantenimiento.destroy();

    const maquinas = Object.keys(costos);
    const montos = Object.values(costos);

    // Generar colores gradientes
    const colores = [
        '#ef4444',  // rojo
        '#f97316',  // naranja
        '#eab308',  // amarillo
        '#22c55e',  // verde
        '#06b6d4',  // cyan
        '#3b82f6',  // azul
        '#8b5cf6',  // violeta
        '#ec4899'   // rosa
    ];

    const coloresAsignados = maquinas.map((_, index) => colores[index % colores.length]);

    chartMaquinaMantenimiento = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: maquinas,
            datasets: [{
                label: 'Costo Total de Mantenimiento (S/)',
                data: montos,
                backgroundColor: coloresAsignados,
                borderColor: coloresAsignados,
                borderWidth: 1,
                borderRadius: 8
            }]
        },
        options: {
            indexAxis: 'y',  // Barras horizontales
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return 'S/ ' + context.parsed.x.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => 'S/ ' + value.toFixed(2)
                    }
                }
            }
        }
    });
}

// Actualizar cada 30 segundos
setInterval(cargarDashboard, 30000);

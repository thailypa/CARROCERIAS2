let cotizacionActual = null;

async function cargarCotizaciones() {
    try {
        const res = await fetch('/api/cotizaciones/');
        if (!res.ok) return;
        
        let cotizaciones = await res.json();
        
        // Filtros
        const filtroCliente = document.getElementById('filtroCliente').value.toLowerCase();
        const filtroEstado = document.getElementById('filtroEstado').value;
        
        if (filtroCliente) {
            cotizaciones = cotizaciones.filter(c => c.cliente.toLowerCase().includes(filtroCliente));
        }
        if (filtroEstado) {
            cotizaciones = cotizaciones.filter(c => c.estado === filtroEstado);
        }
        
        const tbody = document.getElementById('tablaCotizaciones');
        tbody.innerHTML = '';
        
        cotizaciones.forEach(c => {
            const estadoBadge = {
                'pendiente': '<span class="badge badge-warning">pendiente</span>',
                'aprobada': '<span class="badge badge-success">aprobada</span>',
                'rechazada': '<span class="badge badge-danger">rechazada</span>'
            }[c.estado] || `<span class="badge">${c.estado}</span>`;
            
            // Botones de acción según el estado
            let botonesAccion = `<button class="btn btn-sm btn-info" onclick="verCotizacion(${c.id})">👁️ Ver</button>
                    <button class="btn btn-sm btn-primary" onclick="descargarPDF(${c.id})">📥 PDF</button>`;
            
            if (c.estado === 'pendiente') {
                botonesAccion += `<button class="btn btn-sm btn-success" onclick="cambiarEstadoCotizacion(${c.id}, 'aprobada')">✓ Aprobar</button>
                    <button class="btn btn-sm btn-danger" onclick="cambiarEstadoCotizacion(${c.id}, 'rechazada')">✗ Rechazar</button>`;
            }
            
            botonesAccion += `<button class="btn btn-sm btn-danger" onclick="eliminarCotizacion(${c.id})">🗑️ Eliminar</button>`;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${c.id}</td>
                <td>${c.cliente}</td>
                <td>${c.descripcion || c.tipo_carroceria}</td>
                <td>S/ ${c.total.toFixed(2)}</td>
                <td>${estadoBadge}</td>
                <td>${new Date(c.fecha_creacion).toLocaleDateString('es-ES')}</td>
                <td>
                    ${botonesAccion}
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Error:', error);
    }
}

function abrirFormularioCotizacion() {
    document.getElementById('formCotizacion').reset();
    document.getElementById('modalCotizacion').style.display = 'block';
}

function cerrarModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

document.getElementById('formCotizacion').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const datos = {
        cliente: document.getElementById('cliente').value,
        email: document.getElementById('email').value,
        telefono: document.getElementById('telefono').value,
        tipo_carroceria: document.getElementById('tipo_carroceria').value,
        descripcion: document.getElementById('descripcion').value,
        material: document.getElementById('material').value,
        largo: parseFloat(document.getElementById('largo').value) || null,
        ancho: parseFloat(document.getElementById('ancho').value) || null,
        altura: parseFloat(document.getElementById('altura').value) || null,
        peso_estimado: parseFloat(document.getElementById('peso_estimado').value) || null,
        costo_material: parseFloat(document.getElementById('costo_material').value) || 0,
        costo_mano_obra: parseFloat(document.getElementById('costo_mano_obra').value) || 0,
        otros_costos: parseFloat(document.getElementById('otros_costos').value) || 0,
        estado: 'pendiente'
    };
    
    try {
        const res = await fetch('/api/cotizaciones/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        
        if (res.ok) {
            alert('Cotización creada');
            cerrarModal('modalCotizacion');
            cargarCotizaciones();
        } else {
            const error = await res.json();
            alert('Error: ' + (error.detail || 'Desconocido'));
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
});

async function verCotizacion(id) {
    try {
        const res = await fetch(`/api/cotizaciones/${id}`);
        if (!res.ok) throw new Error('Error');
        
        const c = await res.json();
        cotizacionActual = c;
        
        const botonesEstado = c.estado === 'pendiente' ? `
            <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid #ddd;">
                <strong>Cambiar estado:</strong>
                <button class="btn btn-success" style="margin-left: 0.5rem;" onclick="cambiarEstadoCotizacion(${c.id}, 'aprobada')">✓ Aprobar</button>
                <button class="btn btn-danger" onclick="cambiarEstadoCotizacion(${c.id}, 'rechazada')">✗ Rechazar</button>
            </div>
        ` : '';
        
        const html = `
            <h2>${c.numero}</h2>
            <div style="margin-top: 1rem;">
                <h3>Cliente</h3>
                <p><strong>Nombre:</strong> ${c.cliente}</p>
                <p><strong>Email:</strong> ${c.email || 'N/A'}</p>
                <p><strong>Teléfono:</strong> ${c.telefono || 'N/A'}</p>
                
                <h3>Carrocería</h3>
                <p><strong>Tipo:</strong> ${c.tipo_carroceria}</p>
                <p><strong>Descripción:</strong> ${c.descripcion || 'N/A'}</p>
                <p><strong>Material:</strong> ${c.material || 'N/A'}</p>
                <table style="width: 100%; margin: 1rem 0; border-collapse: collapse;">
                    <tr>
                        <td style="border: 1px solid #ddd; padding: 0.5rem;"><strong>Largo (m):</strong> ${c.largo || 'N/A'}</td>
                        <td style="border: 1px solid #ddd; padding: 0.5rem;"><strong>Ancho (m):</strong> ${c.ancho || 'N/A'}</td>
                        <td style="border: 1px solid #ddd; padding: 0.5rem;"><strong>Altura (m):</strong> ${c.altura || 'N/A'}</td>
                        <td style="border: 1px solid #ddd; padding: 0.5rem;"><strong>Peso (kg):</strong> ${c.peso_estimado || 'N/A'}</td>
                    </tr>
                </table>
                
                <h3>Costos</h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr style="background: #f5f5f5;">
                        <td style="border: 1px solid #ddd; padding: 0.5rem;"><strong>Material:</strong></td>
                        <td style="border: 1px solid #ddd; padding: 0.5rem;">S/ ${c.costo_material.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid #ddd; padding: 0.5rem;"><strong>Mano de Obra:</strong></td>
                        <td style="border: 1px solid #ddd; padding: 0.5rem;">S/ ${c.costo_mano_obra.toFixed(2)}</td>
                    </tr>
                    <tr style="background: #f5f5f5;">
                        <td style="border: 1px solid #ddd; padding: 0.5rem;"><strong>Otros:</strong></td>
                        <td style="border: 1px solid #ddd; padding: 0.5rem;">S/ ${c.otros_costos.toFixed(2)}</td>
                    </tr>
                    <tr style="background: #ffffcc;">
                        <td style="border: 1px solid #ddd; padding: 0.5rem;"><strong>Subtotal:</strong></td>
                        <td style="border: 1px solid #ddd; padding: 0.5rem;">S/ ${c.subtotal.toFixed(2)}</td>
                    </tr>
                    <tr style="background: #f0f0f0;">
                        <td style="border: 1px solid #ddd; padding: 0.5rem;"><strong>Impuestos (19%):</strong></td>
                        <td style="border: 1px solid #ddd; padding: 0.5rem;">S/ ${c.impuestos.toFixed(2)}</td>
                    </tr>
                    <tr style="background: #e6f3ff;">
                        <td style="border: 1px solid #ddd; padding: 0.5rem; font-size: 1.1rem;"><strong>TOTAL:</strong></td>
                        <td style="border: 1px solid #ddd; padding: 0.5rem; font-size: 1.1rem;"><strong>S/ ${c.total.toFixed(2)}</strong></td>
                    </tr>
                </table>
                
                <p style="margin-top: 1rem;"><strong>Estado:</strong> <span class="badge">${c.estado}</span></p>
                <p><strong>Fecha:</strong> ${new Date(c.fecha_creacion).toLocaleDateString('es-ES')}</p>
                ${botonesEstado}
            </div>
        `;
        
        document.getElementById('contenidoCotizacion').innerHTML = html;
        document.getElementById('modalVerCotizacion').style.display = 'block';
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

function imprimirCotizacion() {
    window.print();
}

async function descargarPDF(id) {
    // Si se llama sin ID, usar cotizacionActual
    if (!id && cotizacionActual) {
        id = cotizacionActual.id;
    }
    
    try {
        const res = await fetch(`/api/cotizaciones/${id}`);
        if (!res.ok) throw new Error('Error');
        
        const c = await res.json();
        
        const html = `
            <h2>${c.numero}</h2>
            <h3>Cliente</h3>
            <p>Nombre: ${c.cliente}</p>
            <p>Email: ${c.email || 'N/A'}</p>
            <h3>Carrocería</h3>
            <p>Tipo: ${c.tipo_carroceria}</p>
            <h3>Costos</h3>
            <table style="width: 100%; border-collapse: collapse; border: 1px solid black;">
                <tr><td>Material:</td><td>S/ ${c.costo_material.toFixed(2)}</td></tr>
                <tr><td>Mano de Obra:</td><td>S/ ${c.costo_mano_obra.toFixed(2)}</td></tr>
                <tr><td>Otros:</td><td>S/ ${c.otros_costos.toFixed(2)}</td></tr>
                <tr><td><strong>Subtotal:</strong></td><td><strong>S/ ${c.subtotal.toFixed(2)}</strong></td></tr>
                <tr><td>Impuestos:</td><td>S/ ${c.impuestos.toFixed(2)}</td></tr>
                <tr><td><strong>TOTAL:</strong></td><td><strong>S/ ${c.total.toFixed(2)}</strong></td></tr>
            </table>
        `;
        
        const opt = {
            margin: 10,
            filename: `Cotizacion-${c.numero}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
        };
        
        html2pdf().set(opt).from(html).save();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function cambiarEstadoCotizacion(id, nuevoEstado) {
    const mensaje = nuevoEstado === 'aprobada' ? '¿Aprobar cotización?' : '¿Rechazar cotización?';
    if (!confirm(mensaje)) return;
    
    try {
        const res = await fetch(`/api/cotizaciones/${id}/estado/${nuevoEstado}`, {
            method: 'PATCH'
        });
        
        if (res.ok) {
            const estadoTexto = nuevoEstado === 'aprobada' ? 'aprobada' : 'rechazada';
            alert(`Cotización ${estadoTexto} exitosamente`);
            cargarCotizaciones();
        } else {
            const error = await res.json();
            alert('Error: ' + (error.detail || 'Desconocido'));
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function eliminarCotizacion(id) {
    if (!confirm('¿Eliminar cotización?')) return;
    
    try {
        const res = await fetch(`/api/cotizaciones/${id}`, { method: 'DELETE' });
        if (res.ok) {
            cargarCotizaciones();
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

document.getElementById('filtroCliente').addEventListener('keyup', cargarCotizaciones);
document.getElementById('filtroEstado').addEventListener('change', cargarCotizaciones);

window.onclick = function(e) {
    const modal = document.getElementById('modalVerCotizacion');
    if (e.target === modal) modal.style.display = 'none';
    
    const modalCot = document.getElementById('modalCotizacion');
    if (e.target === modalCot) modalCot.style.display = 'none';
};

cargarCotizaciones();

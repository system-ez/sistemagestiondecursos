// Módulo 3: Rellenar Certificados
let plantillaSeleccionadaRellenar = null;

// Inicializar módulo de rellenar certificados
function initializeRellenarCertificados() {
    // Cargar plantillas disponibles
    loadPlantillasRellenar();
}

// Cargar plantillas para rellenar
function loadPlantillasRellenar() {
    const plantillas = getPlantillas();
    const searchText = document.getElementById('searchCertificadosRellenar').value.toLowerCase();
    
    // Filtrar plantillas
    const filteredPlantillas = filterData(plantillas, searchText, 'plantillas');
    const container = document.getElementById('plantillasRellenarContainer');
    
    container.innerHTML = '';
    
    if (filteredPlantillas.length === 0) {
        container.innerHTML = '<div class="no-results">No hay plantillas disponibles</div>';
        return;
    }
    
    filteredPlantillas.forEach(plantilla => {
        const card = document.createElement('div');
        card.className = 'plantilla-card';
        card.innerHTML = `
            <div class="plantilla-preview">
                <span>${plantilla.nombre}</span>
            </div>
            <div class="plantilla-info">
                <h4>${plantilla.nombre}</h4>
                <div class="plantilla-meta">
                    <span>${plantilla.campos.length} campos</span>
                </div>
                <div class="plantilla-actions">
                    <button class="btn btn-sm btn-primary seleccionar-plantilla-btn" data-id="${plantilla.id}">
                        <i class="fas fa-pen"></i> Rellenar
                    </button>
                </div>
            </div>
        `;
        
        container.appendChild(card);
    });
    
    
    // Agregar event listeners
    document.querySelectorAll('.seleccionar-plantilla-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const plantillaId = e.currentTarget.getAttribute('data-id');
            seleccionarPlantillaRellenar(plantillaId);
        });
    });
}

// Seleccionar plantilla para rellenar
function seleccionarPlantillaRellenar(plantillaId) {
    const plantillas = getPlantillas();
    plantillaSeleccionadaRellenar = plantillas.find(p => p.id === parseInt(plantillaId));
    
    if (plantillaSeleccionadaRellenar) {
        mostrarFormularioRellenar();
    }
}

// Mostrar formulario para rellenar certificado
function mostrarFormularioRellenar() {
    const formularioContainer = document.getElementById('formularioCertificado');
    const formularioTitulo = document.getElementById('formularioTitulo');
    const camposFormulario = document.getElementById('camposFormulario');
    
    if (!formularioContainer || !formularioTitulo || !camposFormulario) return;
    
    // Actualizar título
    formularioTitulo.textContent = `Rellenar Certificado - ${plantillaSeleccionadaRellenar.nombre}`;
    
    // Generar campos del formulario
    camposFormulario.innerHTML = '';
    
    plantillaSeleccionadaRellenar.campos.forEach((campo, index) => {
        const campoDiv = document.createElement('div');
        campoDiv.className = 'campo-formulario';
        
        let tipoInput = 'text';
        let placeholder = '';
        
        switch(campo.tipo) {
            case 'nombre':
                placeholder = 'Nombre completo del estudiante';
                break;
            case 'curso':
                placeholder = 'Nombre del curso';
                break;
            case 'fecha':
                tipoInput = 'date';
                placeholder = 'Fecha del certificado';
                break;
            case 'instructor':
                placeholder = 'Nombre del instructor';
                break;
            case 'horas':
                tipoInput = 'number';
                placeholder = 'Horas del curso';
                break;
            default:
                placeholder = `Ingrese ${campo.tipo}`;
        }
        
        campoDiv.innerHTML = `
            <label for="campo-${index}">${obtenerEtiquetaCampo(campo.tipo)}</label>
            <input type="${tipoInput}" 
                   id="campo-${index}" 
                   class="form-control" 
                   placeholder="${placeholder}"
                   data-tipo="${campo.tipo}"
                   ${campo.tipo === 'fecha' ? 'value="' + new Date().toISOString().split('T')[0] + '"' : ''}
                   ${campo.tipo === 'horas' ? 'min="1"' : ''}>
        `;
        
        camposFormulario.appendChild(campoDiv);
    });
    
    // Mostrar formulario
    formularioContainer.style.display = 'block';
    
    // Desplazar hasta el formulario
    formularioContainer.scrollIntoView({ behavior: 'smooth' });
}

// Obtener etiqueta legible para el campo
function obtenerEtiquetaCampo(tipo) {
    const etiquetas = {
        'nombre': 'Nombre del Estudiante *',
        'curso': 'Nombre del Curso *',
        'fecha': 'Fecha *',
        'instructor': 'Instructor *',
        'horas': 'Horas del Curso *'
    };
    
    return etiquetas[tipo] || `${tipo} *`;
}

// Guardar certificado rellenado
function guardarCertificado(e) {
    e.preventDefault();
    
    if (!plantillaSeleccionadaRellenar) return;
    
    // Validar campos obligatorios
    const campos = document.querySelectorAll('#camposFormulario input');
    let datosValidos = true;
    const datosCertificado = {};
    
    campos.forEach(campo => {
        const valor = campo.value.trim();
        const tipo = campo.getAttribute('data-tipo');
        
        if (!valor) {
            datosValidos = false;
            campo.classList.add('error');
            showToast(`El campo "${obtenerEtiquetaCampo(tipo)}" es obligatorio`, 'error');
        } else {
            campo.classList.remove('error');
            datosCertificado[tipo] = valor;
        }
    });
    
    if (!datosValidos) return;
    
    // Guardar certificado
    const certificados = getCertificados();
    const nuevoCertificado = {
        id: Date.now(),
        plantillaId: plantillaSeleccionadaRellenar.id,
        datos: datosCertificado,
        fechaCreacion: new Date().toISOString(),
        estudiante: datosCertificado.nombre || 'Estudiante'
    };
    
    certificados.push(nuevoCertificado);
    saveCertificados(certificados);
    
    showToast('Certificado guardado correctamente', 'success');
    
    // Limpiar formulario
    setTimeout(() => {
        cancelarRellenar();
        loadPlantillasRellenar();
    }, 1500);
}

// Cancelar rellenado
function cancelarRellenar() {
    const formularioContainer = document.getElementById('formularioCertificado');
    if (formularioContainer) {
        formularioContainer.style.display = 'none';
    }
    plantillaSeleccionadaRellenar = null;
}

// Obtener certificados del almacenamiento
function getCertificados() {
    const encryptedCertificados = localStorage.getItem('inventory_certificados');
    if (encryptedCertificados) {
        try {
            const decryptedCertificados = decryptData(encryptedCertificados);
            return JSON.parse(decryptedCertificados);
        } catch (e) {
            console.error('Error parsing certificados:', e);
            return [];
        }
    }
    return [];
}

// Guardar certificados en el almacenamiento
function saveCertificados(certificados) {
    localStorage.setItem('inventory_certificados', encryptData(JSON.stringify(certificados)));
}

// Inicializar event listeners del módulo
document.addEventListener('DOMContentLoaded', function() {
    // Formulario de certificado
    const certificadoForm = document.getElementById('certificadoForm');
    if (certificadoForm) {
        certificadoForm.addEventListener('submit', guardarCertificado);
    }
    
    // Botón cancelar
    const cancelarRellenarBtn = document.getElementById('cancelarRellenarBtn');
    if (cancelarRellenarBtn) {
        cancelarRellenarBtn.addEventListener('click', cancelarRellenar);
    }
    
    // Búsqueda de plantillas para rellenar
    const searchCertificadosRellenar = document.getElementById('searchCertificadosRellenar');
    if (searchCertificadosRellenar) {
        searchCertificadosRellenar.addEventListener('input', loadPlantillasRellenar);
    }
});
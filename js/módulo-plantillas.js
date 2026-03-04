// Módulo 1: Gestión de Plantillas
let currentPlantillasPage = 1;
let filteredPlantillas = [];
let vistaActualPlantillas = 'cuadricula'; // 'cuadricula' o 'lista'

// Inicializar módulo de plantillas
function initializePlantillas() {
    // Verificar si ya existen plantillas en el almacenamiento local
    const plantillas = getPlantillas();
    
    // Si no hay plantillas, crear algunas de ejemplo
    if (plantillas.length === 0) {
        const defaultPlantillas = [
            {
                id: 1,
                nombre: 'Certificado Básico',
                fechaCreacion: new Date().toISOString(),
                campos: [
                    { tipo: 'nombre', x: 100, y: 200, width: 200, height: 30, fontFamily: 'Arial', fontSize: 18, color: '#000000', align: 'center', bold: false, italic: false, underline: false },
                    { tipo: 'curso', x: 100, y: 250, width: 200, height: 30, fontFamily: 'Arial', fontSize: 14, color: '#333333', align: 'center', bold: true, italic: false, underline: false }
                ],
                fondo: null
            },
            {
                id: 2,
                nombre: 'Certificado Avanzado',
                fechaCreacion: new Date().toISOString(),
                campos: [
                    { tipo: 'nombre', x: 150, y: 180, width: 250, height: 35, fontFamily: 'Times New Roman', fontSize: 20, color: '#000000', align: 'center', bold: true, italic: false, underline: false },
                    { tipo: 'curso', x: 150, y: 230, width: 250, height: 25, fontFamily: 'Times New Roman', fontSize: 16, color: '#333333', align: 'center', bold: false, italic: true, underline: false },
                    { tipo: 'fecha', x: 150, y: 270, width: 250, height: 20, fontFamily: 'Arial', fontSize: 12, color: '#666666', align: 'center', bold: false, italic: false, underline: false }
                ],
                fondo: null
            }
        ];
        
        localStorage.setItem('inventory_plantillas', encryptData(JSON.stringify(defaultPlantillas)));
    }
    
    // Cargar tabla de plantillas
    loadPlantillasTable();
}

// Obtener plantillas del almacenamiento
function getPlantillas() {
    const encryptedPlantillas = localStorage.getItem('inventory_plantillas');
    if (encryptedPlantillas) {
        try {
            const decryptedPlantillas = decryptData(encryptedPlantillas);
            return JSON.parse(decryptedPlantillas);
        } catch (e) {
            console.error('Error parsing plantillas:', e);
            return [];
        }
    }
    return [];
}

// Guardar plantillas en el almacenamiento
function savePlantillas(plantillas) {
    localStorage.setItem('inventory_plantillas', encryptData(JSON.stringify(plantillas)));
}

// Cargar tabla de plantillas
function loadPlantillasTable(page = 1) {
    currentPlantillasPage = page;
    const plantillas = getPlantillas();
    const searchText = document.getElementById('searchPlantillas').value.toLowerCase();
    
    // Filtrar plantillas si hay texto de búsqueda
    filteredPlantillas = filterData(plantillas, searchText, 'plantillas');
    
    // Mostrar vista según la selección
    if (vistaActualPlantillas === 'cuadricula') {
        loadVistaCuadriculaPlantillas(page);
    } else {
        loadVistaListaPlantillas(page);
    }
}

// Cargar vista de cuadrícula
function loadVistaCuadriculaPlantillas(page = 1) {
    const container = document.getElementById('plantillasGridContainer');
    const pagination = paginateArray(filteredPlantillas, page, ITEMS_PER_PAGE);
    const paginatedPlantillas = pagination.items;
    
    container.innerHTML = '';
    
    if (paginatedPlantillas.length === 0) {
        container.innerHTML = '<div class="no-results">No hay plantillas registradas</div>';
        return;
    }
    
    paginatedPlantillas.forEach(plantilla => {
        const card = document.createElement('div');
        card.className = 'plantilla-card';
        card.innerHTML = `
            <div class="plantilla-preview">
                <span>${plantilla.nombre}</span>
            </div>
            <div class="plantilla-info">
                <h4>${plantilla.nombre}</h4>
                <div class="plantilla-meta">
                    <span>${new Date(plantilla.fechaCreacion).toLocaleDateString()}</span>
                    <span>${plantilla.campos.length} campos</span>
                </div>
                <div class="plantilla-actions">
                    <button class="btn btn-sm btn-primary usar-plantilla-btn" data-id="${plantilla.id}">
                        <i class="fas fa-edit"></i> Usar
                    </button>
                    <button class="btn btn-sm btn-info editar-plantilla-btn" data-id="${plantilla.id}">
                        <i class="fas fa-cog"></i> Editar
                    </button>
                    <button class="btn btn-sm btn-danger eliminar-plantilla-btn" data-id="${plantilla.id}">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </div>
            </div>
        `;
        
        container.appendChild(card);
    });
    
    // Actualizar controles de paginación
    updatePaginationControls('plantillasPagination', page, pagination.totalPages, 'plantillas');
    
    // Agregar event listeners
    addPlantillasEventListeners();
}

// Cargar vista de lista
function loadVistaListaPlantillas(page = 1) {
    const tbody = document.getElementById('plantillasTableBody');
    const pagination = paginateArray(filteredPlantillas, page, ITEMS_PER_PAGE);
    const paginatedPlantillas = pagination.items;
    
    tbody.innerHTML = '';
    
    if (paginatedPlantillas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No hay plantillas registradas</td></tr>';
        return;
    }
    
    paginatedPlantillas.forEach(plantilla => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${plantilla.nombre}</td>
            <td>${new Date(plantilla.fechaCreacion).toLocaleDateString()}</td>
            <td>${plantilla.campos.length}</td>
            <td>
                <button class="btn btn-sm btn-primary usar-plantilla-btn" data-id="${plantilla.id}">
                    <i class="fas fa-edit"></i> Usar
                </button>
                <button class="btn btn-sm btn-info editar-plantilla-btn" data-id="${plantilla.id}">
                    <i class="fas fa-cog"></i> Editar
                </button>
                <button class="btn btn-sm btn-danger eliminar-plantilla-btn" data-id="${plantilla.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    
    // Actualizar controles de paginación
    updatePaginationControls('plantillasPagination', page, pagination.totalPages, 'plantillas');
    
    // Agregar event listeners
    addPlantillasEventListeners();
}

// Agregar event listeners a los botones de plantillas
function addPlantillasEventListeners() {
    // Botón usar plantilla
    document.querySelectorAll('.usar-plantilla-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const plantillaId = e.currentTarget.getAttribute('data-id');
            usarPlantilla(plantillaId);
        });
    });
    
    // Botón editar plantilla
    document.querySelectorAll('.editar-plantilla-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const plantillaId = e.currentTarget.getAttribute('data-id');
            editarPlantilla(plantillaId);
        });
    });
    
    // Botón eliminar plantilla
    document.querySelectorAll('.eliminar-plantilla-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const plantillaId = e.currentTarget.getAttribute('data-id');
            eliminarPlantilla(plantillaId);
        });
    });
}

// Usar plantilla en el editor
function usarPlantilla(plantillaId) {
    const plantillas = getPlantillas();
    const plantilla = plantillas.find(p => p.id === parseInt(plantillaId));
    
    if (plantilla) {
        // Cambiar a la sección del editor
        showSection('editor-certificados');
        
        // Cargar la plantilla en el editor
        setTimeout(() => {
            cargarPlantillaEnEditor(plantilla);
        }, 100);
    }
}

// Editar plantilla
function editarPlantilla(plantillaId) {
    // Similar a usarPlantilla pero en modo edición
    usarPlantilla(plantillaId);
}

// Eliminar plantilla
function eliminarPlantilla(plantillaId) {
    const plantillas = getPlantillas();
    const plantilla = plantillas.find(p => p.id === parseInt(plantillaId));
    
    if (!plantilla) return;
    
    confirmationTitle.textContent = 'Eliminar Plantilla';
    confirmationMessage.textContent = `¿Está seguro de que desea eliminar la plantilla "${plantilla.nombre}"? Esta acción no se puede deshacer.`;
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        const filteredPlantillas = plantillas.filter(p => p.id !== parseInt(plantillaId));
        savePlantillas(filteredPlantillas);
        confirmationModal.style.display = 'none';
        showToast('Plantilla eliminada correctamente', 'success');
        loadPlantillasTable();
    };
}

// Alternar entre vista de cuadrícula y lista
function toggleVistaPlantillas() {
    const vistaCuadricula = document.getElementById('vistaCuadriculaPlantillas');
    const vistaLista = document.getElementById('vistaListaPlantillas');
    const toggleBtn = document.getElementById('toggleVistaPlantillasBtn');
    
    if (vistaActualPlantillas === 'cuadricula') {
        vistaCuadricula.style.display = 'none';
        vistaLista.style.display = 'block';
        vistaActualPlantillas = 'lista';
        toggleBtn.innerHTML = '<i class="fas fa-th"></i> Vista Cuadrícula';
    } else {
        vistaCuadricula.style.display = 'block';
        vistaLista.style.display = 'none';
        vistaActualPlantillas = 'cuadricula';
        toggleBtn.innerHTML = '<i class="fas fa-list"></i> Vista Lista';
    }
    
    loadPlantillasTable(currentPlantillasPage);
}

// Nueva plantilla
function nuevaPlantilla() {
    // Cambiar a la sección del editor
    showSection('editor-certificados');
    
    // Limpiar el editor para nueva plantilla
    setTimeout(() => {
        limpiarEditor();
    }, 100);
}

// Actualizar controles de paginación
function updatePaginationControls(containerId, currentPage, totalPages, section) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    const paginationHTML = createPaginationControls(currentPage, totalPages, section);
    container.innerHTML = paginationHTML;
    
    // Agregar event listeners a los botones de paginación
    setTimeout(() => {
        document.querySelectorAll('.pagination-btn').forEach(btn => {
            btn.addEventListener('click', handlePaginationClick);
        });
    }, 100);
}

// Inicializar event listeners del módulo
document.addEventListener('DOMContentLoaded', function() {
    // Botón toggle vista
    const toggleVistaBtn = document.getElementById('toggleVistaPlantillasBtn');
    if (toggleVistaBtn) {
        toggleVistaBtn.addEventListener('click', toggleVistaPlantillas);
    }
    
    // Botón nueva plantilla
    const addPlantillaBtn = document.getElementById('addPlantillaBtn');
    if (addPlantillaBtn) {
        addPlantillaBtn.addEventListener('click', nuevaPlantilla);
    }
    
    // Búsqueda de plantillas
    const searchPlantillas = document.getElementById('searchPlantillas');
    if (searchPlantillas) {
        searchPlantillas.addEventListener('input', () => {
            currentPlantillasPage = 1;
            loadPlantillasTable(1);
        });
    }
});
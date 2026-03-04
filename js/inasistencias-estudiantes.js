// js/inasistencias-estudiantes.js

// Variables globales para la nueva sección de inasistencias
let currentInasistenciasEstudiantesPage = 1;
let filteredInasistenciasEstudiantes = [];

// Inicializar la nueva sección de inasistencias
function initializeInasistenciasEstudiantes() {
    // Verificar si ya existen inasistencias de estudiantes en el almacenamiento local
    const inasistenciasEstudiantes = getInasistenciasEstudiantes();
    
    // Si no hay inasistencias, crear algunas de ejemplo
    if (inasistenciasEstudiantes.length === 0) {
        const defaultInasistenciasEstudiantes = [
            {
                id: 1,
                cursoId: 1,
                unidadId: 1,
                estudianteId: 1,
                fecha: '2023-10-05',
                asistio: false,
                justificacion: 'Enfermedad'
            },
            {
                id: 2,
                cursoId: 1,
                unidadId: 2,
                estudianteId: 2,
                fecha: '2023-10-10',
                asistio: true,
                justificacion: ''
            },
            {
                id: 3,
                cursoId: 2,
                unidadId: 3,
                estudianteId: 3,
                fecha: '2023-10-15',
                asistio: false,
                justificacion: 'Problemas de transporte'
            }
        ];
        
        localStorage.setItem('inventory_inasistencias_estudiantes', encryptData(JSON.stringify(defaultInasistenciasEstudiantes)));
    }
    
    // Cargar tabla de inasistencias de estudiantes
    loadInasistenciasEstudiantesTable(1);
}

// Obtener inasistencias de estudiantes
function getInasistenciasEstudiantes() {
    const encryptedInasistencias = localStorage.getItem('inventory_inasistencias_estudiantes');
    if (encryptedInasistencias) {
        try {
            const decryptedInasistencias = decryptData(encryptedInasistencias);
            return JSON.parse(decryptedInasistencias);
        } catch (e) {
            console.error('Error parsing inasistencias estudiantes:', e);
            return [];
        }
    }
    return [];
}

// Guardar inasistencias de estudiantes
function saveInasistenciasEstudiantes(inasistencias) {
    localStorage.setItem('inventory_inasistencias_estudiantes', encryptData(JSON.stringify(inasistencias)));
}

// Cargar tabla de inasistencias de estudiantes
function loadInasistenciasEstudiantesTable(page = 1) {
    currentInasistenciasEstudiantesPage = page;
    const inasistencias = getInasistenciasEstudiantes();
    const cursos = getCursos();
    const estudiantes = getEstudiantes();
    const searchText = document.getElementById('searchInasistenciasEstudiantes') ? document.getElementById('searchInasistenciasEstudiantes').value.toLowerCase() : '';
    
    // Filtrar inasistencias si hay texto de búsqueda
    filteredInasistenciasEstudiantes = filterData(inasistencias, searchText, 'inasistenciasEstudiantes');
    
    // Paginar resultados
    const pagination = paginateArray(filteredInasistenciasEstudiantes, page, ITEMS_PER_PAGE);
    const paginatedInasistencias = pagination.items;
    
    const tableBody = document.getElementById('inasistenciasEstudiantesTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    // Eliminar controles de paginación existentes
    document.querySelectorAll('.pagination-controls').forEach(el => {
        if (el.closest('#inasistencias-estudiantes')) {
            el.remove();
        }
    });
    
    if (paginatedInasistencias.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" style="text-align: center;">No hay registros de asistencia</td></tr>';
        return;
    }
    
    paginatedInasistencias.forEach(inasistencia => {
        const tr = document.createElement('tr');
        
        // Obtener información del curso, unidad y estudiante
        const curso = cursos.find(c => c.id === inasistencia.cursoId);
        const estudiante = estudiantes.find(e => e.id === inasistencia.estudianteId);
        
        let unidadNombre = 'Unidad no encontrada';
        if (curso && curso.unidades) {
            const unidad = curso.unidades.find(u => u.id === inasistencia.unidadId);
            unidadNombre = unidad ? unidad.nombre : 'Unidad no encontrada';
        }
        
        const cursoNombre = curso ? curso.nombre : 'Curso no encontrado';
        const estudianteNombre = estudiante ? estudiante.nombre : 'Estudiante no encontrado';
        
        tr.innerHTML = `
            <td>${cursoNombre}</td>
            <td>${unidadNombre}</td>
            <td>${estudianteNombre}</td>
            <td>${inasistencia.fecha}</td>
            <td>
                <span class="payment-status ${inasistencia.asistio ? 'status-paid' : 'status-pending'}">
                    ${inasistencia.asistio ? 'Asistió' : 'No Asistió'}
                </span>
            </td>
            <td>${inasistencia.justificacion || '-'}</td>
            <td>
                <button class="btn btn-sm btn-primary edit-inasistencia-estudiante" data-id="${inasistencia.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm btn-success toggle-asistencia" data-id="${inasistencia.id}" data-asistio="${inasistencia.asistio}">
                    <i class="fas ${inasistencia.asistio ? 'fa-times' : 'fa-check'}"></i> ${inasistencia.asistio ? 'No Asistió' : 'Asistió'}
                </button>
                <button class="btn btn-sm btn-danger delete-inasistencia-estudiante" data-id="${inasistencia.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        
        tableBody.appendChild(tr);
    });
    
    // Agregar controles de paginación
    if (pagination.totalPages > 1) {
        const paginationControls = createPaginationControls(page, pagination.totalPages, 'inasistenciasEstudiantes');
        tableBody.parentNode.insertAdjacentHTML('afterend', paginationControls);
        
        // Agregar event listeners a los botones de paginación
        setTimeout(() => {
            document.querySelectorAll('.pagination-btn').forEach(btn => {
                if (btn.getAttribute('data-section') === 'inasistenciasEstudiantes') {
                    btn.addEventListener('click', handlePaginationClick);
                }
            });
        }, 100);
    }
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.edit-inasistencia-estudiante').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const inasistenciaId = e.currentTarget.getAttribute('data-id');
            editInasistenciaEstudiante(inasistenciaId);
        });
    });
    
    document.querySelectorAll('.toggle-asistencia').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const inasistenciaId = e.currentTarget.getAttribute('data-id');
            const asistioActual = e.currentTarget.getAttribute('data-asistio') === 'true';
            toggleAsistenciaEstudiante(inasistenciaId, asistioActual);
        });
    });
    
    document.querySelectorAll('.delete-inasistencia-estudiante').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const inasistenciaId = e.currentTarget.getAttribute('data-id');
            deleteInasistenciaEstudiante(inasistenciaId);
        });
    });
}

// Función para cambiar rápidamente el estado de asistencia
function toggleAsistenciaEstudiante(id, asistioActual) {
    const inasistencias = getInasistenciasEstudiantes();
    const inasistenciaIndex = inasistencias.findIndex(i => i.id === parseInt(id));
    
    if (inasistenciaIndex === -1) return;
    
    // Cambiar el estado de asistencia
    inasistencias[inasistenciaIndex].asistio = !asistioActual;
    
    // Si cambia a "Asistió", limpiar la justificación
    if (!asistioActual) {
        inasistencias[inasistenciaIndex].justificacion = '';
    }
    
    saveInasistenciasEstudiantes(inasistencias);
    showToast(`Asistencia actualizada a: ${!asistioActual ? 'Asistió' : 'No Asistió'}`, 'success');
    
    // Recargar la tabla
    loadInasistenciasEstudiantesTable(currentInasistenciasEstudiantesPage);
    
    // Actualizar vista jerárquica si está visible
    const vistaJerarquica = document.getElementById('vistaJerarquicaInasistencias');
    if (vistaJerarquica && vistaJerarquica.style.display !== 'none') {
        recargarUnidadEspecifica(inasistencias[inasistenciaIndex].cursoId, inasistencias[inasistenciaIndex].unidadId);
    }
}

// Agregar nueva inasistencia de estudiante - MOSTRAR TODOS LOS CAMPOS
function addNewInasistenciaEstudiante() {
    const modal = document.getElementById('inasistenciaEstudianteModal');
    const modalTitle = document.getElementById('inasistenciaEstudianteModalTitle');
    
    if (!modal || !modalTitle) return;
    
    modalTitle.textContent = 'Registrar Asistencia';
    document.getElementById('inasistenciaEstudianteForm').reset();
    document.getElementById('inasistenciaEstudianteId').value = '';
    modal.style.display = 'block';
    
    // MOSTRAR TODOS LOS CAMPOS PARA NUEVO REGISTRO
    document.getElementById('inasistenciaEstudianteCurso').closest('.form-group').style.display = 'block';
    document.getElementById('inasistenciaEstudianteUnidad').closest('.form-group').style.display = 'block';
    document.getElementById('inasistenciaEstudianteEstudiante').closest('.form-group').style.display = 'block';
    document.getElementById('inasistenciaEstudianteAsistio').closest('.form-group').style.display = 'block';
    document.getElementById('inasistenciaEstudianteFecha').closest('.form-group').style.display = 'block';
    document.getElementById('inasistenciaEstudianteJustificacion').closest('.form-group').style.display = 'block';
    
    // OCULTAR información de solo lectura para nuevo registro
    const infoElement = document.getElementById('inasistenciaEstudianteInfo');
    if (infoElement) {
        infoElement.style.display = 'none';
    }
    
    const alertElement = document.getElementById('inasistenciaEstudianteAlert');
    if (alertElement) alertElement.style.display = 'none';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });
    
    // Cargar selectores
    loadCursosSelectorInasistencias();
    loadEstudiantesSelectorInasistencias(); // Sin filtro inicial
}

// Editar inasistencia de estudiante - SOLO JUSTIFICACIÓN Y FECHA
function editInasistenciaEstudiante(id) {
    const inasistencias = getInasistenciasEstudiantes();
    const inasistencia = inasistencias.find(i => i.id === parseInt(id));
    
    if (!inasistencia) return;
    
    const modal = document.getElementById('inasistenciaEstudianteModal');
    const modalTitle = document.getElementById('inasistenciaEstudianteModalTitle');
    
    if (!modal || !modalTitle) return;
    
    modalTitle.textContent = 'Editar Asistencia';
    document.getElementById('inasistenciaEstudianteId').value = inasistencia.id;
    document.getElementById('inasistenciaEstudianteFecha').value = inasistencia.fecha;
    document.getElementById('inasistenciaEstudianteJustificacion').value = inasistencia.justificacion || '';
    
    // OCULTAR campos que no se pueden editar
    document.getElementById('inasistenciaEstudianteCurso').closest('.form-group').style.display = 'none';
    document.getElementById('inasistenciaEstudianteUnidad').closest('.form-group').style.display = 'none';
    document.getElementById('inasistenciaEstudianteEstudiante').closest('.form-group').style.display = 'none';
    document.getElementById('inasistenciaEstudianteAsistio').closest('.form-group').style.display = 'none';
    
    // MOSTRAR solo fecha y justificación
    document.getElementById('inasistenciaEstudianteFecha').closest('.form-group').style.display = 'block';
    document.getElementById('inasistenciaEstudianteJustificacion').closest('.form-group').style.display = 'block';
    
    // Mostrar información de solo lectura
    const cursos = getCursos();
    const estudiantes = getEstudiantes();
    const curso = cursos.find(c => c.id === inasistencia.cursoId);
    const estudiante = estudiantes.find(e => e.id === inasistencia.estudianteId);
    let unidadNombre = 'Unidad no encontrada';
    if (curso && curso.unidades) {
        const unidad = curso.unidades.find(u => u.id === inasistencia.unidadId);
        unidadNombre = unidad ? unidad.nombre : 'Unidad no encontrada';
    }
    
    // Crear o actualizar elemento de información de solo lectura
    let infoElement = document.getElementById('inasistenciaEstudianteInfo');
    if (!infoElement) {
        infoElement = document.createElement('div');
        infoElement.id = 'inasistenciaEstudianteInfo';
        infoElement.className = 'form-group readonly-info';
        infoElement.innerHTML = `
            <label>Información del Registro</label>
            <div class="readonly-info-content">
                <p><strong>Curso:</strong> <span id="infoCurso">${curso ? curso.nombre : 'Curso no encontrado'}</span></p>
                <p><strong>Unidad:</strong> <span id="infoUnidad">${unidadNombre}</span></p>
                <p><strong>Estudiante:</strong> <span id="infoEstudiante">${estudiante ? estudiante.nombre : 'Estudiante no encontrado'}</span></p>
                <p><strong>Asistió:</strong> <span class="payment-status ${inasistencia.asistio ? 'status-paid' : 'status-pending'}">${inasistencia.asistio ? 'Asistió' : 'No Asistió'}</span></p>
            </div>
        `;
        // Insertar después del título del modal
        const modalTitle = document.getElementById('inasistenciaEstudianteModalTitle');
        modalTitle.parentNode.insertBefore(infoElement, modalTitle.nextSibling);
    } else {
        document.getElementById('infoCurso').textContent = curso ? curso.nombre : 'Curso no encontrado';
        document.getElementById('infoUnidad').textContent = unidadNombre;
        document.getElementById('infoEstudiante').textContent = estudiante ? estudiante.nombre : 'Estudiante no encontrado';
        const statusElement = infoElement.querySelector('.payment-status');
        statusElement.textContent = inasistencia.asistio ? 'Asistió' : 'No Asistió';
        statusElement.className = `payment-status ${inasistencia.asistio ? 'status-paid' : 'status-pending'}`;
    }
    
    infoElement.style.display = 'block';
    
    modal.style.display = 'block';
    
    const alertElement = document.getElementById('inasistenciaEstudianteAlert');
    if (alertElement) alertElement.style.display = 'none';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });
}

// Eliminar inasistencia de estudiante
function deleteInasistenciaEstudiante(id) {
    const inasistencias = getInasistenciasEstudiantes();
    const inasistencia = inasistencias.find(i => i.id === parseInt(id));
    
    if (!inasistencia) return;
    
    confirmationTitle.textContent = 'Eliminar Registro de Asistencia';
    confirmationMessage.textContent = '¿Está seguro de que desea eliminar este registro de asistencia? Esta acción no se puede deshacer.';
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        const filteredInasistencias = inasistencias.filter(i => i.id !== parseInt(id));
        saveInasistenciasEstudiantes(filteredInasistencias);
        confirmationModal.style.display = 'none';
        showToast('Registro de asistencia eliminado correctamente', 'success');
        loadInasistenciasEstudiantesTable();
    };
}

// Guardar inasistencia de estudiante
function saveInasistenciaEstudiante(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validateInasistenciaEstudianteForm()) {
        return;
    }
    
    const inasistencias = getInasistenciasEstudiantes();
    const id = document.getElementById('inasistenciaEstudianteId').value ? parseInt(document.getElementById('inasistenciaEstudianteId').value) : null;
    const fecha = document.getElementById('inasistenciaEstudianteFecha').value;
    const justificacion = document.getElementById('inasistenciaEstudianteJustificacion').value.trim();
    
    if (id) {
        // Editar inasistencia existente - SOLO FECHA Y JUSTIFICACIÓN
        const inasistenciaIndex = inasistencias.findIndex(i => i.id === id);
        if (inasistenciaIndex !== -1) {
            inasistencias[inasistenciaIndex].fecha = fecha;
            inasistencias[inasistenciaIndex].justificacion = justificacion;
            
            saveInasistenciasEstudiantes(inasistencias);
            showAlert(document.getElementById('inasistenciaEstudianteAlert'), 'Asistencia actualizada correctamente', 'success');
            
            // Recargar tabla después de un breve retraso
            setTimeout(() => {
                document.getElementById('inasistenciaEstudianteModal').style.display = 'none';
                loadInasistenciasEstudiantesTable();
                
                // ACTUALIZAR VISTA JERÁRQUICA SI ESTÁ VISIBLE
                const vistaJerarquica = document.getElementById('vistaJerarquicaInasistencias');
                if (vistaJerarquica && vistaJerarquica.style.display !== 'none') {
                    // Recargar específicamente la unidad que se modificó
                    recargarUnidadEspecifica(inasistencias[inasistenciaIndex].cursoId, inasistencias[inasistenciaIndex].unidadId);
                }
            }, 1500);
        }
    } else {
        // Agregar nueva inasistencia - TODOS LOS CAMPOS
        const cursoId = parseInt(document.getElementById('inasistenciaEstudianteCurso').value);
        const unidadId = parseInt(document.getElementById('inasistenciaEstudianteUnidad').value);
        const estudianteId = parseInt(document.getElementById('inasistenciaEstudianteEstudiante').value);
        const asistio = document.getElementById('inasistenciaEstudianteAsistio').checked;
        
        const newInasistencia = {
            id: Date.now(), // ID único basado en timestamp
            cursoId: cursoId,
            unidadId: unidadId,
            estudianteId: estudianteId,
            fecha: fecha,
            asistio: asistio,
            justificacion: justificacion
        };
        
        inasistencias.push(newInasistencia);
        saveInasistenciasEstudiantes(inasistencias);
        showAlert(document.getElementById('inasistenciaEstudianteAlert'), 'Asistencia registrada correctamente', 'success');
        
        // Recargar tabla después de un breve retraso
        setTimeout(() => {
            document.getElementById('inasistenciaEstudianteModal').style.display = 'none';
            loadInasistenciasEstudiantesTable();
            
            // ACTUALIZAR VISTA JERÁRQUICA SI ESTÁ VISIBLE
            const vistaJerarquica = document.getElementById('vistaJerarquicaInasistencias');
            if (vistaJerarquica && vistaJerarquica.style.display !== 'none') {
                // Recargar específicamente la unidad que se modificó
                recargarUnidadEspecifica(cursoId, unidadId);
            }
        }, 1500);
    }
}

// Validar formulario de inasistencia de estudiante
function validateInasistenciaEstudianteForm() {
    let isValid = true;
    
    const id = document.getElementById('inasistenciaEstudianteId').value;
    
    if (!id) {
        // Validación para NUEVO registro - todos los campos
        const cursoId = document.getElementById('inasistenciaEstudianteCurso').value;
        if (!cursoId) {
            showFormError('inasistenciaEstudianteCursoError', 'Debe seleccionar un curso');
            isValid = false;
        } else {
            hideFormError('inasistenciaEstudianteCursoError');
        }
        
        const unidadId = document.getElementById('inasistenciaEstudianteUnidad').value;
        if (!unidadId) {
            showFormError('inasistenciaEstudianteUnidadError', 'Debe seleccionar una unidad');
            isValid = false;
        } else {
            hideFormError('inasistenciaEstudianteUnidadError');
        }
        
        const estudianteId = document.getElementById('inasistenciaEstudianteEstudiante').value;
        if (!estudianteId) {
            showFormError('inasistenciaEstudianteEstudianteError', 'Debe seleccionar un estudiante');
            isValid = false;
        } else {
            hideFormError('inasistenciaEstudianteEstudianteError');
        }
    }
    
    // Validar fecha (siempre obligatoria)
    const fecha = document.getElementById('inasistenciaEstudianteFecha').value;
    if (!fecha) {
        showFormError('inasistenciaEstudianteFechaError', 'La fecha es obligatoria');
        isValid = false;
    } else {
        hideFormError('inasistenciaEstudianteFechaError');
    }
    
    return isValid;
}

// Cargar selector de cursos para inasistencias
function loadCursosSelectorInasistencias(selectedId = null) {
    const cursos = getCursos();
    const selector = document.getElementById('inasistenciaEstudianteCurso');
    
    if (!selector) return;
    
    selector.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Seleccione un curso';
    selector.appendChild(defaultOption);
    
    cursos.forEach(curso => {
        const option = document.createElement('option');
        option.value = curso.id;
        option.textContent = curso.nombre;
        if (selectedId && curso.id === selectedId) {
            option.selected = true;
        }
        selector.appendChild(option);
    });
    
    // Agregar event listener para cargar unidades y estudiantes cuando se selecciona un curso
    selector.addEventListener('change', function() {
        const cursoId = this.value;
        loadUnidadesSelectorInasistencias(cursoId);
        loadEstudiantesSelectorInasistencias(null, cursoId); // Filtrar estudiantes por curso
    });
}

// Cargar selector de unidades para inasistencias
function loadUnidadesSelectorInasistencias(cursoId, selectedId = null) {
    const cursos = getCursos();
    const selector = document.getElementById('inasistenciaEstudianteUnidad');
    
    if (!selector) return;
    
    selector.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Seleccione una unidad';
    selector.appendChild(defaultOption);
    
    if (!cursoId) return;
    
    const curso = cursos.find(c => c.id === parseInt(cursoId));
    if (curso && curso.unidades) {
        curso.unidades.forEach(unidad => {
            const option = document.createElement('option');
            option.value = unidad.id;
            option.textContent = unidad.nombre;
            if (selectedId && unidad.id === selectedId) {
                option.selected = true;
            }
            selector.appendChild(option);
        });
    }
}

// Cargar selector de estudiantes filtrado por curso
function loadEstudiantesSelectorInasistencias(selectedId = null, cursoId = null) {
    const estudiantes = getEstudiantes();
    const selector = document.getElementById('inasistenciaEstudianteEstudiante');
    
    if (!selector) return;
    
    selector.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Seleccione un estudiante';
    selector.appendChild(defaultOption);
    
    // Filtrar estudiantes por curso si se especifica un cursoId
    let estudiantesFiltrados = estudiantes;
    if (cursoId) {
        estudiantesFiltrados = estudiantes.filter(estudiante => estudiante.cursoId === parseInt(cursoId) && estudiante.activo !== false);
    }
    
    if (estudiantesFiltrados.length === 0) {
        const noEstudiantesOption = document.createElement('option');
        noEstudiantesOption.value = '';
        noEstudiantesOption.textContent = cursoId ? 'No hay estudiantes en este curso' : 'No hay estudiantes registrados';
        noEstudiantesOption.disabled = true;
        selector.appendChild(noEstudiantesOption);
        return;
    }
    
    estudiantesFiltrados.forEach(estudiante => {
        const option = document.createElement('option');
        option.value = estudiante.id;
        option.textContent = estudiante.nombre;
        if (selectedId && estudiante.id === selectedId) {
            option.selected = true;
        }
        selector.appendChild(option);
    });
}

// Función para mostrar vista jerárquica de cursos -> unidades -> estudiantes
function loadVistaJerarquicaInasistencias() {
    const container = document.getElementById('vistaJerarquicaInasistencias');
    if (!container) return;
    
    const cursos = getCursos();
    const estudiantes = getEstudiantes();
    const inasistencias = getInasistenciasEstudiantes();
    
    container.innerHTML = '';
    
    if (cursos.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 20px;">No hay cursos registrados</p>';
        return;
    }
    
    cursos.forEach(curso => {
        const cursoCard = document.createElement('div');
        cursoCard.className = 'curso-card';
        cursoCard.innerHTML = `
            <div class="curso-header" data-curso-id="${curso.id}">
                <h4>${curso.nombre}</h4>
                <span class="toggle-icon"><i class="fas fa-chevron-down"></i></span>
            </div>
            <div class="unidades-container" id="unidades-curso-${curso.id}" style="display: none;"></div>
        `;
        
        container.appendChild(cursoCard);
        
        // Agregar event listener para expandir/contraer curso
        const cursoHeader = cursoCard.querySelector('.curso-header');
        cursoHeader.addEventListener('click', function() {
            const cursoId = this.getAttribute('data-curso-id');
            const unidadesContainer = document.getElementById(`unidades-curso-${cursoId}`);
            const toggleIcon = this.querySelector('.toggle-icon i');
            
            if (unidadesContainer.style.display === 'none') {
                unidadesContainer.style.display = 'block';
                toggleIcon.className = 'fas fa-chevron-up';
                loadUnidadesCurso(cursoId);
            } else {
                unidadesContainer.style.display = 'none';
                toggleIcon.className = 'fas fa-chevron-down';
            }
        });
    });
}

// Cargar unidades de un curso específico
function loadUnidadesCurso(cursoId) {
    const container = document.getElementById(`unidades-curso-${cursoId}`);
    if (!container) return;
    
    const cursos = getCursos();
    const curso = cursos.find(c => c.id === parseInt(cursoId));
    
    if (!curso || !curso.unidades || curso.unidades.length === 0) {
        container.innerHTML = '<p style="padding: 10px 20px;">No hay unidades registradas para este curso</p>';
        return;
    }
    
    container.innerHTML = '';
    
    curso.unidades.forEach(unidad => {
        const unidadCard = document.createElement('div');
        unidadCard.className = 'unidad-card';
        unidadCard.innerHTML = `
            <div class="unidad-header" data-unidad-id="${unidad.id}" data-curso-id="${cursoId}">
                <h5>${unidad.nombre}</h5>
                <span class="toggle-icon"><i class="fas fa-chevron-down"></i></span>
            </div>
            <div class="estudiantes-container" id="estudiantes-unidad-${cursoId}-${unidad.id}" style="display: none;"></div>
        `;
        
        container.appendChild(unidadCard);
        
        // Agregar event listener para expandir/contraer unidad
        const unidadHeader = unidadCard.querySelector('.unidad-header');
        unidadHeader.addEventListener('click', function() {
            const unidadId = this.getAttribute('data-unidad-id');
            const cursoId = this.getAttribute('data-curso-id');
            const estudiantesContainer = document.getElementById(`estudiantes-unidad-${cursoId}-${unidadId}`);
            const toggleIcon = this.querySelector('.toggle-icon i');
            
            if (estudiantesContainer.style.display === 'none') {
                estudiantesContainer.style.display = 'block';
                toggleIcon.className = 'fas fa-chevron-up';
                loadEstudiantesUnidad(cursoId, unidadId);
            } else {
                estudiantesContainer.style.display = 'none';
                toggleIcon.className = 'fas fa-chevron-down';
            }
        });
    });
}

// Cargar estudiantes de una unidad específica
function loadEstudiantesUnidad(cursoId, unidadId) {
    const container = document.getElementById(`estudiantes-unidad-${cursoId}-${unidadId}`);
    if (!container) return;
    
    const estudiantes = getEstudiantes();
    const inasistencias = getInasistenciasEstudiantes();
    
    // Filtrar estudiantes inscritos en este curso
    const estudiantesCurso = estudiantes.filter(e => e.cursoId === parseInt(cursoId) && e.activo !== false);
    
    if (estudiantesCurso.length === 0) {
        container.innerHTML = '<p style="padding: 10px 20px;">No hay estudiantes inscritos en este curso</p>';
        return;
    }
    
    container.innerHTML = '';
    
    estudiantesCurso.forEach(estudiante => {
        // Buscar registro de asistencia para este estudiante en esta unidad
        const registroAsistencia = inasistencias.find(i => 
            i.cursoId === parseInt(cursoId) && 
            i.unidadId === parseInt(unidadId) && 
            i.estudianteId === estudiante.id
        );
        
        const estudianteCard = document.createElement('div');
        estudianteCard.className = 'estudiante-card';
        estudianteCard.innerHTML = `
            <div class="estudiante-info">
                <span class="estudiante-nombre">${estudiante.nombre}</span>
                <span class="asistencia-status ${registroAsistencia ? (registroAsistencia.asistio ? 'asistio' : 'no-asistio') : 'sin-registro'}">
                    ${registroAsistencia ? (registroAsistencia.asistio ? 'Asistió' : 'No Asistió') : 'Sin Registro'}
                    ${registroAsistencia && registroAsistencia.fecha ? ` (${registroAsistencia.fecha})` : ''}
                </span>
            </div>
            <div class="estudiante-actions">
                <button class="btn btn-sm btn-success toggle-asistencia-jerarquica" 
                    data-curso-id="${cursoId}" 
                    data-unidad-id="${unidadId}" 
                    data-estudiante-id="${estudiante.id}"
                    data-asistio="${registroAsistencia ? registroAsistencia.asistio : 'false'}">
                    <i class="fas ${registroAsistencia && registroAsistencia.asistio ? 'fa-times' : 'fa-check'}"></i> 
                    ${registroAsistencia && registroAsistencia.asistio ? 'No Asistió' : 'Asistió'}
                </button>
                <button class="btn btn-sm btn-primary editar-justificacion" 
                    data-curso-id="${cursoId}" 
                    data-unidad-id="${unidadId}" 
                    data-estudiante-id="${estudiante.id}"
                    ${!registroAsistencia ? 'disabled' : ''}>
                    <i class="fas fa-edit"></i> Justificación
                </button>
            </div>
        `;
        
        container.appendChild(estudianteCard);
    });
    
    // Agregar event listeners a los botones de toggle asistencia
    document.querySelectorAll('.toggle-asistencia-jerarquica').forEach(btn => {
        btn.addEventListener('click', function() {
            const cursoId = this.getAttribute('data-curso-id');
            const unidadId = this.getAttribute('data-unidad-id');
            const estudianteId = this.getAttribute('data-estudiante-id');
            const asistioActual = this.getAttribute('data-asistio') === 'true';
            
            toggleAsistenciaJerarquica(cursoId, unidadId, estudianteId, asistioActual);
        });
    });
    
    // Agregar event listeners a los botones de editar justificación
    document.querySelectorAll('.editar-justificacion').forEach(btn => {
        btn.addEventListener('click', function() {
            const cursoId = this.getAttribute('data-curso-id');
            const unidadId = this.getAttribute('data-unidad-id');
            const estudianteId = this.getAttribute('data-estudiante-id');
            
            // Buscar registro existente
            const inasistencias = getInasistenciasEstudiantes();
            const registroExistente = inasistencias.find(i => 
                i.cursoId === parseInt(cursoId) && 
                i.unidadId === parseInt(unidadId) && 
                i.estudianteId === parseInt(estudianteId)
            );
            
            if (registroExistente) {
                editInasistenciaEstudiante(registroExistente.id);
            }
        });
    });
}

// Función para cambiar asistencia en vista jerárquica
function toggleAsistenciaJerarquica(cursoId, unidadId, estudianteId, asistioActual) {
    const inasistencias = getInasistenciasEstudiantes();
    
    // Buscar registro existente
    let registroIndex = inasistencias.findIndex(i => 
        i.cursoId === parseInt(cursoId) && 
        i.unidadId === parseInt(unidadId) && 
        i.estudianteId === parseInt(estudianteId)
    );
    
    if (registroIndex === -1) {
        // Crear nuevo registro si no existe
        const nuevoRegistro = {
            id: Date.now(),
            cursoId: parseInt(cursoId),
            unidadId: parseInt(unidadId),
            estudianteId: parseInt(estudianteId),
            fecha: new Date().toISOString().split('T')[0],
            asistio: true, // Por defecto marcar como asistió
            justificacion: ''
        };
        inasistencias.push(nuevoRegistro);
        registroIndex = inasistencias.length - 1;
    } else {
        // Cambiar estado de asistencia
        inasistencias[registroIndex].asistio = !asistioActual;
        
        // Si cambia a "Asistió", limpiar la justificación
        if (!asistioActual) {
            inasistencias[registroIndex].justificacion = '';
        }
    }
    
    saveInasistenciasEstudiantes(inasistencias);
    showToast(`Asistencia actualizada a: ${!asistioActual ? 'Asistió' : 'No Asistió'}`, 'success');
    
    // Recargar la unidad específica
    recargarUnidadEspecifica(cursoId, unidadId);
    
    // Recargar tabla si está visible
    const tablaContainer = document.getElementById('inasistencias-estudiantes');
    if (tablaContainer && tablaContainer.style.display !== 'none') {
        loadInasistenciasEstudiantesTable(currentInasistenciasEstudiantesPage);
    }
}

// Función para recargar una unidad específica
function recargarUnidadEspecifica(cursoId, unidadId) {
    const estudiantesContainer = document.getElementById(`estudiantes-unidad-${cursoId}-${unidadId}`);
    if (estudiantesContainer && estudiantesContainer.style.display !== 'none') {
        loadEstudiantesUnidad(cursoId, unidadId);
    }
}

// Función para resetear el formulario cuando se cierra el modal
function resetInasistenciaEstudianteForm() {
    const form = document.getElementById('inasistenciaEstudianteForm');
    if (form) {
        form.reset();
    }
    
    // Mostrar todos los campos nuevamente para próximos usos
    document.querySelectorAll('#inasistenciaEstudianteModal .form-group').forEach(el => {
        el.style.display = 'block';
    });
    
    // Ocultar información de solo lectura
    const infoElement = document.getElementById('inasistenciaEstudianteInfo');
    if (infoElement) {
        infoElement.style.display = 'none';
    }
}
// Variables globales para calificaciones
let currentCalificacionesPage = 1;
let filteredCalificaciones = [];

// Elementos del DOM para calificaciones
const addCalificacionBtn = document.getElementById('addCalificacionBtn');
const searchCalificaciones = document.getElementById('searchCalificaciones');
const calificacionesTableBody = document.getElementById('calificacionesTableBody');
const generarReporteBtn = document.getElementById('generarReporteBtn');

// Modal para agregar/editar calificaciones
const calificacionModal = document.createElement('div');
calificacionModal.id = 'calificacionModal';
calificacionModal.className = 'modal';
calificacionModal.innerHTML = `
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="calificacionModalTitle">Agregar Nueva Calificación</h2>
            <span class="close">&times;</span>
        </div>
        <div id="calificacionAlert" class="alert" style="display: none;"></div>
        <form id="calificacionForm">
            <input type="hidden" id="calificacionId">
            <div class="form-row">
                <div class="form-group">
                    <label for="calificacionCurso">Curso *</label>
                    <select id="calificacionCurso" class="form-control" required>
                        <!-- Los cursos se cargarán dinámicamente -->
                    </select>
                    <div class="error-message" id="calificacionCursoError"></div>
                </div>
                <div class="form-group">
                    <label for="calificacionEstudiante">Estudiante *</label>
                    <select id="calificacionEstudiante" class="form-control" required>
                        <option value="">Seleccione un estudiante</option>
                        <!-- Los estudiantes se cargarán dinámicamente -->
                    </select>
                    <div class="error-message" id="calificacionEstudianteError"></div>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="calificacionUnidad">Unidad *</label>
                    <select id="calificacionUnidad" class="form-control" required>
                        <option value="">Seleccione una unidad</option>
                        <!-- Las unidades se cargarán dinámicamente -->
                    </select>
                    <div class="error-message" id="calificacionUnidadError"></div>
                </div>
                <div class="form-group">
                    <label for="calificacionNota">Calificación (0-20) *</label>
                    <input type="number" id="calificacionNota" class="form-control" required min="0" max="20" step="0.01">
                    <div class="error-message" id="calificacionNotaError"></div>
                </div>
            </div>
            <div class="form-group">
                <label for="calificacionObservaciones">Observaciones</label>
                <textarea id="calificacionObservaciones" class="form-control" rows="3"></textarea>
            </div>
            <div style="display: flex; gap: 1rem;">
                <button type="submit" class="btn btn-primary">Guardar</button>
                <button type="button" id="cancelCalificacionBtn" class="btn btn-warning">Cancelar</button>
            </div>
        </form>
    </div>
`;

// Agregar el modal al DOM
document.body.appendChild(calificacionModal);

// Inicializar calificaciones
function initializeCalificaciones() {
    // Verificar si ya existen calificaciones en el almacenamiento local
    const calificaciones = getCalificaciones();
    
    // Si no hay calificaciones, crear algunas de ejemplo
    if (calificaciones.length === 0) {
        const defaultCalificaciones = [
            {
                id: 1,
                estudianteId: 1,
                cursoId: 1,
                unidadId: 1,
                nota: 18.5,
                observaciones: 'Excelente desempeño',
                fecha: '2023-10-10'
            },
            {
                id: 2,
                estudianteId: 1,
                cursoId: 1,
                unidadId: 2,
                nota: 16.0,
                observaciones: 'Buen trabajo',
                fecha: '2023-10-20'
            },
            {
                id: 3,
                estudianteId: 2,
                cursoId: 2,
                unidadId: 1,
                nota: 15.0,
                observaciones: 'Aprobado',
                fecha: '2023-10-15'
            },
            {
                id: 4,
                estudianteId: 3,
                cursoId: 1,
                unidadId: 1,
                nota: 9.5,
                observaciones: 'Necesita mejorar',
                fecha: '2023-10-12'
            }
        ];
        
        localStorage.setItem('inventory_calificaciones', encryptData(JSON.stringify(defaultCalificaciones)));
    }
    
    // Cargar tabla de calificaciones
    loadCalificacionesTable();
}

// Obtener calificaciones del almacenamiento local
function getCalificaciones() {
    const encryptedCalificaciones = localStorage.getItem('inventory_calificaciones');
    if (encryptedCalificaciones) {
        try {
            const decryptedCalificaciones = decryptData(encryptedCalificaciones);
            return JSON.parse(decryptedCalificaciones);
        } catch (e) {
            console.error('Error parsing calificaciones:', e);
            return [];
        }
    }
    return [];
}

// Guardar calificaciones en el almacenamiento local
function saveCalificaciones(calificaciones) {
    localStorage.setItem('inventory_calificaciones', encryptData(JSON.stringify(calificaciones)));
}

// Configurar event listeners para calificaciones
function setupCalificacionesEventListeners() {
    // Calificaciones
    addCalificacionBtn.addEventListener('click', addNewCalificacion);
    searchCalificaciones.addEventListener('input', () => {
        currentCalificacionesPage = 1;
        loadCalificacionesTable(1);
    });
    
    // Formulario de calificaciones
    const calificacionForm = document.getElementById('calificacionForm');
    calificacionForm.addEventListener('submit', saveCalificacion);
    
    // Botón cancelar
    document.getElementById('cancelCalificacionBtn').addEventListener('click', () => {
        calificacionModal.style.display = 'none';
    });
    
    // Cerrar modal al hacer clic en la X
    calificacionModal.querySelector('.close').addEventListener('click', () => {
        calificacionModal.style.display = 'none';
    });
    
    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', (event) => {
        if (event.target === calificacionModal) {
            calificacionModal.style.display = 'none';
        }
    });
    
    // Cargar estudiantes cuando se selecciona un curso
    document.getElementById('calificacionCurso').addEventListener('change', loadEstudiantesPorCursoCalificaciones);
    
    // Cargar unidades cuando se selecciona un curso
    document.getElementById('calificacionCurso').addEventListener('change', loadUnidadesPorCurso);
    
    // Generar reporte
    generarReporteBtn.addEventListener('click', generarReporteCalificaciones);
}

// Agregar nueva calificación
function addNewCalificacion() {
    document.getElementById('calificacionModalTitle').textContent = 'Agregar Nueva Calificación';
    document.getElementById('calificacionForm').reset();
    document.getElementById('calificacionId').value = '';
    calificacionModal.style.display = 'block';
    document.getElementById('calificacionAlert').style.display = 'none';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        if (el.closest('#calificacionModal')) {
            el.style.display = 'none';
        }
    });
    document.querySelectorAll('.form-control').forEach(el => {
        if (el.closest('#calificacionModal')) {
            el.classList.remove('error');
        }
    });
    
    // Cargar cursos en el selector
    loadCursosSelectorCalificaciones();
    
    // Limpiar selectores de estudiantes y unidades
    document.getElementById('calificacionEstudiante').innerHTML = '<option value="">Seleccione un estudiante</option>';
    document.getElementById('calificacionUnidad').innerHTML = '<option value="">Seleccione una unidad</option>';
}

// Editar calificación existente
function editCalificacion(id) {
    const calificaciones = getCalificaciones();
    const calificacion = calificaciones.find(c => c.id === parseInt(id));
    
    if (calificacion) {
        document.getElementById('calificacionModalTitle').textContent = 'Editar Calificación';
        document.getElementById('calificacionId').value = calificacion.id;
        
        // Cargar cursos y seleccionar el curso actual
        loadCursosSelectorCalificaciones(calificacion.cursoId);
        
        // Cargar estudiantes y seleccionar el estudiante actual
        setTimeout(() => {
            loadEstudiantesPorCursoCalificaciones(calificacion.estudianteId);
        }, 100);
        
        // Cargar unidades y seleccionar la unidad actual
        setTimeout(() => {
            loadUnidadesPorCurso(calificacion.unidadId);
        }, 200);
        
        // Establecer los demás valores
        setTimeout(() => {
            document.getElementById('calificacionNota').value = calificacion.nota;
            document.getElementById('calificacionObservaciones').value = calificacion.observaciones || '';
        }, 300);
        
        calificacionModal.style.display = 'block';
        document.getElementById('calificacionAlert').style.display = 'none';
        
        // Limpiar mensajes de error
        document.querySelectorAll('.error-message').forEach(el => {
            if (el.closest('#calificacionModal')) {
                el.style.display = 'none';
            }
        });
        document.querySelectorAll('.form-control').forEach(el => {
            if (el.closest('#calificacionModal')) {
                el.classList.remove('error');
            }
        });
    }
}

// Eliminar calificación
function deleteCalificacion(id) {
    const calificaciones = getCalificaciones();
    const calificacion = calificaciones.find(c => c.id === parseInt(id));
    
    if (!calificacion) return;
    
    confirmationTitle.textContent = 'Eliminar Calificación';
    confirmationMessage.textContent = '¿Está seguro de que desea eliminar esta calificación? Esta acción no se puede deshacer.';
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        const filteredCalificaciones = calificaciones.filter(c => c.id !== parseInt(id));
        saveCalificaciones(filteredCalificaciones);
        confirmationModal.style.display = 'none';
        showToast('Calificación eliminada correctamente', 'success');
        loadCalificacionesTable();
    };
}

// Guardar calificación (nueva o editada)
function saveCalificacion(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validateCalificacionForm()) {
        return;
    }
    
    const calificaciones = getCalificaciones();
    const id = document.getElementById('calificacionId').value ? parseInt(document.getElementById('calificacionId').value) : null;
    const estudianteId = parseInt(document.getElementById('calificacionEstudiante').value);
    const cursoId = parseInt(document.getElementById('calificacionCurso').value);
    const unidadId = parseInt(document.getElementById('calificacionUnidad').value);
    const nota = parseFloat(document.getElementById('calificacionNota').value);
    const observaciones = document.getElementById('calificacionObservaciones').value.trim();
    
    // Verificar si ya existe una calificación para este estudiante, curso y unidad
    const existingCalificacion = calificaciones.find(c => 
        c.estudianteId === estudianteId && 
        c.cursoId === cursoId && 
        c.unidadId === unidadId && 
        c.id !== id
    );
    
    if (existingCalificacion) {
        showFormError('calificacionUnidadError', 'Ya existe una calificación para este estudiante en esta unidad');
        return;
    }
    
    if (id) {
        // Editar calificación existente
        const calificacionIndex = calificaciones.findIndex(c => c.id === id);
        if (calificacionIndex !== -1) {
            calificaciones[calificacionIndex].estudianteId = estudianteId;
            calificaciones[calificacionIndex].cursoId = cursoId;
            calificaciones[calificacionIndex].unidadId = unidadId;
            calificaciones[calificacionIndex].nota = nota;
            calificaciones[calificacionIndex].observaciones = observaciones;
            
            saveCalificaciones(calificaciones);
            showAlert(document.getElementById('calificacionAlert'), 'Calificación actualizada correctamente', 'success');
            
            // Recargar tabla de calificaciones después de un breve retraso
            setTimeout(() => {
                calificacionModal.style.display = 'none';
                loadCalificacionesTable();
            }, 1500);
        }
    } else {
        // Agregar nueva calificación
        const newCalificacion = {
            id: Date.now(), // ID único basado en timestamp
            estudianteId: estudianteId,
            cursoId: cursoId,
            unidadId: unidadId,
            nota: nota,
            observaciones: observaciones,
            fecha: new Date().toISOString().split('T')[0] // Fecha actual
        };
        
        calificaciones.push(newCalificacion);
        saveCalificaciones(calificaciones);
        showAlert(document.getElementById('calificacionAlert'), 'Calificación agregada correctamente', 'success');
        
        // Recargar tabla de calificaciones después de un breve retraso
        setTimeout(() => {
            calificacionModal.style.display = 'none';
            loadCalificacionesTable();
        }, 1500);
    }
}

// Validar formulario de calificación
function validateCalificacionForm() {
    let isValid = true;
    
    // Validar curso
    const cursoId = document.getElementById('calificacionCurso').value;
    if (!cursoId) {
        showFormError('calificacionCursoError', 'Debe seleccionar un curso');
        isValid = false;
    } else {
        hideFormError('calificacionCursoError');
    }
    
    // Validar estudiante
    const estudianteId = document.getElementById('calificacionEstudiante').value;
    if (!estudianteId) {
        showFormError('estudianteCedulaError', 'Debe seleccionar un estudiante');
        isValid = false;
    } else {
        hideFormError('estudianteCedulaError');
    }
    
    // Validar unidad
    const unidadId = document.getElementById('calificacionUnidad').value;
    if (!unidadId) {
        showFormError('calificacionUnidadError', 'Debe seleccionar una unidad');
        isValid = false;
    } else {
        hideFormError('calificacionUnidadError');
    }
    
    // Validar nota
    const nota = document.getElementById('calificacionNota').value;
    if (!nota || nota < 0 || nota > 20) {
        showFormError('calificacionNotaError', 'La calificación debe estar entre 0 y 20');
        isValid = false;
    } else {
        hideFormError('calificacionNotaError');
    }
    
    return isValid;
}

// Cargar cursos en el selector de calificaciones
function loadCursosSelectorCalificaciones(selectedId = null) {
    const cursos = getCursos();
    const calificacionCurso = document.getElementById('calificacionCurso');
    calificacionCurso.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Seleccione un curso';
    calificacionCurso.appendChild(defaultOption);
    
    cursos.forEach(curso => {
        const option = document.createElement('option');
        option.value = curso.id;
        option.textContent = curso.nombre;
        if (selectedId && curso.id === selectedId) {
            option.selected = true;
        }
        calificacionCurso.appendChild(option);
    });
}

// Cargar estudiantes por curso para calificaciones
function loadEstudiantesPorCursoCalificaciones(selectedId = null) {
    const cursoId = document.getElementById('calificacionCurso').value;
    const estudiantes = getEstudiantes();
    const calificacionEstudiante = document.getElementById('calificacionEstudiante');
    
    // Limpiar selector
    calificacionEstudiante.innerHTML = '<option value="">Seleccione un estudiante</option>';
    
    if (!cursoId) return;
    
    // Filtrar estudiantes por curso
    const estudiantesFiltrados = estudiantes.filter(e => e.cursoId === parseInt(cursoId) && e.activo);
    
    estudiantesFiltrados.forEach(estudiante => {
        const option = document.createElement('option');
        option.value = estudiante.id;
        option.textContent = estudiante.nombre;
        if (selectedId && estudiante.id === selectedId) {
            option.selected = true;
        }
        calificacionEstudiante.appendChild(option);
    });
}

// Cargar unidades por curso
function loadUnidadesPorCurso(selectedId = null) {
    const cursoId = document.getElementById('calificacionCurso').value;
    const cursos = getCursos();
    const calificacionUnidad = document.getElementById('calificacionUnidad');
    
    // Limpiar selector
    calificacionUnidad.innerHTML = '<option value="">Seleccione una unidad</option>';
    
    if (!cursoId) return;
    
    // Obtener el curso seleccionado
    const curso = cursos.find(c => c.id === parseInt(cursoId));
    
    if (curso && curso.unidades) {
        curso.unidades.forEach(unidad => {
            const option = document.createElement('option');
            option.value = unidad.id;
            option.textContent = unidad.nombre;
            if (selectedId && unidad.id === selectedId) {
                option.selected = true;
            }
            calificacionUnidad.appendChild(option);
        });
    }
}

// Cargar tabla de calificaciones
function loadCalificacionesTable(page = 1) {
    currentCalificacionesPage = page;
    const calificaciones = getCalificaciones();
    const estudiantes = getEstudiantes();
    const cursos = getCursos();
    const searchText = searchCalificaciones.value.toLowerCase();
    
    // Filtrar calificaciones si hay texto de búsqueda
    filteredCalificaciones = filterData(calificaciones, searchText, 'calificaciones');
    
    // Paginar resultados
    const pagination = paginateArray(filteredCalificaciones, page, ITEMS_PER_PAGE);
    const paginatedCalificaciones = pagination.items;
    
    calificacionesTableBody.innerHTML = '';
    
    // Eliminar controles de paginación existentes
    document.querySelectorAll('.pagination-controls').forEach(el => {
        if (el.closest('#calificaciones')) {
            el.remove();
        }
    });
    
    if (paginatedCalificaciones.length === 0) {
        calificacionesTableBody.innerHTML = '<tr><td colspan="8" style="text-align: center;">No hay calificaciones registradas</td></tr>';
        return;
    }
    
    // Calcular promedios por estudiante y curso
    const promedios = calcularPromedios(calificaciones);
    
    paginatedCalificaciones.forEach(calificacion => {
        const tr = document.createElement('tr');
        
        const estudiante = estudiantes.find(e => e.id === calificacion.estudianteId);
        const curso = cursos.find(c => c.id === calificacion.cursoId);
        
        const estudianteNombre = estudiante ? estudiante.nombre : 'Estudiante no encontrado';
        const cursoNombre = curso ? curso.nombre : 'Curso no encontrado';
        
        // Obtener nombre de la unidad
        let unidadNombre = 'Unidad no encontrada';
        if (curso && curso.unidades) {
            const unidad = curso.unidades.find(u => u.id === calificacion.unidadId);
            if (unidad) {
                unidadNombre = unidad.nombre;
            }
        }
        
        // Obtener promedio del estudiante en el curso
        const promedioKey = `${calificacion.estudianteId}-${calificacion.cursoId}`;
        const promedio = promedios[promedioKey] || 0;
        
        // Determinar estado (aprobado/reprobado)
        const estado = promedio >= 10 ? 'Aprobado' : 'Reprobado';
        const estadoClass = promedio >= 10 ? 'status-aprobado' : 'status-reprobado';
        
        tr.innerHTML = `
            <td>${estudianteNombre}</td>
            <td>${cursoNombre}</td>
            <td>${unidadNombre}</td>
            <td class="calificacion-cell">${calificacion.nota.toFixed(2)}</td>
            <td class="promedio-cell">${promedio.toFixed(2)}</td>
            <td><span class="${estadoClass}">${estado}</span></td>
            <td>
                <button class="btn btn-sm btn-primary edit-calificacion" data-id="${calificacion.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm btn-danger delete-calificacion" data-id="${calificacion.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        
        calificacionesTableBody.appendChild(tr);
    });
    
    // Agregar controles de paginación
    if (pagination.totalPages > 1) {
        const paginationControls = createPaginationControls(page, pagination.totalPages, 'calificaciones');
        calificacionesTableBody.parentNode.insertAdjacentHTML('afterend', paginationControls);
        
        // Agregar event listeners a los botones de paginación
        setTimeout(() => {
            document.querySelectorAll('.pagination-btn').forEach(btn => {
                btn.addEventListener('click', handlePaginationClick);
            });
        }, 100);
    }
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.edit-calificacion').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const calificacionId = e.currentTarget.getAttribute('data-id');
            editCalificacion(calificacionId);
        });
    });
    
    document.querySelectorAll('.delete-calificacion').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const calificacionId = e.currentTarget.getAttribute('data-id');
            deleteCalificacion(calificacionId);
        });
    });
}

// Calcular promedios por estudiante y curso
function calcularPromedios(calificaciones) {
    const promedios = {};
    const sumas = {};
    const conteos = {};
    
    calificaciones.forEach(calificacion => {
        const key = `${calificacion.estudianteId}-${calificacion.cursoId}`;
        
        if (!sumas[key]) {
            sumas[key] = 0;
            conteos[key] = 0;
        }
        
        sumas[key] += calificacion.nota;
        conteos[key]++;
    });
    
    // Calcular promedios
    for (const key in sumas) {
        promedios[key] = sumas[key] / conteos[key];
    }
    
    return promedios;
}

// Generar reporte de calificaciones
function generarReporteCalificaciones() {
    const calificaciones = getCalificaciones();
    const estudiantes = getEstudiantes();
    const cursos = getCursos();
    
    if (calificaciones.length === 0) {
        showToast('No hay calificaciones para generar el reporte', 'warning');
        return;
    }
    
    // Crear modal para seleccionar curso y estudiante
    const seleccionModal = document.createElement('div');
    seleccionModal.id = 'seleccionReporteModal';
    seleccionModal.className = 'modal';
    seleccionModal.innerHTML = `
        <div class="modal-content" style="max-width: 700px;">
            <div class="modal-header">
                <h2>Generar Reporte de Calificaciones</h2>
                <span class="close">&times;</span>
            </div>
            <div class="form-group">
                <label for="tipoReporte">Tipo de Reporte:</label>
                <select id="tipoReporte" class="form-control">
                    <option value="todos">Todos los Cursos</option>
                    <option value="curso">Curso Específico</option>
                    <option value="estudiante">Estudiante Específico</option>
                </select>
            </div>
            <div class="form-group" id="cursoSeleccionContainer" style="display: none;">
                <label for="cursoSeleccion">Seleccionar Curso:</label>
                <select id="cursoSeleccion" class="form-control">
                    <option value="">Seleccione un curso</option>
                </select>
            </div>
            <div class="form-group" id="estudianteSeleccionContainer" style="display: none;">
                <label for="estudianteSeleccion">Seleccionar Estudiante:</label>
                <select id="estudianteSeleccion" class="form-control">
                    <option value="">Seleccione un estudiante</option>
                </select>
            </div>
            <div class="form-group" id="estudiantesCursoContainer" style="display: none;">
                <label>Seleccionar Estudiantes del Curso:</label>
                <div style="font-size: 0.9em; color: #666; margin-bottom: 10px;">
                    Seleccione uno o varios estudiantes para generar el reporte
                </div>
                <div id="estudiantesCursoList" style="max-height: 250px; overflow-y: auto; border: 1px solid #ddd; padding: 10px; border-radius: 4px; background-color: #f9f9f9;">
                    <!-- Los estudiantes se cargarán aquí dinámicamente -->
                </div>
                <div style="margin-top: 10px;">
                    <button type="button" id="seleccionarTodos" class="btn btn-sm btn-outline-primary" style="margin-right: 10px;">
                        <i class="fas fa-check-square"></i> Seleccionar Todos
                    </button>
                    <button type="button" id="deseleccionarTodos" class="btn btn-sm btn-outline-secondary">
                        <i class="fas fa-times-circle"></i> Deseleccionar Todos
                    </button>
                </div>
            </div>
            <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                <button id="generarReporteConfirmar" class="btn btn-primary">Generar Reporte</button>
                <button id="cancelarReporte" class="btn btn-warning">Cancelar</button>
            </div>
        </div>
    `;
    
    // Agregar modal al DOM temporalmente
    document.body.appendChild(seleccionModal);
    
    // Cargar cursos en el selector
    const cursoSeleccion = document.getElementById('cursoSeleccion');
    const cursosActualizados = getCursos();
    
    cursosActualizados.forEach(curso => {
        const option = document.createElement('option');
        option.value = curso.id;
        option.textContent = curso.nombre;
        cursoSeleccion.appendChild(option);
    });
    
    // Cargar estudiantes en el selector
    const estudianteSeleccion = document.getElementById('estudianteSeleccion');
    const estudiantesActualizados = getEstudiantes().filter(e => e.activo);
    
    estudiantesActualizados.forEach(estudiante => {
        const option = document.createElement('option');
        option.value = estudiante.id;
        option.textContent = estudiante.nombre;
        estudianteSeleccion.appendChild(option);
    });
    
    // Mostrar modal de selección
    seleccionModal.style.display = 'block';
    
    // Variables para almacenar estudiantes seleccionados
    let estudiantesSeleccionados = [];
    
    // Event listeners para el modal de selección
    document.getElementById('tipoReporte').addEventListener('change', function() {
        const tipoReporte = this.value;
        const cursoContainer = document.getElementById('cursoSeleccionContainer');
        const estudianteContainer = document.getElementById('estudianteSeleccionContainer');
        const estudiantesCursoContainer = document.getElementById('estudiantesCursoContainer');
        
        if (tipoReporte === 'curso') {
            cursoContainer.style.display = 'block';
            estudianteContainer.style.display = 'none';
            estudiantesCursoContainer.style.display = 'block';
            // Cargar estudiantes cuando se selecciona un curso
            loadEstudiantesParaReporte();
        } else if (tipoReporte === 'estudiante') {
            cursoContainer.style.display = 'none';
            estudianteContainer.style.display = 'block';
            estudiantesCursoContainer.style.display = 'none';
        } else {
            cursoContainer.style.display = 'none';
            estudianteContainer.style.display = 'none';
            estudiantesCursoContainer.style.display = 'none';
        }
    });
    
    // Cargar estudiantes cuando se cambia el curso seleccionado
    document.getElementById('cursoSeleccion').addEventListener('change', function() {
        if (document.getElementById('tipoReporte').value === 'curso') {
            loadEstudiantesParaReporte();
        }
    });
    
    // Función para cargar estudiantes del curso seleccionado
    function loadEstudiantesParaReporte() {
        const cursoId = document.getElementById('cursoSeleccion').value;
        const estudiantesCursoList = document.getElementById('estudiantesCursoList');
        
        if (!cursoId) {
            estudiantesCursoList.innerHTML = '<p style="color: #666; text-align: center; padding: 20px;">Seleccione un curso para ver los estudiantes</p>';
            estudiantesSeleccionados = [];
            return;
        }
        
        const estudiantes = getEstudiantes().filter(e => e.cursoId === parseInt(cursoId) && e.activo);
        const calificaciones = getCalificaciones();
        
        if (estudiantes.length === 0) {
            estudiantesCursoList.innerHTML = '<p style="color: #666; text-align: center; padding: 20px;">No hay estudiantes inscritos en este curso</p>';
            estudiantesSeleccionados = [];
            return;
        }
        
        let html = '<div style="display: grid; grid-template-columns: 1fr; gap: 8px;">';
        
        estudiantes.forEach(estudiante => {
            // Calcular promedio del estudiante en este curso
            const calificacionesEstudiante = calificaciones.filter(c => 
                c.estudianteId === estudiante.id && c.cursoId === parseInt(cursoId)
            );
            
            let promedio = 0;
            if (calificacionesEstudiante.length > 0) {
                promedio = calificacionesEstudiante.reduce((sum, cal) => sum + cal.nota, 0) / calificacionesEstudiante.length;
            }
            
            const estado = promedio >= 10 ? 'Aprobado' : 'Reprobado';
            const estadoClass = promedio >= 10 ? 'estado-aprobado' : 'estado-reprobado';
            
            html += `
                <div class="estudiante-item" data-id="${estudiante.id}" style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: white; border-radius: 4px; border: 1px solid #eee; cursor: pointer; transition: all 0.2s;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <input type="checkbox" class="estudiante-checkbox" value="${estudiante.id}" style="margin: 0;">
                        <div>
                            <strong>${estudiante.nombre}</strong>
                            <div style="font-size: 0.85em; color: #666;">Cédula: ${estudiante.cedula}</div>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <div>Promedio: <strong>${promedio.toFixed(2)}</strong></div>
                        <span class="${estadoClass}" style="font-size: 0.8em; padding: 2px 6px; border-radius: 3px;">${estado}</span>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        estudiantesCursoList.innerHTML = html;
        
        // Inicializar array de estudiantes seleccionados
        estudiantesSeleccionados = [];
        
        // Agregar event listeners a los checkboxes
        document.querySelectorAll('.estudiante-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const estudianteId = parseInt(this.value);
                if (this.checked) {
                    if (!estudiantesSeleccionados.includes(estudianteId)) {
                        estudiantesSeleccionados.push(estudianteId);
                    }
                } else {
                    estudiantesSeleccionados = estudiantesSeleccionados.filter(id => id !== estudianteId);
                }
                
                // Actualizar estilo del item
                const item = this.closest('.estudiante-item');
                if (this.checked) {
                    item.style.backgroundColor = '#e8f4fd';
                    item.style.borderColor = '#4361ee';
                } else {
                    item.style.backgroundColor = 'white';
                    item.style.borderColor = '#eee';
                }
            });
        });
        
        // Agregar event listeners a los items para que sean clickeables
        document.querySelectorAll('.estudiante-item').forEach(item => {
            item.addEventListener('click', function(e) {
                if (e.target.type !== 'checkbox') {
                    const checkbox = this.querySelector('.estudiante-checkbox');
                    checkbox.checked = !checkbox.checked;
                    checkbox.dispatchEvent(new Event('change'));
                }
            });
        });
    }
    
    // Botón seleccionar todos
    document.getElementById('seleccionarTodos').addEventListener('click', function() {
        const checkboxes = document.querySelectorAll('.estudiante-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = true;
            checkbox.dispatchEvent(new Event('change'));
        });
    });
    
    // Botón deseleccionar todos
    document.getElementById('deseleccionarTodos').addEventListener('click', function() {
        const checkboxes = document.querySelectorAll('.estudiante-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
            checkbox.dispatchEvent(new Event('change'));
        });
    });
    
    document.getElementById('generarReporteConfirmar').addEventListener('click', function() {
        const tipoReporte = document.getElementById('tipoReporte').value;
        const cursoId = tipoReporte === 'curso' ? document.getElementById('cursoSeleccion').value : null;
        const estudianteId = tipoReporte === 'estudiante' ? document.getElementById('estudianteSeleccion').value : null;
        
        if (tipoReporte === 'curso' && !cursoId) {
            showToast('Por favor seleccione un curso', 'error');
            return;
        }
        
        if (tipoReporte === 'curso' && estudiantesSeleccionados.length === 0) {
            showToast('Por favor seleccione al menos un estudiante', 'error');
            return;
        }
        
        if (tipoReporte === 'estudiante' && !estudianteId) {
            showToast('Por favor seleccione un estudiante', 'error');
            return;
        }
        
        // Cerrar modal de selección
        seleccionModal.style.display = 'none';
        document.body.removeChild(seleccionModal);
        
        // Generar el reporte según la selección
        if (tipoReporte === 'curso') {
            generarReportePorCursoYEstudiantes(cursoId, estudiantesSeleccionados);
        } else {
            generarReporteCompleto(cursoId, estudianteId);
        }
    });
    
    document.getElementById('cancelarReporte').addEventListener('click', function() {
        seleccionModal.style.display = 'none';
        document.body.removeChild(seleccionModal);
    });
    
    seleccionModal.querySelector('.close').addEventListener('click', function() {
        seleccionModal.style.display = 'none';
        document.body.removeChild(seleccionModal);
    });
    
    window.addEventListener('click', function(event) {
        if (event.target === seleccionModal) {
            seleccionModal.style.display = 'none';
            document.body.removeChild(seleccionModal);
        }
    });
}

// Función para generar reporte por curso y estudiantes específicos
function generarReportePorCursoYEstudiantes(cursoId, estudiantesIds) {
    const calificaciones = getCalificaciones();
    const estudiantes = getEstudiantes();
    const cursos = getCursos();
    
    // Filtrar calificaciones por curso y estudiantes seleccionados
    const calificacionesFiltradas = calificaciones.filter(c => 
        c.cursoId === parseInt(cursoId) && estudiantesIds.includes(c.estudianteId)
    );
    
    if (calificacionesFiltradas.length === 0) {
        showToast('No hay calificaciones para los estudiantes seleccionados', 'warning');
        return;
    }
    
    const curso = cursos.find(c => c.id === parseInt(cursoId));
    const tituloReporte = `Reporte de Calificaciones - ${curso ? curso.nombre : 'Curso'}`;
    const nombreArchivo = `reporte-calificaciones-${curso ? curso.nombre.replace(/[^a-z0-9]/gi, '_') : 'curso'}`;
    
    // Llamar a la función principal de generación de reporte
    generarReporteCompletoConFiltro(calificacionesFiltradas, estudiantes, cursos, tituloReporte, nombreArchivo);
}

// Función principal para generar el reporte
function generarReporteCompleto(cursoId = null, estudianteId = null) {
    // Siempre obtener los datos más actualizados
    const calificaciones = getCalificaciones();
    const estudiantes = getEstudiantes();
    const cursos = getCursos();
    
    // Filtrar calificaciones según la selección
    let calificacionesFiltradas = calificaciones;
    
    if (cursoId) {
        // Reporte de un curso específico (todos los estudiantes del curso)
        calificacionesFiltradas = calificaciones.filter(c => c.cursoId === parseInt(cursoId));
    } else if (estudianteId) {
        // Reporte de un estudiante específico (todos sus cursos)
        calificacionesFiltradas = calificaciones.filter(c => c.estudianteId === parseInt(estudianteId));
    }
    // Si no hay filtros, se muestran todas las calificaciones
    
    if (calificacionesFiltradas.length === 0) {
        showToast('No hay calificaciones para generar el reporte', 'warning');
        return;
    }
    
    // Determinar el título del reporte
    let tituloReporte = 'Reporte de Calificaciones - Todos los Cursos';
    let nombreArchivo = 'reporte-calificaciones-completo';
    
    if (cursoId) {
        const curso = cursos.find(c => c.id === parseInt(cursoId));
        tituloReporte = `Reporte de Calificaciones - ${curso ? curso.nombre : 'Curso'}`;
        nombreArchivo = `reporte-calificaciones-${curso ? curso.nombre.replace(/[^a-z0-9]/gi, '_') : 'curso'}`;
    } else if (estudianteId) {
        const estudiante = estudiantes.find(e => e.id === parseInt(estudianteId));
        tituloReporte = `Reporte de Calificaciones - ${estudiante ? estudiante.nombre : 'Estudiante'}`;
        nombreArchivo = `reporte-calificaciones-${estudiante ? estudiante.nombre.replace(/[^a-z0-9]/gi, '_') : 'estudiante'}`;
    }
    
    generarReporteCompletoConFiltro(calificacionesFiltradas, estudiantes, cursos, tituloReporte, nombreArchivo);
}

// Función reutilizable para generar reporte con datos filtrados
function generarReporteCompletoConFiltro(calificacionesFiltradas, estudiantes, cursos, tituloReporte, nombreArchivo) {
    // Crear contenido del reporte
    let reporteHTML = `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${tituloReporte}</title>
            <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    margin: 0;
                    padding: 20px;
                    background-color: #f8f9fa;
                }
                .reporte-container {
                    max-width: 1000px;
                    margin: 0 auto;
                    background-color: white;
                    padding: 2rem;
                    border-radius: 8px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                }
                .reporte-header {
                    text-align: center;
                    margin-bottom: 2rem;
                    border-bottom: 2px solid #4361ee;
                    padding-bottom: 1rem;
                }
                .reporte-info {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 2rem;
                    flex-wrap: wrap;
                }
                .reporte-info-item {
                    flex: 1;
                    min-width: 200px;
                    margin: 0.5rem;
                }
                .reporte-estudiante {
                    margin-bottom: 2rem;
                    padding: 1.5rem;
                    background-color: #f8f9fa;
                    border-radius: 8px;
                    border-left: 4px solid #4361ee;
                }
                .reporte-curso {
                    margin-bottom: 1.5rem;
                }
                .reporte-unidades {
                    margin-left: 1rem;
                }
                .reporte-unidad {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.75rem 0;
                    border-bottom: 1px solid #dee2e6;
                }
                .reporte-promedio {
                    font-weight: bold;
                    margin-top: 1rem;
                    padding-top: 1rem;
                    border-top: 2px solid #4361ee;
                    background-color: #e9ecef;
                    padding: 1rem;
                    border-radius: 5px;
                }
                .estado-aprobado {
                    color: #155724;
                    background-color: #d4edda;
                    padding: 0.25rem 0.5rem;
                    border-radius: 4px;
                    font-weight: bold;
                }
                .estado-reprobado {
                    color: #721c24;
                    background-color: #f8d7da;
                    padding: 0.25rem 0.5rem;
                    border-radius: 4px;
                    font-weight: bold;
                }
                .tabla-calificaciones {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 1rem 0;
                }
                .tabla-calificaciones th,
                .tabla-calificaciones td {
                    border: 1px solid #dee2e6;
                    padding: 0.75rem;
                    text-align: left;
                }
                .tabla-calificaciones th {
                    background-color: #4361ee;
                    color: white;
                    font-weight: bold;
                }
                .tabla-calificaciones tr:nth-child(even) {
                    background-color: #f8f9fa;
                }
                .resumen-final {
                    margin-top: 2rem;
                    padding: 1.5rem;
                    background-color: #e9ecef;
                    border-radius: 8px;
                    border-left: 4px solid #28a745;
                }
                .resumen-item {
                    display: flex;
                    justify-content: space-between;
                    margin: 0.5rem 0;
                }
                @media print {
                    body { 
                        padding: 0; 
                        background-color: white;
                    }
                    .reporte-container { 
                        box-shadow: none; 
                        margin: 0;
                        padding: 1rem;
                    }
                    button { display: none; }
                    .no-print { display: none; }
                }
                .acciones-reporte {
                    text-align: center;
                    margin-top: 2rem;
                    padding-top: 1rem;
                    border-top: 1px solid #dee2e6;
                }
                .btn-imprimir {
                    padding: 10px 20px;
                    background-color: #4361ee;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 16px;
                    margin: 0 10px;
                }
                .btn-descargar {
                    padding: 10px 20px;
                    background-color: #28a745;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 16px;
                    margin: 0 10px;
                }
            </style>
        </head>
        <body>
            <div class="reporte-container">
                <div class="reporte-header">
                    <h1>${tituloReporte}</h1>
                    <p>Generado el ${new Date().toLocaleDateString('es-ES', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}</p>
                </div>
    `;
    
    // Agrupar calificaciones por estudiante y curso
    const calificacionesPorEstudiante = {};
    
    calificacionesFiltradas.forEach(calificacion => {
        const estudianteId = calificacion.estudianteId;
        const cursoId = calificacion.cursoId;
        
        if (!calificacionesPorEstudiante[estudianteId]) {
            calificacionesPorEstudiante[estudianteId] = {};
        }
        
        if (!calificacionesPorEstudiante[estudianteId][cursoId]) {
            calificacionesPorEstudiante[estudianteId][cursoId] = [];
        }
        
        calificacionesPorEstudiante[estudianteId][cursoId].push(calificacion);
    });
    
    // Variables para el resumen general
    let totalEstudiantes = 0;
    let totalCursos = 0;
    let totalAprobados = 0;
    
    // Generar secciones por estudiante
    for (const estudianteId in calificacionesPorEstudiante) {
        const estudiante = estudiantes.find(e => e.id === parseInt(estudianteId));
        
        if (!estudiante) continue;
        
        totalEstudiantes++;
        
        reporteHTML += `
            <div class="reporte-estudiante">
                <h2>${estudiante.nombre}</h2>
                <div class="reporte-info">
                    <div class="reporte-info-item">
                        <strong>Cédula:</strong> ${estudiante.cedula}
                    </div>
                    <div class="reporte-info-item">
                        <strong>Email:</strong> ${estudiante.email}
                    </div>
                    <div class="reporte-info-item">
                        <strong>Teléfono:</strong> +58 ${estudiante.telefono}
                    </div>
                </div>
        `;
        
        // Generar secciones por curso para este estudiante
        for (const cursoId in calificacionesPorEstudiante[estudianteId]) {
            const curso = cursos.find(c => c.id === parseInt(cursoId));
            
            if (!curso) continue;
            
            totalCursos++;
            const calificacionesCurso = calificacionesPorEstudiante[estudianteId][cursoId];
            const promedio = calcularPromedioCurso(calificacionesCurso);
            const estado = promedio >= 10 ? 'Aprobado' : 'Reprobado';
            const estadoClass = promedio >= 10 ? 'estado-aprobado' : 'estado-reprobado';
            
            if (promedio >= 10) totalAprobados++;
            
            reporteHTML += `
                <div class="reporte-curso">
                    <h3>${curso.nombre}</h3>
                    <table class="tabla-calificaciones">
                        <thead>
                            <tr>
                                <th>Unidad</th>
                                <th>Calificación</th>
                                <th>Observaciones</th>
                                <th>Fecha</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            // Listar calificaciones por unidad
            calificacionesCurso.forEach(calificacion => {
                let unidadNombre = 'Unidad no encontrada';
                if (curso.unidades) {
                    const unidad = curso.unidades.find(u => u.id === calificacion.unidadId);
                    if (unidad) {
                        unidadNombre = unidad.nombre;
                    }
                }
                
                reporteHTML += `
                    <tr>
                        <td>${unidadNombre}</td>
                        <td><strong>${calificacion.nota.toFixed(2)}</strong></td>
                        <td>${calificacion.observaciones || '-'}</td>
                        <td>${calificacion.fecha || 'N/A'}</td>
                    </tr>
                `;
            });
            
            reporteHTML += `
                        </tbody>
                    </table>
                    <div class="reporte-promedio">
                        <div class="resumen-item">
                            <span>Promedio del Curso:</span>
                            <span><strong>${promedio.toFixed(2)}</strong></span>
                        </div>
                        <div class="resumen-item">
                            <span>Estado:</span>
                            <span class="${estadoClass}">${estado}</span>
                        </div>
                    </div>
                </div>
            `;
        }
        
        reporteHTML += `</div>`;
    }
    
    // Resumen general (solo si es reporte de todos los cursos)
    if (tituloReporte === 'Reporte de Calificaciones - Todos los Cursos') {
        const porcentajeAprobacion = totalEstudiantes > 0 ? (totalAprobados / totalEstudiantes * 100).toFixed(2) : 0;
        
        reporteHTML += `
            <div class="resumen-final">
                <h3>Resumen General</h3>
                <div class="resumen-item">
                    <span>Total de Estudiantes:</span>
                    <span><strong>${totalEstudiantes}</strong></span>
                </div>
                <div class="resumen-item">
                    <span>Total de Cursos Evaluados:</span>
                    <span><strong>${totalCursos}</strong></span>
                </div>
                <div class="resumen-item">
                    <span>Estudiantes Aprobados:</span>
                    <span><strong>${totalAprobados}</strong></span>
                </div>
                <div class="resumen-item">
                    <span>Porcentaje de Aprobación:</span>
                    <span><strong>${porcentajeAprobacion}%</strong></span>
                </div>
            </div>
        `;
    }
    
    reporteHTML += `
                <div class="acciones-reporte no-print">
                    <button class="btn-imprimir" onclick="window.print()">
                        <i class="fas fa-print"></i> Imprimir Reporte
                    </button>
                    <button class="btn-descargar" onclick="descargarReportePDF('${nombreArchivo}')">
                        <i class="fas fa-download"></i> Descargar PDF
                    </button>
                </div>
            </div>
            <script>
                function descargarReportePDF(nombreArchivo) {
                    try {
                        // Verificar si jsPDF está disponible de diferentes maneras
                        let jsPDF;
                        if (typeof window.jspdf !== 'undefined') {
                            jsPDF = window.jspdf.jsPDF;
                        } else if (typeof window.jsPDF !== 'undefined') {
                            jsPDF = window.jsPDF;
                        } else {
                            alert('Error: La librería jsPDF no está cargada correctamente. Por favor, recargue la página e intente nuevamente.');
                            return;
                        }
                        
                        // Usar jsPDF para generar el PDF
                        const doc = new jsPDF('p', 'mm', 'a4');
                        
                        // Título
                        doc.setFontSize(20);
                        doc.setTextColor(67, 97, 238);
                        doc.text('${tituloReporte}', 105, 20, { align: 'center' });
                        
                        // Fecha de generación
                        doc.setFontSize(10);
                        doc.setTextColor(100, 100, 100);
                        doc.text('Generado el: ${new Date().toLocaleDateString('es-ES')}', 105, 30, { align: 'center' });
                        
                        let yPosition = 50;
                        
                        // Obtener datos actualizados para el PDF
                        const calificaciones = JSON.parse('${JSON.stringify(calificacionesFiltradas)}');
                        const estudiantes = JSON.parse('${JSON.stringify(estudiantes)}');
                        const cursos = JSON.parse('${JSON.stringify(cursos)}');
                        
                        // Agrupar calificaciones por estudiante y curso
                        const calificacionesPorEstudiante = {};
                        
                        calificaciones.forEach(calificacion => {
                            const estudianteId = calificacion.estudianteId;
                            const cursoId = calificacion.cursoId;
                            
                            if (!calificacionesPorEstudiante[estudianteId]) {
                                calificacionesPorEstudiante[estudianteId] = {};
                            }
                            
                            if (!calificacionesPorEstudiante[estudianteId][cursoId]) {
                                calificacionesPorEstudiante[estudianteId][cursoId] = [];
                            }
                            
                            calificacionesPorEstudiante[estudianteId][cursoId].push(calificacion);
                        });
                        
                        // Generar contenido para cada estudiante
                        for (const estudianteId in calificacionesPorEstudiante) {
                            const estudiante = estudiantes.find(e => e.id === parseInt(estudianteId));
                            
                            if (!estudiante) continue;
                            
                            // Verificar si necesitamos nueva página
                            if (yPosition > 250) {
                                doc.addPage();
                                yPosition = 20;
                            }
                            
                            // Información del estudiante
                            doc.setFontSize(14);
                            doc.setTextColor(67, 97, 238);
                            doc.text('Estudiante: ' + estudiante.nombre, 20, yPosition);
                            yPosition += 8;
                            
                            doc.setFontSize(10);
                            doc.setTextColor(0, 0, 0);
                            doc.text('Cédula: ' + estudiante.cedula, 20, yPosition);
                            yPosition += 5;
                            doc.text('Email: ' + estudiante.email, 20, yPosition);
                            yPosition += 5;
                            doc.text('Teléfono: +58 ' + estudiante.telefono, 20, yPosition);
                            yPosition += 10;
                            
                            // Generar contenido para cada curso del estudiante
                            for (const cursoId in calificacionesPorEstudiante[estudianteId]) {
                                const curso = cursos.find(c => c.id === parseInt(cursoId));
                                
                                if (!curso) continue;
                                
                                const calificacionesCurso = calificacionesPorEstudiante[estudianteId][cursoId];
                                const promedio = calificacionesCurso.reduce((sum, cal) => sum + cal.nota, 0) / calificacionesCurso.length;
                                const estado = promedio >= 10 ? 'Aprobado' : 'Reprobado';
                                
                                // Verificar si necesitamos nueva página
                                if (yPosition > 220) {
                                    doc.addPage();
                                    yPosition = 20;
                                }
                                
                                // Información del curso
                                doc.setFontSize(12);
                                doc.setTextColor(0, 0, 0);
                                doc.text('Curso: ' + curso.nombre, 20, yPosition);
                                yPosition += 8;
                                
                                // Encabezados de la tabla
                                doc.setFontSize(9);
                                doc.setFillColor(67, 97, 238);
                                doc.setTextColor(255, 255, 255);
                                doc.rect(20, yPosition, 170, 6, 'F');
                                doc.text('Unidad', 22, yPosition + 4);
                                doc.text('Calificación', 100, yPosition + 4);
                                doc.text('Fecha', 150, yPosition + 4);
                                yPosition += 6;
                                
                                // Filas de la tabla
                                doc.setTextColor(0, 0, 0);
                                calificacionesCurso.forEach((calificacion, index) => {
                                    // Verificar si necesitamos nueva página
                                    if (yPosition > 270) {
                                        doc.addPage();
                                        yPosition = 20;
                                        // Redibujar encabezados
                                        doc.setFillColor(67, 97, 238);
                                        doc.setTextColor(255, 255, 255);
                                        doc.rect(20, yPosition, 170, 6, 'F');
                                        doc.text('Unidad', 22, yPosition + 4);
                                        doc.text('Calificación', 100, yPosition + 4);
                                        doc.text('Fecha', 150, yPosition + 4);
                                        yPosition += 6;
                                        doc.setTextColor(0, 0, 0);
                                    }
                                    
                                    // Fondo alternado para filas
                                    if (index % 2 === 0) {
                                        doc.setFillColor(240, 240, 240);
                                        doc.rect(20, yPosition, 170, 6, 'F');
                                    }
                                    
                                    // Obtener nombre de la unidad
                                    let unidadNombre = 'Unidad no encontrada';
                                    if (curso.unidades) {
                                        const unidad = curso.unidades.find(u => u.id === calificacion.unidadId);
                                        if (unidad) {
                                            unidadNombre = unidad.nombre;
                                        }
                                    }
                                    
                                    // Texto de la fila
                                    doc.text(unidadNombre.substring(0, 30), 22, yPosition + 4);
                                    doc.text(calificacion.nota.toFixed(2), 100, yPosition + 4);
                                    doc.text(calificacion.fecha || 'N/A', 150, yPosition + 4);
                                    yPosition += 6;
                                });
                                
                                yPosition += 5;
                                
                                // Promedio y estado
                                doc.setFontSize(10);
                                doc.text('Promedio: ' + promedio.toFixed(2), 20, yPosition);
                                yPosition += 5;
                                doc.text('Estado: ' + estado, 20, yPosition);
                                yPosition += 10;
                            }
                            
                            yPosition += 5;
                        }
                        
                        // Guardar el PDF
                        doc.save(nombreArchivo + '.pdf');
                        
                    } catch (error) {
                        console.error('Error al generar PDF:', error);
                        alert('Error al generar el PDF: ' + error.message);
                    }
                }
            </script>
        </body>
        </html>
    `;
    
    // Crear ventana para el reporte
    const reporteWindow = window.open('', '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
    reporteWindow.document.write(reporteHTML);
    reporteWindow.document.close();
    
    showToast('Reporte generado correctamente', 'success');
}

// Función para generar reporte individual rápido (desde la tabla)
function generarReporteIndividual(estudianteId, cursoId) {
    generarReporteCompleto(null, estudianteId);
}

// Calcular promedio de un curso específico
function calcularPromedioCurso(calificacionesCurso) {
    if (calificacionesCurso.length === 0) return 0;
    
    const suma = calificacionesCurso.reduce((total, calificacion) => total + calificacion.nota, 0);
    return suma / calificacionesCurso.length;
}
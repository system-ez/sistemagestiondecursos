// Variables globales para el módulo de horario
let currentWeekStart = new Date();
let actividadesHorario = [];
let coloresCursos = new Map(); // Para almacenar colores asignados a cada curso

// Días de la semana en español
const DIAS_SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

// Horas del día para el horario (de 8 AM a 8 PM)
const HORAS_DIA = [
    '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
];

// Función para inicializar el módulo de horario
function initializeHorarioModule() {
    console.log('Inicializando módulo de horario...');
    
    // Configurar event listeners
    setupHorarioEventListeners();
    
    // Cargar actividades guardadas
    loadActividades();
    
    // Asignar colores a los cursos
    asignarColoresCursos();
    
    // Ajustar currentWeekStart al inicio de la semana (lunes)
    adjustToMonday();
    
    // Mostrar la semana actual
    updateWeekDisplay();
    
    // Renderizar el horario
    renderHorario();
    
    console.log('Módulo de horario inicializado correctamente');
}

// Ajustar fecha al lunes de la semana actual
function adjustToMonday() {
    const day = currentWeekStart.getDay(); // 0 = domingo, 1 = lunes, etc.
    const diff = currentWeekStart.getDate() - day + (day === 0 ? -6 : 1); // Ajustar para que el lunes sea el primer día
    currentWeekStart = new Date(currentWeekStart.setDate(diff));
    currentWeekStart.setHours(0, 0, 0, 0);
}

// Configurar event listeners
function setupHorarioEventListeners() {
    // Botones de navegación de semana
    const prevWeekBtn = document.getElementById('prevWeekBtn');
    const nextWeekBtn = document.getElementById('nextWeekBtn');
    const addActividadBtn = document.getElementById('addActividadBtn');
    const actividadForm = document.getElementById('actividadForm');
    const cancelActividadBtn = document.getElementById('cancelActividadBtn');
    const actividadCurso = document.getElementById('actividadCurso');
    const actividadFechaInput = document.getElementById('actividadFechaInput');
    
    if (prevWeekBtn) {
        prevWeekBtn.addEventListener('click', () => {
            currentWeekStart.setDate(currentWeekStart.getDate() - 7);
            updateWeekDisplay();
            renderHorario();
        });
    }
    
    if (nextWeekBtn) {
        nextWeekBtn.addEventListener('click', () => {
            currentWeekStart.setDate(currentWeekStart.getDate() + 7);
            updateWeekDisplay();
            renderHorario();
        });
    }
    
    if (addActividadBtn) {
        addActividadBtn.addEventListener('click', () => {
            openActividadModal();
        });
    }
    
    if (actividadForm) {
        actividadForm.addEventListener('submit', saveActividad);
    }
    
    if (cancelActividadBtn) {
        cancelActividadBtn.addEventListener('click', () => {
            closeActividadModal();
        });
    }
    
    if (actividadCurso) {
        actividadCurso.addEventListener('change', loadUnidadesPorCursoActividad);
    }
    
    // Cerrar modales al hacer clic en la X
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) {
                if (modal.id === 'actividadModal') {
                    closeActividadModal();
                } else {
                    modal.style.display = 'none';
                }
            }
        });
    });
    
    // Cerrar modales al hacer clic fuera
    window.addEventListener('click', (event) => {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                if (modal.id === 'actividadModal') {
                    closeActividadModal();
                } else {
                    modal.style.display = 'none';
                }
            }
        });
    });
}

// Función para cerrar el modal de actividad y limpiar todo
function closeActividadModal() {
    const modal = document.getElementById('actividadModal');
    const form = document.getElementById('actividadForm');
    const alertElement = document.getElementById('actividadAlert');
    const actividadId = document.getElementById('actividadId');
    
    // Ocultar el modal
    modal.style.display = 'none';
    
    // Limpiar el formulario
    form.reset();
    actividadId.value = '';
    
    // Ocultar y limpiar la alerta
    if (alertElement) {
        alertElement.style.display = 'none';
        alertElement.textContent = '';
        alertElement.className = 'alert';
    }
    
    // Limpiar todos los mensajes de error
    document.querySelectorAll('#actividadModal .error-message').forEach(el => {
        el.style.display = 'none';
        el.textContent = '';
    });
    
    // Quitar clase error de los inputs
    document.querySelectorAll('#actividadModal .form-control').forEach(el => {
        el.classList.remove('error');
    });
    
    // Limpiar selectores dependientes
    const unidadSelect = document.getElementById('actividadUnidad');
    const profesorSelect = document.getElementById('actividadProfesor');
    
    if (unidadSelect) {
        unidadSelect.innerHTML = '<option value="">Seleccione una unidad</option>';
    }
    
    if (profesorSelect) {
        profesorSelect.innerHTML = '<option value="">Seleccione un profesor</option>';
    }
}

// Asignar colores a los cursos
function asignarColoresCursos() {
    const cursos = getCursos();
    coloresCursos.clear();
    
    cursos.forEach((curso, index) => {
        // Asignar color basado en el índice (ciclo de 10 colores)
        const colorNumero = (index % 10) + 1;
        coloresCursos.set(curso.id, {
            clase: `color-curso-${colorNumero}`,
            nombre: curso.nombre
        });
    });
    
    renderLeyendaColores();
}

// Renderizar leyenda de colores
function renderLeyendaColores() {
    const leyendaContainer = document.getElementById('leyendaColores');
    if (!leyendaContainer) return;
    
    const cursos = getCursos();
    leyendaContainer.innerHTML = '';
    
    cursos.forEach((curso, index) => {
        const colorNumero = (index % 10) + 1;
        const leyendaItem = document.createElement('div');
        leyendaItem.className = 'leyenda-item';
        leyendaItem.innerHTML = `
            <div class="color-muestra color-curso-${colorNumero}"></div>
            <span class="curso-nombre">${curso.nombre}</span>
        `;
        leyendaContainer.appendChild(leyendaItem);
    });
}

// Cargar actividades del localStorage
function loadActividades() {
    const storedActividades = localStorage.getItem('inventory_actividades_horario');
    if (storedActividades) {
        try {
            const decrypted = decryptData(storedActividades);
            actividadesHorario = JSON.parse(decrypted);
        } catch (e) {
            console.error('Error cargando actividades:', e);
            actividadesHorario = [];
        }
    } else {
        // Crear algunas actividades de ejemplo
        actividadesHorario = createEjemploActividades();
        saveActividades();
    }
}

// Crear actividades de ejemplo
function createEjemploActividades() {
    const cursos = getCursos();
    const instructores = getInstructores();
    const today = new Date();
    
    if (cursos.length === 0 || instructores.length === 0) return [];
    
    const actividades = [];
    
    // Crear una actividad para hoy
    const hoyStr = formatDate(today);
    if (cursos[0] && instructores[0]) {
        actividades.push({
            id: Date.now() - 1000,
            cursoId: cursos[0].id,
            unidadId: cursos[0].unidades && cursos[0].unidades.length > 0 ? cursos[0].unidades[0].id : 1,
            profesorId: instructores[0].id,
            fecha: hoyStr,
            horaInicio: '10:00',
            horaFin: '12:00',
            descripcion: 'Clase introductoria'
        });
    }
    
    // Crear actividad para mañana
    const manana = new Date(today);
    manana.setDate(manana.getDate() + 1);
    const mananaStr = formatDate(manana);
    
    if (cursos.length > 1 && instructores.length > 1) {
        actividades.push({
            id: Date.now(),
            cursoId: cursos[1].id,
            unidadId: cursos[1].unidades && cursos[1].unidades.length > 0 ? cursos[1].unidades[0].id : 1,
            profesorId: instructores[1].id,
            fecha: mananaStr,
            horaInicio: '14:00',
            horaFin: '16:00',
            descripcion: 'Taller práctico'
        });
    }
    
    return actividades;
}

// Guardar actividades en localStorage
function saveActividades() {
    localStorage.setItem('inventory_actividades_horario', encryptData(JSON.stringify(actividadesHorario)));
}

// Actualizar visualización de la semana
function updateWeekDisplay() {
    const weekDisplay = document.getElementById('weekDisplay');
    if (!weekDisplay) return;
    
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 4); // +4 días porque mostramos de lunes a viernes
    
    const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
    const startStr = currentWeekStart.toLocaleDateString('es-ES', options);
    const endStr = weekEnd.toLocaleDateString('es-ES', options);
    
    weekDisplay.textContent = `${startStr} - ${endStr}`;
}

// Renderizar el grid del horario
function renderHorario() {
    const horarioGrid = document.getElementById('horarioGrid');
    if (!horarioGrid) return;
    
    horarioGrid.innerHTML = '';
    
    // Crear encabezados
    horarioGrid.appendChild(createHeaderCell('Hora'));
    DIAS_SEMANA.forEach(dia => {
        horarioGrid.appendChild(createHeaderCell(dia));
    });
    
    // Crear filas para cada hora
    HORAS_DIA.forEach(hora => {
        // Celda de hora
        horarioGrid.appendChild(createTimeCell(hora));
        
        // Celdas para cada día
        DIAS_SEMANA.forEach((dia, index) => {
            const fecha = getFechaParaDia(currentWeekStart, index);
            const fechaStr = formatDate(fecha);
            horarioGrid.appendChild(createDayCell(hora, fechaStr));
        });
    });
}

// Crear celda de encabezado
function createHeaderCell(texto) {
    const cell = document.createElement('div');
    cell.className = 'horario-grid-header';
    cell.textContent = texto;
    return cell;
}

// Crear celda de hora
function createTimeCell(hora) {
    const cell = document.createElement('div');
    cell.className = 'horario-time-slot';
    cell.textContent = hora;
    return cell;
}

// Crear celda de día
function createDayCell(hora, fechaStr) {
    const cell = document.createElement('div');
    cell.className = 'horario-cell';
    cell.setAttribute('data-fecha', fechaStr);
    cell.setAttribute('data-hora', hora);
    
    // Buscar actividades para esta fecha y hora
    const actividades = actividadesHorario.filter(a => 
        a.fecha === fechaStr && 
        hora >= a.horaInicio && 
        hora < a.horaFin
    );
    
    actividades.forEach(actividad => {
        const evento = createEventoElement(actividad);
        cell.appendChild(evento);
    });
    
    // Agregar evento para abrir modal al hacer clic en la celda (si está vacía)
    if (actividades.length === 0) {
        cell.style.cursor = 'pointer';
        cell.addEventListener('click', (e) => {
            if (e.target === cell) {
                openActividadModal(fechaStr, hora);
            }
        });
    }
    
    return cell;
}

// Crear elemento de evento
function createEventoElement(actividad) {
    const cursos = getCursos();
    const instructores = getInstructores();
    
    const curso = cursos.find(c => c.id === actividad.cursoId);
    const profesor = instructores.find(i => i.id === actividad.profesorId);
    
    if (!curso) return document.createElement('div');
    
    // Buscar la unidad
    let unidadNombre = 'Unidad no encontrada';
    if (curso.unidades && curso.unidades.length > 0) {
        const unidad = curso.unidades.find(u => u.id === actividad.unidadId);
        if (unidad) {
            unidadNombre = unidad.nombre;
        }
    }
    
    const cursoIndex = cursos.findIndex(c => c.id === curso.id);
    const colorNumero = (cursoIndex % 10) + 1;
    
    const evento = document.createElement('div');
    evento.className = `horario-evento color-curso-${colorNumero}`;
    evento.setAttribute('data-id', actividad.id);
    evento.setAttribute('data-tooltip', `${curso.nombre}\n${unidadNombre}\n${actividad.horaInicio} - ${actividad.horaFin}\nProf: ${profesor ? profesor.nombre : 'N/A'}`);
    
    evento.innerHTML = `
        <div class="evento-titulo">${curso.nombre}</div>
        <div class="evento-unidad" style="font-size: 0.7rem; opacity: 0.9; margin: 2px 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: white;">
            <i class="fas fa-book-open" style="margin-right: 2px; font-size: 0.6rem;"></i> ${unidadNombre}
        </div>
        <div class="evento-hora">${actividad.horaInicio} - ${actividad.horaFin}</div>
        <div class="evento-profesor">${profesor ? profesor.nombre : 'Sin profesor'}</div>
    `;
    
    evento.addEventListener('click', (e) => {
        e.stopPropagation();
        verActividad(actividad.id);
    });
    
    return evento;
}

// Obtener fecha para un día específico de la semana
function getFechaParaDia(weekStart, diaIndex) {
    const fecha = new Date(weekStart);
    fecha.setDate(fecha.getDate() + diaIndex);
    return fecha;
}

// Formatear fecha como YYYY-MM-DD
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Abrir modal para agregar actividad
function openActividadModal(fecha = null, hora = null) {
    const modal = document.getElementById('actividadModal');
    const title = document.getElementById('actividadModalTitle');
    const form = document.getElementById('actividadForm');
    const actividadId = document.getElementById('actividadId');
    const fechaInput = document.getElementById('actividadFechaInput');
    const horaInicio = document.getElementById('actividadHoraInicio');
    const horaFin = document.getElementById('actividadHoraFin');
    const alertElement = document.getElementById('actividadAlert');
    
    // Limpiar todo antes de abrir el modal
    form.reset();
    actividadId.value = '';
    
    // Ocultar y limpiar la alerta
    if (alertElement) {
        alertElement.style.display = 'none';
        alertElement.textContent = '';
        alertElement.className = 'alert';
    }
    
    // Limpiar todos los mensajes de error
    document.querySelectorAll('#actividadModal .error-message').forEach(el => {
        el.style.display = 'none';
        el.textContent = '';
    });
    
    // Quitar clase error de los inputs
    document.querySelectorAll('#actividadModal .form-control').forEach(el => {
        el.classList.remove('error');
    });
    
    // Si se proporciona fecha y hora, establecerlas
    if (fecha) {
        fechaInput.value = fecha;
    } else {
        // Establecer fecha actual por defecto
        const today = new Date();
        fechaInput.value = formatDate(today);
    }
    
    if (hora) {
        horaInicio.value = hora;
        // Establecer hora fin por defecto (1 hora después)
        const [hours, minutes] = hora.split(':').map(Number);
        const endHour = (hours + 1) % 24;
        horaFin.value = `${String(endHour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    }
    
    // Cargar cursos en el selector
    loadCursosSelectorActividad();
    
    // Limpiar selectores dependientes
    const unidadSelect = document.getElementById('actividadUnidad');
    const profesorSelect = document.getElementById('actividadProfesor');
    
    if (unidadSelect) {
        unidadSelect.innerHTML = '<option value="">Seleccione una unidad</option>';
    }
    
    if (profesorSelect) {
        profesorSelect.innerHTML = '<option value="">Seleccione un profesor</option>';
    }
    
    title.textContent = fecha ? 'Agregar Actividad' : 'Nueva Actividad';
    modal.style.display = 'block';
}

// Cargar cursos en el selector de actividades
function loadCursosSelectorActividad(selectedId = null) {
    const cursos = getCursos();
    const select = document.getElementById('actividadCurso');
    if (!select) return;
    
    select.innerHTML = '<option value="">Seleccione un curso</option>';
    
    cursos.forEach(curso => {
        const option = document.createElement('option');
        option.value = curso.id;
        option.textContent = curso.nombre;
        if (selectedId && curso.id === selectedId) {
            option.selected = true;
        }
        select.appendChild(option);
    });
}

// Cargar unidades por curso para actividades
function loadUnidadesPorCursoActividad(selectedId = null) {
    const cursoId = document.getElementById('actividadCurso').value;
    const selectUnidad = document.getElementById('actividadUnidad');
    const selectProfesor = document.getElementById('actividadProfesor');
    
    if (!cursoId) {
        selectUnidad.innerHTML = '<option value="">Seleccione una unidad</option>';
        selectProfesor.innerHTML = '<option value="">Seleccione un profesor</option>';
        return;
    }
    
    // Cargar unidades
    const cursos = getCursos();
    const curso = cursos.find(c => c.id === parseInt(cursoId));
    
    selectUnidad.innerHTML = '<option value="">Seleccione una unidad</option>';
    if (curso && curso.unidades) {
        curso.unidades.forEach(unidad => {
            const option = document.createElement('option');
            option.value = unidad.id;
            option.textContent = unidad.nombre;
            selectUnidad.appendChild(option);
        });
    }
    
    // Cargar profesores del curso
    const instructores = getInstructores();
    const profesoresCurso = instructores.filter(p => p.cursoId === parseInt(cursoId));
    
    selectProfesor.innerHTML = '<option value="">Seleccione un profesor</option>';
    profesoresCurso.forEach(profesor => {
        const option = document.createElement('option');
        option.value = profesor.id;
        option.textContent = profesor.nombre;
        selectProfesor.appendChild(option);
    });
}

// Guardar actividad
function saveActividad(e) {
    e.preventDefault();
    
    if (!validateActividadForm()) {
        return;
    }
    
    const id = document.getElementById('actividadId').value;
    const cursoId = parseInt(document.getElementById('actividadCurso').value);
    const unidadId = parseInt(document.getElementById('actividadUnidad').value);
    const profesorId = parseInt(document.getElementById('actividadProfesor').value);
    const fecha = document.getElementById('actividadFechaInput').value;
    const horaInicio = document.getElementById('actividadHoraInicio').value;
    const horaFin = document.getElementById('actividadHoraFin').value;
    const descripcion = document.getElementById('actividadDescripcion').value;
    
    // Validar que la hora fin sea mayor que la hora inicio
    if (horaFin <= horaInicio) {
        showFormError('actividadHoraFinError', 'La hora fin debe ser mayor que la hora inicio');
        return;
    }
    
    // Validar que no haya conflicto de horarios
    if (tieneConflictoHorario(cursoId, fecha, horaInicio, horaFin, id)) {
        showFormError('actividadHoraFinError', 'Ya existe una actividad para este curso en el mismo horario');
        return;
    }
    
    if (id) {
        // Editar actividad existente
        const index = actividadesHorario.findIndex(a => a.id === parseInt(id));
        if (index !== -1) {
            actividadesHorario[index] = {
                ...actividadesHorario[index],
                cursoId,
                unidadId,
                profesorId,
                fecha,
                horaInicio,
                horaFin,
                descripcion
            };
        }
    } else {
        // Nueva actividad
        const nuevaActividad = {
            id: Date.now(),
            cursoId,
            unidadId,
            profesorId,
            fecha,
            horaInicio,
            horaFin,
            descripcion
        };
        actividadesHorario.push(nuevaActividad);
    }
    
    saveActividades();
    
    const alertElement = document.getElementById('actividadAlert');
    showAlert(alertElement, 'Actividad guardada correctamente', 'success');
    
    // Cerrar modal y recargar horario después de 1.5 segundos
    setTimeout(() => {
        closeActividadModal();
        renderHorario();
    }, 1500);
}

// Validar conflicto de horarios
function tieneConflictoHorario(cursoId, fecha, horaInicio, horaFin, actividadId = null) {
    return actividadesHorario.some(act => {
        // Si es la misma actividad (en edición), no considerar conflicto
        if (actividadId && act.id === parseInt(actividadId)) {
            return false;
        }
        
        // Mismo curso, misma fecha
        if (act.cursoId === cursoId && act.fecha === fecha) {
            // Verificar si hay solapamiento de horarios
            const actInicio = act.horaInicio;
            const actFin = act.horaFin;
            
            // Solapamiento si: (inicio1 < fin2) y (fin1 > inicio2)
            if (horaInicio < actFin && horaFin > actInicio) {
                return true;
            }
        }
        return false;
    });
}

// Validar formulario de actividad
function validateActividadForm() {
    let isValid = true;
    
    // Validar curso
    const cursoId = document.getElementById('actividadCurso').value;
    if (!cursoId) {
        showFormError('actividadCursoError', 'Debe seleccionar un curso');
        isValid = false;
    } else {
        hideFormError('actividadCursoError');
    }
    
    // Validar unidad
    const unidadId = document.getElementById('actividadUnidad').value;
    if (!unidadId) {
        showFormError('actividadUnidadError', 'Debe seleccionar una unidad');
        isValid = false;
    } else {
        hideFormError('actividadUnidadError');
    }
    
    // Validar profesor
    const profesorId = document.getElementById('actividadProfesor').value;
    if (!profesorId) {
        showFormError('actividadProfesorError', 'Debe seleccionar un profesor');
        isValid = false;
    } else {
        hideFormError('actividadProfesorError');
    }
    
    // Validar fecha
    const fecha = document.getElementById('actividadFechaInput').value;
    if (!fecha) {
        showFormError('actividadFechaError', 'La fecha es obligatoria');
        isValid = false;
    } else {
        hideFormError('actividadFechaError');
    }
    
    // Validar hora inicio
    const horaInicio = document.getElementById('actividadHoraInicio').value;
    if (!horaInicio) {
        showFormError('actividadHoraInicioError', 'La hora de inicio es obligatoria');
        isValid = false;
    } else {
        hideFormError('actividadHoraInicioError');
    }
    
    // Validar hora fin
    const horaFin = document.getElementById('actividadHoraFin').value;
    if (!horaFin) {
        showFormError('actividadHoraFinError', 'La hora de fin es obligatoria');
        isValid = false;
    } else {
        hideFormError('actividadHoraFinError');
    }
    
    return isValid;
}

// Ver detalle de actividad
function verActividad(id) {
    const actividad = actividadesHorario.find(a => a.id === id);
    if (!actividad) return;
    
    const cursos = getCursos();
    const instructores = getInstructores();
    
    const curso = cursos.find(c => c.id === actividad.cursoId);
    const unidad = curso?.unidades?.find(u => u.id === actividad.unidadId);
    const profesor = instructores.find(i => i.id === actividad.profesorId);
    
    const modal = document.getElementById('verActividadModal');
    const content = document.getElementById('verActividadContent');
    
    const fechaObj = new Date(actividad.fecha + 'T12:00:00');
    const fechaFormateada = fechaObj.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    content.innerHTML = `
        <div style="margin-bottom: 20px;">
            <h3 style="color: var(--primary-color); margin-bottom: 15px;">${curso ? curso.nombre : 'Curso no encontrado'}</h3>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                <div>
                    <strong>Unidad:</strong>
                    <p>${unidad ? unidad.nombre : 'No especificada'}</p>
                </div>
                <div>
                    <strong>Profesor:</strong>
                    <p>${profesor ? profesor.nombre : 'No asignado'}</p>
                </div>
                <div>
                    <strong>Fecha:</strong>
                    <p>${fechaFormateada}</p>
                </div>
                <div>
                    <strong>Horario:</strong>
                    <p>${actividad.horaInicio} - ${actividad.horaFin}</p>
                </div>
            </div>
            
            ${actividad.descripcion ? `
                <div style="margin-bottom: 20px;">
                    <strong>Descripción:</strong>
                    <p>${actividad.descripcion}</p>
                </div>
            ` : ''}
            
            <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px;">
                <button class="btn btn-primary" onclick="editarActividad(${id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-danger" onclick="eliminarActividad(${id})">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
                <button class="btn btn-warning" onclick="document.getElementById('verActividadModal').style.display='none'">
                    Cerrar
                </button>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Editar actividad desde el modal de ver
function editarActividad(id) {
    document.getElementById('verActividadModal').style.display = 'none';
    
    const actividad = actividadesHorario.find(a => a.id === id);
    if (!actividad) return;
    
    const modal = document.getElementById('actividadModal');
    const title = document.getElementById('actividadModalTitle');
    const actividadId = document.getElementById('actividadId');
    const fechaInput = document.getElementById('actividadFechaInput');
    const horaInicio = document.getElementById('actividadHoraInicio');
    const horaFin = document.getElementById('actividadHoraFin');
    const descripcion = document.getElementById('actividadDescripcion');
    const alertElement = document.getElementById('actividadAlert');
    
    // Limpiar alertas antes de editar
    if (alertElement) {
        alertElement.style.display = 'none';
        alertElement.textContent = '';
        alertElement.className = 'alert';
    }
    
    // Limpiar mensajes de error
    document.querySelectorAll('#actividadModal .error-message').forEach(el => {
        el.style.display = 'none';
        el.textContent = '';
    });
    
    // Quitar clase error de los inputs
    document.querySelectorAll('#actividadModal .form-control').forEach(el => {
        el.classList.remove('error');
    });
    
    // Cargar cursos y seleccionar el curso
    loadCursosSelectorActividad(actividad.cursoId);
    
    // Cargar unidades y profesores
    setTimeout(() => {
        document.getElementById('actividadCurso').value = actividad.cursoId;
        loadUnidadesPorCursoActividad();
        
        setTimeout(() => {
            document.getElementById('actividadUnidad').value = actividad.unidadId;
            document.getElementById('actividadProfesor').value = actividad.profesorId;
        }, 100);
    }, 100);
    
    actividadId.value = actividad.id;
    fechaInput.value = actividad.fecha;
    horaInicio.value = actividad.horaInicio;
    horaFin.value = actividad.horaFin;
    descripcion.value = actividad.descripcion || '';
    
    title.textContent = 'Editar Actividad';
    modal.style.display = 'block';
}

// Eliminar actividad
function eliminarActividad(id) {
    if (!confirm('¿Está seguro de que desea eliminar esta actividad?')) return;
    
    actividadesHorario = actividadesHorario.filter(a => a.id !== id);
    saveActividades();
    
    document.getElementById('verActividadModal').style.display = 'none';
    renderHorario();
    showToast('Actividad eliminada correctamente', 'success');
}

// Función para mostrar errores en el formulario
function showFormError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        const inputElement = errorElement.previousElementSibling;
        if (inputElement && inputElement.classList.contains('form-control')) {
            inputElement.classList.add('error');
        }
    }
}

// Función para ocultar errores del formulario
function hideFormError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.style.display = 'none';
        errorElement.textContent = '';
        
        const inputElement = errorElement.previousElementSibling;
        if (inputElement && inputElement.classList.contains('form-control')) {
            inputElement.classList.remove('error');
        }
    }
}

// Función para mostrar alertas
function showAlert(alertElement, message, type) {
    if (!alertElement) return;
    
    alertElement.textContent = message;
    alertElement.className = `alert alert-${type}`;
    alertElement.style.display = 'block';
    
    // Desplazarse hasta la alerta
    alertElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Función para mostrar toasts
function showToast(message, type) {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = '';
    switch(type) {
        case 'success':
            icon = '<i class="fas fa-check-circle toast-icon"></i>';
            break;
        case 'error':
            icon = '<i class="fas fa-exclamation-circle toast-icon"></i>';
            break;
        case 'warning':
            icon = '<i class="fas fa-exclamation-triangle toast-icon"></i>';
            break;
        case 'info':
            icon = '<i class="fas fa-info-circle toast-icon"></i>';
            break;
    }
    
    toast.innerHTML = `
        ${icon}
        <div class="toast-message">${message}</div>
        <button class="toast-close">&times;</button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Mostrar toast con animación
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    // Configurar evento de cierre
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toastContainer.removeChild(toast);
            }
        }, 300);
    });
    
    // Ocultar automáticamente después de 5 segundos
    setTimeout(() => {
        if (toast.parentNode) {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toastContainer.removeChild(toast);
                }
            }, 300);
        }
    }, 5000);
}

// Función para encriptar datos
function encryptData(data) {
    return CryptoJS.AES.encrypt(data, "inventory-system-secure-key-2024").toString();
}

// Función para desencriptar datos
function decryptData(encryptedData) {
    try {
        const bytes = CryptoJS.AES.decrypt(encryptedData, "inventory-system-secure-key-2024");
        return bytes.toString(CryptoJS.enc.Utf8);
    } catch (e) {
        console.error('Error decrypting data:', e);
        return null;
    }
}

// Función para obtener cursos
function getCursos() {
    const encryptedCursos = localStorage.getItem('inventory_cursos');
    if (encryptedCursos) {
        try {
            const decrypted = decryptData(encryptedCursos);
            return JSON.parse(decrypted);
        } catch (e) {
            console.error('Error parsing cursos:', e);
            return [];
        }
    }
    return [];
}

// Función para obtener instructores
function getInstructores() {
    const encryptedInstructores = localStorage.getItem('inventory_instructores');
    if (encryptedInstructores) {
        try {
            const decrypted = decryptData(encryptedInstructores);
            return JSON.parse(decrypted);
        } catch (e) {
            console.error('Error parsing instructores:', e);
            return [];
        }
    }
    return [];
}

// Inicializar el módulo cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    // Esperar a que app.js esté completamente cargado
    setTimeout(() => {
        initializeHorarioModule();
    }, 500);
});

// Exportar funciones para uso global
window.initializeHorarioModule = initializeHorarioModule;
window.editarActividad = editarActividad;
window.eliminarActividad = eliminarActividad;
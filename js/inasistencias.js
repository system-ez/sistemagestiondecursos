// Funciones para Inasistencias
function addNewInasistencia() {
    inasistenciaModalTitle.textContent = 'Registrar Inasistencia';
    inasistenciaForm.reset();
    inasistenciaId.value = '';
    inasistenciaFecha.value = new Date().toISOString().split('T')[0];
    inasistenciaModal.style.display = 'block';
    inasistenciaAlert.style.display = 'none';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });
    
    // Cargar cursos en el selector
    loadCursosInasistenciaSelector();
    
    // Cargar personas según el tipo por defecto
    loadPersonasPorTipo();
}

function editInasistencia(id) {
    const inasistencias = getInasistencias();
    const inasistencia = inasistencias.find(i => i.id === parseInt(id));
    
    if (inasistencia) {
        inasistenciaModalTitle.textContent = 'Editar Inasistencia';
        inasistenciaId.value = inasistencia.id;
        inasistenciaFecha.value = inasistencia.fecha;
        inasistenciaTipo.value = inasistencia.tipo;
        inasistenciaJustificacion.value = inasistencia.justificacion || '';
        
        // Cargar cursos en el selector y seleccionar el curso actual
        loadCursosInasistenciaSelector(inasistencia.cursoId, inasistencia.tipo, inasistencia.personaId);
        
        inasistenciaModal.style.display = 'block';
        inasistenciaAlert.style.display = 'none';
        
        // Limpiar mensajes de error
        document.querySelectorAll('.error-message').forEach(el => {
            el.style.display = 'none';
        });
        document.querySelectorAll('.form-control').forEach(el => {
            el.classList.remove('error');
        });
    }
}

function deleteInasistencia(id) {
    const inasistencias = getInasistencias();
    const inasistencia = inasistencias.find(i => i.id === parseInt(id));
    
    if (!inasistencia) return;
    
    confirmationTitle.textContent = 'Eliminar Inasistencia';
    confirmationMessage.textContent = '¿Está seguro de que desea eliminar esta inasistencia? Esta acción no se puede deshacer.';
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        const filteredInasistencias = inasistencias.filter(i => i.id !== parseInt(id));
        saveInasistencias(filteredInasistencias);
        confirmationModal.style.display = 'none';
        showToast('Inasistencia eliminada correctamente', 'success');
        loadInasistenciasTable();
    };
}

function saveInasistencia(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validateInasistenciaForm()) {
        return;
    }
    
    const inasistencias = getInasistencias();
    const id = inasistenciaId.value ? parseInt(inasistenciaId.value) : null;
    const fecha = inasistenciaFecha.value;
    const cursoId = parseInt(inasistenciaCurso.value);
    const tipo = inasistenciaTipo.value;
    const personaId = parseInt(inasistenciaPersona.value);
    const justificacion = inasistenciaJustificacion.value.trim();
    
    if (id) {
        // Editar inasistencia existente
        const inasistenciaIndex = inasistencias.findIndex(i => i.id === id);
        if (inasistenciaIndex !== -1) {
            inasistencias[inasistenciaIndex].fecha = fecha;
            inasistencias[inasistenciaIndex].cursoId = cursoId;
            inasistencias[inasistenciaIndex].tipo = tipo;
            inasistencias[inasistenciaIndex].personaId = personaId;
            inasistencias[inasistenciaIndex].justificacion = justificacion;
            
            saveInasistencias(inasistencias);
            showAlert(inasistenciaAlert, 'Inasistencia actualizada correctamente', 'success');
            
            // Recargar tabla de inasistencias después de un breve retraso
            setTimeout(() => {
                inasistenciaModal.style.display = 'none';
                loadInasistenciasTable();
            }, 1500);
        }
    } else {
        // Agregar nueva inasistencia
        const newInasistencia = {
            id: Date.now(), // ID único basado en timestamp
            fecha: fecha,
            cursoId: cursoId,
            tipo: tipo,
            personaId: personaId,
            justificacion: justificacion
        };
        
        inasistencias.push(newInasistencia);
        saveInasistencias(inasistencias);
        showAlert(inasistenciaAlert, 'Inasistencia registrada correctamente', 'success');
        
        // Recargar tabla de inasistencias después de un breve retraso
        setTimeout(() => {
            inasistenciaModal.style.display = 'none';
            loadInasistenciasTable();
        }, 1500);
    }
}

function validateInasistenciaForm() {
    let isValid = true;
    
    // Validar fecha
    const fecha = inasistenciaFecha.value;
    if (!fecha) {
        showFormError('inasistenciaFechaError', 'La fecha es obligatoria');
        isValid = false;
    } else {
        hideFormError('inasistenciaFechaError');
    }
    
    // Validar curso
    const cursoId = inasistenciaCurso.value;
    if (!cursoId) {
        showFormError('inasistenciaCursoError', 'Debe seleccionar un curso');
        isValid = false;
    } else {
        hideFormError('inasistenciaCursoError');
    }
    
    // Validar persona
    const personaId = inasistenciaPersona.value;
    if (!personaId) {
        showFormError('inasistenciaPersonaError', 'Debe seleccionar una persona');
        isValid = false;
    } else {
        hideFormError('inasistenciaPersonaError');
    }
    
    return isValid;
}

function loadInasistenciasTable(page = 1) {
    currentInasistenciasPage = page;
    const inasistencias = getInasistencias();
    const estudiantes = getEstudiantes();
    const instructores = getInstructores();
    const cursos = getCursos();
    const searchText = searchInasistencias.value.toLowerCase();
    
    // Filtrar inasistencias si hay texto de búsqueda
    filteredInasistencias = filterData(inasistencias, searchText, 'inasistencias');
    
    // Paginar resultados
    const pagination = paginateArray(filteredInasistencias, page, ITEMS_PER_PAGE);
    const paginatedInasistencias = pagination.items;
    
    inasistenciasTableBody.innerHTML = '';
    
    // Eliminar controles de paginación existentes
    document.querySelectorAll('.pagination-controls').forEach(el => {
        if (el.closest('#inasistencias')) {
            el.remove();
        }
    });
    
    if (paginatedInasistencias.length === 0) {
        inasistenciasTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No hay inasistencias registradas</td></tr>';
        return;
    }
    
    paginatedInasistencias.forEach(inasistencia => {
        const tr = document.createElement('tr');
        const curso = cursos.find(c => c.id === inasistencia.cursoId);
        const cursoNombre = curso ? curso.nombre : 'Curso no encontrado';
        
        let personaNombre = '';
        if (inasistencia.tipo === 'estudiante') {
            const estudiante = estudiantes.find(e => e.id === inasistencia.personaId);
            personaNombre = estudiante ? estudiante.nombre : 'Estudiante no encontrado';
        } else {
            const instructor = instructores.find(i => i.id === inasistencia.personaId);
            personaNombre = instructor ? instructor.nombre : 'Profesor no encontrado';
        }
        
        const tipoTexto = inasistencia.tipo === 'estudiante' ? 'Estudiante' : 'Profesor';
        
        tr.innerHTML = `
            <td>${inasistencia.fecha}</td>
            <td>${cursoNombre}</td>
            <td>${personaNombre}</td>
            <td>${tipoTexto}</td>
            <td>${inasistencia.justificacion || '-'}</td>
            <td>
                <button class="btn btn-sm btn-primary edit-inasistencia" data-id="${inasistencia.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm btn-danger delete-inasistencia" data-id="${inasistencia.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        
        inasistenciasTableBody.appendChild(tr);
    });
    
    // Agregar controles de paginación
    if (pagination.totalPages > 1) {
        const paginationControls = createPaginationControls(page, pagination.totalPages, 'inasistencias');
        inasistenciasTableBody.parentNode.insertAdjacentHTML('afterend', paginationControls);
        
        // Agregar event listeners a los botones de paginación
        setTimeout(() => {
            document.querySelectorAll('.pagination-btn').forEach(btn => {
                btn.addEventListener('click', handlePaginationClick);
            });
        }, 100);
    }
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.edit-inasistencia').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const inasistenciaId = e.currentTarget.getAttribute('data-id');
            editInasistencia(inasistenciaId);
        });
    });
    
    document.querySelectorAll('.delete-inasistencia').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const inasistenciaId = e.currentTarget.getAttribute('data-id');
            deleteInasistencia(inasistenciaId);
        });
    });
}

function loadCursosInasistenciaSelector(selectedId = null, tipo = null, personaId = null) {
    const cursos = getCursos();
    inasistenciaCurso.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Seleccione un curso';
    inasistenciaCurso.appendChild(defaultOption);
    
    cursos.forEach(curso => {
        const option = document.createElement('option');
        option.value = curso.id;
        option.textContent = curso.nombre;
        if (selectedId && curso.id === selectedId) {
            option.selected = true;
        }
        inasistenciaCurso.appendChild(option);
    });
    
    // Si hay un curso seleccionado, cargar las personas de ese curso
    if (selectedId) {
        loadPersonasPorCurso(selectedId, tipo, personaId);
    }
}

function loadPersonasPorTipo() {
    const tipo = inasistenciaTipo.value;
    const cursoId = inasistenciaCurso.value;
    
    inasistenciaPersona.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = `Seleccione un ${tipo === 'estudiante' ? 'estudiante' : 'profesor'}`;
    inasistenciaPersona.appendChild(defaultOption);
    
    if (cursoId) {
        if (tipo === 'estudiante') {
            // Cargar estudiantes del curso seleccionado
            const estudiantes = getEstudiantes();
            const estudiantesDelCurso = estudiantes.filter(e => 
                e.cursoId === parseInt(cursoId) && e.activo
            );
            
            if (estudiantesDelCurso.length === 0) {
                const noStudentsOption = document.createElement('option');
                noStudentsOption.value = '';
                noStudentsOption.textContent = 'No hay estudiantes en este curso';
                noStudentsOption.disabled = true;
                inasistenciaPersona.appendChild(noStudentsOption);
            } else {
                estudiantesDelCurso.forEach(estudiante => {
                    const option = document.createElement('option');
                    option.value = estudiante.id;
                    option.textContent = `${estudiante.nombre} (${estudiante.cedula})`;
                    inasistenciaPersona.appendChild(option);
                });
            }
        } else {
            // Cargar profesores del curso seleccionado
            const instructores = getInstructores();
            const instructoresDelCurso = instructores.filter(i => 
                i.cursoId === parseInt(cursoId)
            );
            
            if (instructoresDelCurso.length === 0) {
                const noInstructorsOption = document.createElement('option');
                noInstructorsOption.value = '';
                noInstructorsOption.textContent = 'No hay profesores en este curso';
                noInstructorsOption.disabled = true;
                inasistenciaPersona.appendChild(noInstructorsOption);
            } else {
                instructoresDelCurso.forEach(instructor => {
                    const option = document.createElement('option');
                    option.value = instructor.id;
                    option.textContent = instructor.nombre;
                    inasistenciaPersona.appendChild(option);
                });
            }
        }
    }
    
    // Habilitar o deshabilitar el selector de personas según si hay curso seleccionado
    inasistenciaPersona.disabled = !cursoId;
}

function loadPersonasPorCurso(cursoId = null, tipo = null, personaSeleccionadaId = null) {
    const cursoSeleccionadoId = cursoId || inasistenciaCurso.value;
    const tipoSeleccionado = tipo || inasistenciaTipo.value;
    
    inasistenciaPersona.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = `Seleccione un ${tipoSeleccionado === 'estudiante' ? 'estudiante' : 'profesor'}`;
    inasistenciaPersona.appendChild(defaultOption);
    
    if (cursoSeleccionadoId) {
        if (tipoSeleccionado === 'estudiante') {
            // Cargar estudiantes del curso seleccionado
            const estudiantes = getEstudiantes();
            const estudiantesDelCurso = estudiantes.filter(e => 
                e.cursoId === parseInt(cursoSeleccionadoId) && e.activo
            );
            
            if (estudiantesDelCurso.length === 0) {
                const noStudentsOption = document.createElement('option');
                noStudentsOption.value = '';
                noStudentsOption.textContent = 'No hay estudiantes en este curso';
                noStudentsOption.disabled = true;
                inasistenciaPersona.appendChild(noStudentsOption);
            } else {
                estudiantesDelCurso.forEach(estudiante => {
                    const option = document.createElement('option');
                    option.value = estudiante.id;
                    option.textContent = `${estudiante.nombre} (${estudiante.cedula})`;
                    if (personaSeleccionadaId && estudiante.id === personaSeleccionadaId) {
                        option.selected = true;
                    }
                    inasistenciaPersona.appendChild(option);
                });
            }
        } else {
            // Cargar profesores del curso seleccionado
            const instructores = getInstructores();
            const instructoresDelCurso = instructores.filter(i => 
                i.cursoId === parseInt(cursoSeleccionadoId)
            );
            
            if (instructoresDelCurso.length === 0) {
                const noInstructorsOption = document.createElement('option');
                noInstructorsOption.value = '';
                noInstructorsOption.textContent = 'No hay profesores en este curso';
                noInstructorsOption.disabled = true;
                inasistenciaPersona.appendChild(noInstructorsOption);
            } else {
                instructoresDelCurso.forEach(instructor => {
                    const option = document.createElement('option');
                    option.value = instructor.id;
                    option.textContent = instructor.nombre;
                    if (personaSeleccionadaId && instructor.id === personaSeleccionadaId) {
                        option.selected = true;
                    }
                    inasistenciaPersona.appendChild(option);
                });
            }
        }
    }
    
    // Habilitar o deshabilitar el selector de personas según si hay curso seleccionado
    inasistenciaPersona.disabled = !cursoSeleccionadoId;
}
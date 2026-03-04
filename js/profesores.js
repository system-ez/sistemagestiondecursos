// Funciones para Profesores
function addNewInstructor() {
    instructorModalTitle.textContent = 'Agregar Nuevo Profesor';
    instructorForm.reset();
    instructorId.value = '';
    instructorModal.style.display = 'block';
    instructorAlert.style.display = 'none';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });
    
    // Cargar cursos en el selector
    loadCursosInstructorSelector();
}

function editInstructor(id) {
    const instructores = getInstructores();
    const instructor = instructores.find(i => i.id === parseInt(id));
    
    if (instructor) {
        instructorModalTitle.textContent = 'Editar Profesor';
        instructorId.value = instructor.id;
        document.getElementById('instructorNombre').value = instructor.nombre;
        document.getElementById('instructorEmail').value = instructor.email;
        document.getElementById('instructorTelefono').value = instructor.telefono;
        document.getElementById('instructorEspecialidad').value = instructor.especialidad;
        document.getElementById('instructorEstado').value = instructor.estado;
        
        // Cargar cursos en el selector y seleccionar el curso actual
        loadCursosInstructorSelector(instructor.cursoId);
        
        instructorModal.style.display = 'block';
        instructorAlert.style.display = 'none';
        
        // Limpiar mensajes de error
        document.querySelectorAll('.error-message').forEach(el => {
            el.style.display = 'none';
        });
        document.querySelectorAll('.form-control').forEach(el => {
            el.classList.remove('error');
        });
    }
}

function deleteInstructor(id) {
    const instructores = getInstructores();
    const instructor = instructores.find(i => i.id === parseInt(id));
    
    if (!instructor) return;
    
    confirmationTitle.textContent = 'Eliminar Profesor';
    confirmationMessage.textContent = `¿Está seguro de que desea eliminar al profesor "${instructor.nombre}"? Esta acción no se puede deshacer.`;
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        const filteredInstructores = instructores.filter(i => i.id !== parseInt(id));
        saveInstructores(filteredInstructores);
        confirmationModal.style.display = 'none';
        showToast('Profesor eliminado correctamente', 'success');
        loadInstructoresTable();
    };
}

function saveInstructor(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validateInstructorForm()) {
        return;
    }
    
    const instructores = getInstructores();
    const id = instructorId.value ? parseInt(instructorId.value) : null;
    const nombre = document.getElementById('instructorNombre').value.trim();
    const email = document.getElementById('instructorEmail').value.trim();
    const telefono = document.getElementById('instructorTelefono').value.trim();
    const especialidad = document.getElementById('instructorEspecialidad').value.trim();
    const cursoId = parseInt(document.getElementById('instructorCurso').value);
    const estado = document.getElementById('instructorEstado').value;
    
    // Validar que el email sea único
    const existingInstructor = instructores.find(i => i.email.toLowerCase() === email.toLowerCase() && i.id !== id);
    if (existingInstructor) {
        showFormError('instructorEmailError', 'El correo electrónico ya está registrado');
        return;
    }
    
    if (id) {
        // Editar profesor existente
        const instructorIndex = instructores.findIndex(i => i.id === id);
        if (instructorIndex !== -1) {
            instructores[instructorIndex].nombre = nombre;
            instructores[instructorIndex].email = email;
            instructores[instructorIndex].telefono = telefono;
            instructores[instructorIndex].especialidad = especialidad;
            instructores[instructorIndex].cursoId = cursoId;
            instructores[instructorIndex].estado = estado;
            
            saveInstructores(instructores);
            showAlert(instructorAlert, 'Profesor actualizado correctamente', 'success');
            
            // Recargar tabla de profesores después de un breve retraso
            setTimeout(() => {
                instructorModal.style.display = 'none';
                loadInstructoresTable();
            }, 1500);
        }
    } else {
        // Agregar nuevo profesor
        const newInstructor = {
            id: Date.now(), // ID único basado en timestamp
            nombre: nombre,
            email: email,
            telefono: telefono,
            especialidad: especialidad,
            cursoId: cursoId,
            estado: estado
        };
        
        instructores.push(newInstructor);
        saveInstructores(instructores);
        showAlert(instructorAlert, 'Profesor agregado correctamente', 'success');
        
        // Recargar tabla de profesores después de un breve retraso
        setTimeout(() => {
            instructorModal.style.display = 'none';
            loadInstructoresTable();
        }, 1500);
    }
}

function validateInstructorForm() {
    let isValid = true;
    
    // Validar nombre
    const nombre = document.getElementById('instructorNombre').value.trim();
    if (!nombre) {
        showFormError('instructorNombreError', 'El nombre es obligatorio');
        isValid = false;
    } else {
        hideFormError('instructorNombreError');
    }
    
    // Validar email
    const email = document.getElementById('instructorEmail').value.trim();
    if (!email) {
        showFormError('instructorEmailError', 'El email es obligatorio');
        isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormError('instructorEmailError', 'El formato del email no es válido');
        isValid = false;
    } else {
        hideFormError('instructorEmailError');
    }
    
    // Validar teléfono
    const telefono = document.getElementById('instructorTelefono').value.trim();
    if (!telefono) {
        showFormError('instructorTelefonoError', 'El teléfono es obligatorio');
        isValid = false;
    } else if (!/^\d+$/.test(telefono)) {
        showFormError('instructorTelefonoError', 'El teléfono debe contener solo números');
        isValid = false;
    } else if (telefono.length !== 10) {
        showFormError('instructorTelefonoError', 'El teléfono debe tener 10 dígitos');
        isValid = false;
    } else {
        hideFormError('instructorTelefonoError');
    }
    
    // Validar especialidad
    const especialidad = document.getElementById('instructorEspecialidad').value.trim();
    if (!especialidad) {
        showFormError('instructorEspecialidadError', 'La especialidad es obligatoria');
        isValid = false;
    } else {
        hideFormError('instructorEspecialidadError');
    }
    
    // Validar curso
    const cursoId = document.getElementById('instructorCurso').value;
    if (!cursoId) {
        showFormError('instructorCursoError', 'Debe seleccionar un curso');
        isValid = false;
    } else {
        hideFormError('instructorCursoError');
    }
    
    return isValid;
}

function loadInstructoresTable(page = 1) {
    currentInstructoresPage = page;
    const instructores = getInstructores();
    const cursos = getCursos();
    const searchText = searchInstructores.value.toLowerCase();
    
    // Filtrar profesores si hay texto de búsqueda
    filteredInstructores = filterData(instructores, searchText, 'instructores');
    
    // Paginar resultados
    const pagination = paginateArray(filteredInstructores, page, ITEMS_PER_PAGE);
    const paginatedInstructores = pagination.items;
    
    instructoresTableBody.innerHTML = '';
    
    // Eliminar controles de paginación existentes
    document.querySelectorAll('.pagination-controls').forEach(el => {
        if (el.closest('#instructores')) {
            el.remove();
        }
    });
    
    if (paginatedInstructores.length === 0) {
        instructoresTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No hay profesores registrados</td></tr>';
        return;
    }
    
    paginatedInstructores.forEach(instructor => {
        const tr = document.createElement('tr');
        const curso = cursos.find(c => c.id === instructor.cursoId);
        const cursoNombre = curso ? curso.nombre : 'Curso no encontrado';
        const estadoTexto = instructor.estado === 'activo' ? 'Activo' : 'De Vacaciones';
        const estadoClass = instructor.estado === 'activo' ? 'status-paid' : 'status-pending';
        
        tr.innerHTML = `
            <td>${instructor.nombre}</td>
            <td>${instructor.email}</td>
            <td>+58 ${instructor.telefono}</td>
            <td>${instructor.especialidad}</td>
            <td>${cursoNombre}</td>
            <td><span class="payment-status ${estadoClass}">${estadoTexto}</span></td>
            <td>
                <button class="btn btn-sm btn-primary edit-instructor" data-id="${instructor.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm btn-danger delete-instructor" data-id="${instructor.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        
        instructoresTableBody.appendChild(tr);
    });
    
    // Agregar controles de paginación
    if (pagination.totalPages > 1) {
        const paginationControls = createPaginationControls(page, pagination.totalPages, 'instructores');
        instructoresTableBody.parentNode.insertAdjacentHTML('afterend', paginationControls);
        
        // Agregar event listeners a los botones de paginación
        setTimeout(() => {
            document.querySelectorAll('.pagination-btn').forEach(btn => {
                btn.addEventListener('click', handlePaginationClick);
            });
        }, 100);
    }
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.edit-instructor').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const instructorId = e.currentTarget.getAttribute('data-id');
            editInstructor(instructorId);
        });
    });
    
    document.querySelectorAll('.delete-instructor').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const instructorId = e.currentTarget.getAttribute('data-id');
            deleteInstructor(instructorId);
        });
    });
}

function loadCursosInstructorSelector(selectedId = null) {
    const cursos = getCursos();
    instructorCurso.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Seleccione un curso';
    instructorCurso.appendChild(defaultOption);
    
    cursos.forEach(curso => {
        const option = document.createElement('option');
        option.value = curso.id;
        option.textContent = curso.nombre;
        if (selectedId && curso.id === selectedId) {
            option.selected = true;
        }
        instructorCurso.appendChild(option);
    });
}
// Funciones para Pagos
function addNewPago() {
    pagoModalTitle.textContent = 'Agregar Nuevo Pago';
    pagoForm.reset();
    pagoId.value = '';
    pagoFecha.value = new Date().toISOString().split('T')[0];
    pagoModal.style.display = 'block';
    pagoAlert.style.display = 'none';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });
    
    // Cargar cursos en el selector
    loadCursosPagoSelector();
    
    // Cargar estudiantes si ya hay un curso seleccionado por defecto
    if (pagoCurso.value) {
        loadEstudiantesPorCurso();
    }
    
    // Agregar event listener para cambios en el selector de cursos
    pagoCurso.addEventListener('change', function() {
        loadEstudiantesPorCurso();
    });
}

function editPago(id) {
    const pagos = getPagos();
    const pago = pagos.find(p => p.id === parseInt(id));
    
    if (pago) {
        pagoModalTitle.textContent = 'Editar Pago';
        pagoId.value = pago.id;
        pagoMonto.value = pago.monto;
        pagoFecha.value = pago.fechaPago;
        pagoMetodo.value = pago.metodoPago;
        pagoEstado.value = pago.estado;
        
        // Cargar cursos en el selector y seleccionar el curso actual
        loadCursosPagoSelector(pago.cursoId, pago.estudianteId);
        
        pagoModal.style.display = 'block';
        pagoAlert.style.display = 'none';
        
        // Limpiar mensajes de error
        document.querySelectorAll('.error-message').forEach(el => {
            el.style.display = 'none';
        });
        document.querySelectorAll('.form-control').forEach(el => {
            el.classList.remove('error');
        });
    }
}

function togglePagoEstado(id) {
    const pagos = getPagos();
    const pagoIndex = pagos.findIndex(p => p.id === parseInt(id));
    
    if (pagoIndex !== -1) {
        pagos[pagoIndex].estado = pagos[pagoIndex].estado === 'pagado' ? 'pendiente' : 'pagado';
        savePagos(pagos);
        showToast(`Estado de pago actualizado a ${pagos[pagoIndex].estado}`, 'success');
        loadPagosTable();
    }
}

function deletePago(id) {
    const pagos = getPagos();
    const pago = pagos.find(p => p.id === parseInt(id));
    
    if (!pago) return;
    
    confirmationTitle.textContent = 'Eliminar Pago';
    confirmationMessage.textContent = '¿Está seguro de que desea eliminar este pago? Esta acción no se puede deshacer.';
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        const filteredPagos = pagos.filter(p => p.id !== parseInt(id));
        savePagos(filteredPagos);
        confirmationModal.style.display = 'none';
        showToast('Pago eliminado correctamente', 'success');
        loadPagosTable();
    };
}

function savePago(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validatePagoForm()) {
        return;
    }
    
    const pagos = getPagos();
    const id = pagoId.value ? parseInt(pagoId.value) : null;
    const cursoId = parseInt(pagoCurso.value);
    const estudianteId = parseInt(pagoEstudiante.value);
    const monto = parseFloat(pagoMonto.value);
    const fechaPago = pagoFecha.value;
    const metodoPago = pagoMetodo.value;
    const estado = pagoEstado.value;
    
    if (id) {
        // Editar pago existente
        const pagoIndex = pagos.findIndex(p => p.id === id);
        if (pagoIndex !== -1) {
            pagos[pagoIndex].cursoId = cursoId;
            pagos[pagoIndex].estudianteId = estudianteId;
            pagos[pagoIndex].monto = monto;
            pagos[pagoIndex].fechaPago = fechaPago;
            pagos[pagoIndex].metodoPago = metodoPago;
            pagos[pagoIndex].estado = estado;
            
            savePagos(pagos);
            showAlert(pagoAlert, 'Pago actualizado correctamente', 'success');
            
            // Recargar tabla de pagos después de un breve retraso
            setTimeout(() => {
                pagoModal.style.display = 'none';
                loadPagosTable();
            }, 1500);
        }
    } else {
        // Agregar nuevo pago
        const newPago = {
            id: Date.now(), // ID único basado en timestamp
            cursoId: cursoId,
            estudianteId: estudianteId,
            monto: monto,
            fechaPago: fechaPago,
            metodoPago: metodoPago,
            estado: estado
        };
        
        pagos.push(newPago);
        savePagos(pagos);
        showAlert(pagoAlert, 'Pago agregado correctamente', 'success');
        
        // Recargar tabla de pagos después de un breve retraso
        setTimeout(() => {
            pagoModal.style.display = 'none';
            loadPagosTable();
        }, 1500);
    }
}

function validatePagoForm() {
    let isValid = true;
    
    // Validar curso
    const cursoId = pagoCurso.value;
    if (!cursoId) {
        showFormError('pagoCursoError', 'Debe seleccionar un curso');
        isValid = false;
    } else {
        hideFormError('pagoCursoError');
    }
    
    // Validar estudiante
    const estudianteId = pagoEstudiante.value;
    if (!estudianteId) {
        showFormError('pagoEstudianteError', 'Debe seleccionar un estudiante');
        isValid = false;
    } else {
        hideFormError('pagoEstudianteError');
    }
    
    // Validar monto
    const monto = pagoMonto.value;
    if (!monto || monto <= 0) {
        showFormError('pagoMontoError', 'El monto debe ser un número positivo');
        isValid = false;
    } else {
        hideFormError('pagoMontoError');
    }
    
    // Validar fecha
    const fechaPago = pagoFecha.value;
    if (!fechaPago) {
        showFormError('pagoFechaError', 'La fecha de pago es obligatoria');
        isValid = false;
    } else {
        hideFormError('pagoFechaError');
    }
    
    return isValid;
}

function loadPagosTable(page = 1) {
    currentPagosPage = page;
    const pagos = getPagos();
    const estudiantes = getEstudiantes();
    const cursos = getCursos();
    const searchText = searchPagos.value.toLowerCase();
    
    // Filtrar pagos si hay texto de búsqueda
    filteredPagos = filterData(pagos, searchText, 'pagos');
    
    // Paginar resultados
    const pagination = paginateArray(filteredPagos, page, ITEMS_PER_PAGE);
    const paginatedPagos = pagination.items;
    
    pagosTableBody.innerHTML = '';
    
    // Eliminar controles de paginación existentes
    document.querySelectorAll('.pagination-controls').forEach(el => {
        if (el.closest('#pagos')) {
            el.remove();
        }
    });
    
    if (paginatedPagos.length === 0) {
        pagosTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No hay pagos registrados</td></tr>';
        return;
    }
    
    paginatedPagos.forEach(pago => {
        const tr = document.createElement('tr');
        const estudiante = estudiantes.find(e => e.id === pago.estudianteId);
        const curso = cursos.find(c => c.id === pago.cursoId);
        
        const estudianteNombre = estudiante ? estudiante.nombre : 'Estudiante no encontrado';
        const cursoNombre = curso ? curso.nombre : 'Curso no encontrado';
        const metodoPagoTexto = pago.metodoPago === 'efectivo' ? 'Efectivo' : 'Transferencia';
        const estadoClass = pago.estado === 'pagado' ? 'status-paid' : 'status-pending';
        const estadoTexto = pago.estado === 'pagado' ? 'Pagado' : 'Pendiente';
        
        tr.innerHTML = `
            <td>${estudianteNombre}</td>
            <td>${cursoNombre}</td>
            <td>$${pago.monto.toFixed(2)}</td>
            <td>${pago.fechaPago}</td>
            <td>${metodoPagoTexto}</td>
            <td><span class="payment-status ${estadoClass}">${estadoTexto}</span></td>
            <td>
                <button class="btn btn-sm btn-primary edit-pago" data-id="${pago.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm ${pago.estado === 'pagado' ? 'btn-warning' : 'btn-success'} toggle-pago" data-id="${pago.id}">
                    <i class="fas ${pago.estado === 'pagado' ? 'fa-clock' : 'fa-check'}"></i> ${pago.estado === 'pagado' ? 'Pendiente' : 'Pagado'}
                </button>
                <button class="btn btn-sm btn-danger delete-pago" data-id="${pago.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        
        pagosTableBody.appendChild(tr);
    });
    
    // Agregar controles de paginación
    if (pagination.totalPages > 1) {
        const paginationControls = createPaginationControls(page, pagination.totalPages, 'pagos');
        pagosTableBody.parentNode.insertAdjacentHTML('afterend', paginationControls);
        
        // Agregar event listeners a los botones de paginación
        setTimeout(() => {
            document.querySelectorAll('.pagination-btn').forEach(btn => {
                btn.addEventListener('click', handlePaginationClick);
            });
        }, 100);
    }
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.edit-pago').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const pagoId = e.currentTarget.getAttribute('data-id');
            editPago(pagoId);
        });
    });
    
    document.querySelectorAll('.toggle-pago').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const pagoId = e.currentTarget.getAttribute('data-id');
            togglePagoEstado(pagoId);
        });
    });
    
    document.querySelectorAll('.delete-pago').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const pagoId = e.currentTarget.getAttribute('data-id');
            deletePago(pagoId);
        });
    });
}

function loadCursosPagoSelector(selectedId = null, estudianteId = null) {
    const cursos = getCursos();
    pagoCurso.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Seleccione un curso';
    pagoCurso.appendChild(defaultOption);
    
    cursos.forEach(curso => {
        const option = document.createElement('option');
        option.value = curso.id;
        option.textContent = curso.nombre;
        if (selectedId && curso.id === selectedId) {
            option.selected = true;
        }
        pagoCurso.appendChild(option);
    });
    
    // Si hay un curso seleccionado, cargar los estudiantes de ese curso
    if (selectedId) {
        loadEstudiantesPorCurso(selectedId, estudianteId);
    }
}

function loadEstudiantesPorCurso(cursoId = null, estudianteSeleccionadoId = null) {
    const cursoSeleccionadoId = cursoId || pagoCurso.value;
    const estudiantes = getEstudiantes();
    
    pagoEstudiante.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Seleccione un estudiante';
    pagoEstudiante.appendChild(defaultOption);
    
    if (cursoSeleccionadoId) {
        // Filtrar estudiantes por el curso seleccionado y que estén activos
        const estudiantesDelCurso = estudiantes.filter(e => 
            e.cursoId === parseInt(cursoSeleccionadoId) && e.activo
        );
        
        if (estudiantesDelCurso.length === 0) {
            const noStudentsOption = document.createElement('option');
            noStudentsOption.value = '';
            noStudentsOption.textContent = 'No hay estudiantes en este curso';
            noStudentsOption.disabled = true;
            pagoEstudiante.appendChild(noStudentsOption);
        } else {
            estudiantesDelCurso.forEach(estudiante => {
                const option = document.createElement('option');
                option.value = estudiante.id;
                option.textContent = `${estudiante.nombre} (${estudiante.cedula})`;
                if (estudianteSeleccionadoId && estudiante.id === estudianteSeleccionadoId) {
                    option.selected = true;
                }
                pagoEstudiante.appendChild(option);
            });
        }
    }
    
    // Habilitar o deshabilitar el selector de estudiantes según si hay curso seleccionado
    pagoEstudiante.disabled = !cursoSeleccionadoId;
}
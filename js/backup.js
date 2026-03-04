//backup.js - CÓDIGO ACTUALIZADO CON SOPORTE PARA HORARIO Y CORRECCIÓN DE DOBLE CARGA

// Variables globales para el módulo de copias de seguridad
let backupHistory = [];
let currentBackupAction = null;
let currentBackupIndex = null;
let currentBackupData = null;

// Inicializar el módulo de copias de seguridad
function initializeBackupModule() {
    console.log('Inicializando módulo de backup...');
    
    // Cargar historial de copias de seguridad
    loadBackupHistory();
    
    // Configurar event listeners
    setupBackupEventListeners();
    
    console.log('Módulo de backup inicializado correctamente');
}

// Configurar event listeners para el módulo de copias de seguridad
function setupBackupEventListeners() {
    console.log('Configurando event listeners de backup...');
    
    // Botón flotante
    const backupFloatingBtn = document.getElementById('backupFloatingBtn');
    const backupModal = document.getElementById('backupModal');
    const backupClose = document.querySelector('.backup-close');
    
    if (backupFloatingBtn) {
        console.log('Botón flotante encontrado');
        backupFloatingBtn.addEventListener('click', function() {
            console.log('Botón de backup clickeado');
            if (backupModal) {
                backupModal.style.display = 'block';
                console.log('Modal mostrado');
                // Actualizar el historial al abrir el modal
                loadBackupHistory();
                
                // IMPORTANTE: Limpiar el input de archivo al abrir el modal
                const backupFileInput = document.getElementById('backupFileInput');
                if (backupFileInput) {
                    backupFileInput.value = '';
                }
            } else {
                console.error('Modal no encontrado');
            }
        });
    } else {
        console.error('Botón flotante no encontrado');
    }
    
    if (backupClose) {
        backupClose.addEventListener('click', function() {
            backupModal.style.display = 'none';
        });
    }
    
    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', function(event) {
        if (event.target === backupModal) {
            backupModal.style.display = 'none';
        }
        if (event.target === document.getElementById('backupConfirmationModal')) {
            document.getElementById('backupConfirmationModal').style.display = 'none';
        }
    });
    
    // Botón para crear copia de seguridad
    const createBackupBtn = document.getElementById('createBackupBtn');
    if (createBackupBtn) {
        createBackupBtn.addEventListener('click', createBackup);
    }
    
    // Botón para restaurar copia de seguridad
    const restoreBackupBtn = document.getElementById('restoreBackupBtn');
    const backupFileInput = document.getElementById('backupFileInput');
    
    if (restoreBackupBtn) {
        restoreBackupBtn.addEventListener('click', function() {
            // Verificar si el usuario es administrador
            if (typeof currentUser === 'undefined' || currentUser.role !== 'Administrador') {
                showToast('Solo los administradores pueden restaurar copias de seguridad', 'error');
                return;
            }
            
            // Limpiar el input antes de abrir el selector de archivos
            if (backupFileInput) {
                backupFileInput.value = '';
            }
            
            // Abrir selector de archivos
            backupFileInput.click();
        });
    }
    
    if (backupFileInput) {
        // Eliminar event listeners anteriores para evitar duplicados
        backupFileInput.removeEventListener('change', handleBackupFileUpload);
        // Agregar nuevo event listener
        backupFileInput.addEventListener('change', handleBackupFileUpload);
    }
    
    // Configurar modal de confirmación interno
    const backupConfirmYes = document.getElementById('backupConfirmYes');
    const backupConfirmNo = document.getElementById('backupConfirmNo');
    const backupConfirmationModal = document.getElementById('backupConfirmationModal');
    
    if (backupConfirmYes) {
        backupConfirmYes.addEventListener('click', function() {
            if (currentBackupAction === 'delete') {
                performDeleteBackup();
            } else if (currentBackupAction === 'restore') {
                performRestore(currentBackupData);
            }
            backupConfirmationModal.style.display = 'none';
        });
    }
    
    if (backupConfirmNo) {
        backupConfirmNo.addEventListener('click', function() {
            backupConfirmationModal.style.display = 'none';
            currentBackupAction = null;
            currentBackupIndex = null;
            currentBackupData = null;
        });
    }
    
    console.log('Event listeners de backup configurados');
}

// Mostrar confirmación interna
function showBackupConfirmation(title, message, action, index = null, data = null) {
    currentBackupAction = action;
    currentBackupIndex = index;
    currentBackupData = data;
    
    const confirmationModal = document.getElementById('backupConfirmationModal');
    const confirmationTitle = document.getElementById('backupConfirmationTitle');
    const confirmationMessage = document.getElementById('backupConfirmationMessage');
    
    if (confirmationModal && confirmationTitle && confirmationMessage) {
        confirmationTitle.textContent = title;
        confirmationMessage.textContent = message;
        confirmationModal.style.display = 'block';
    } else {
        // Fallback al modal de confirmación principal si existe
        if (typeof showConfirmation === 'function') {
            showConfirmation(title, message, function() {
                if (action === 'delete') {
                    performDeleteBackup();
                } else if (action === 'restore') {
                    performRestore(data);
                }
            });
        } else {
            // Fallback a confirm nativo
            const confirmed = confirm(`${title}\n\n${message}`);
            if (confirmed) {
                if (action === 'delete') {
                    performDeleteBackup();
                } else if (action === 'restore') {
                    performRestore(data);
                }
            }
        }
    }
}

// Cargar historial de copias de seguridad
function loadBackupHistory() {
    const backupHistoryList = document.getElementById('backupHistoryList');
    if (!backupHistoryList) {
        console.error('Elemento backupHistoryList no encontrado');
        return;
    }
    
    // Obtener historial del localStorage
    const savedHistory = localStorage.getItem('inventory_backupHistory');
    if (savedHistory) {
        try {
            // Intentar desencriptar si existe la función decryptData
            if (typeof decryptData === 'function') {
                try {
                    const decrypted = decryptData(savedHistory);
                    backupHistory = JSON.parse(decrypted);
                } catch (decryptError) {
                    console.warn('Error al desencriptar, intentando parsear directamente:', decryptError);
                    // Si falla la desencriptación, intentar parsear directamente
                    backupHistory = JSON.parse(savedHistory);
                }
            } else {
                // Si no existe decryptData, usar directamente
                backupHistory = JSON.parse(savedHistory);
            }
        } catch (e) {
            console.error('Error parsing backup history:', e);
            backupHistory = [];
        }
    } else {
        backupHistory = [];
    }
    
    // Actualizar la interfaz
    updateBackupHistoryUI();
}

// Actualizar la interfaz del historial de copias de seguridad
function updateBackupHistoryUI() {
    const backupHistoryList = document.getElementById('backupHistoryList');
    if (!backupHistoryList) return;
    
    if (backupHistory.length === 0) {
        backupHistoryList.innerHTML = `
            <div class="backup-empty-state">
                <i class="fas fa-history"></i>
                <p>No hay copias de seguridad disponibles</p>
            </div>
        `;
        return;
    }
    
    // Ordenar por fecha (más reciente primero)
    const sortedHistory = [...backupHistory].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    backupHistoryList.innerHTML = '';
    
    sortedHistory.forEach((backup, index) => {
        const backupItem = document.createElement('div');
        backupItem.className = 'backup-history-item';
        
        const date = new Date(backup.date);
        const formattedDate = date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        backupItem.innerHTML = `
            <div class="backup-history-info">
                <span class="backup-history-name">${backup.name}</span>
                <span class="backup-history-date">${formattedDate}</span>
            </div>
            <div class="backup-history-actions">
                <button class="btn btn-sm btn-primary download-backup" data-index="${sortedHistory.length - 1 - index}" title="Descargar">
                    <i class="fas fa-download"></i>
                </button>
                <button class="btn btn-sm btn-warning restore-backup" data-index="${sortedHistory.length - 1 - index}" title="Restaurar">
                    <i class="fas fa-upload"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-backup" data-index="${sortedHistory.length - 1 - index}" title="Eliminar">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        backupHistoryList.appendChild(backupItem);
    });
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.download-backup').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const index = parseInt(e.currentTarget.getAttribute('data-index'));
            downloadBackup(index);
        });
    });
    
    document.querySelectorAll('.restore-backup').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const index = parseInt(e.currentTarget.getAttribute('data-index'));
            restoreBackupFromHistory(index);
        });
    });
    
    document.querySelectorAll('.delete-backup').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const index = parseInt(e.currentTarget.getAttribute('data-index'));
            showDeleteConfirmation(index);
        });
    });
}

// Mostrar confirmación para eliminar
function showDeleteConfirmation(index) {
    if (index < 0 || index >= backupHistory.length) return;
    
    const backup = backupHistory[index];
    showBackupConfirmation(
        'Eliminar Copia de Seguridad',
        `¿Está seguro de que desea eliminar la copia de seguridad "${backup.name}"?`,
        'delete',
        index
    );
}

// Realizar eliminación de backup
function performDeleteBackup() {
    if (currentBackupIndex === null) return;
    
    backupHistory.splice(currentBackupIndex, 1);
    saveBackupHistory();
    
    if (typeof showToast === 'function') {
        showToast('Copia de seguridad eliminada', 'success');
    } else {
        alert('Copia de seguridad eliminada');
    }
    
    // Resetear variables
    currentBackupAction = null;
    currentBackupIndex = null;
}

// Crear una nueva copia de seguridad
function createBackup() {
    try {
        console.log('Creando copia de seguridad...');
        
        // Recopilar todos los datos del sistema
        const backupData = {
            version: '1.0',
            timestamp: new Date().toISOString(),
            createdBy: typeof currentUser !== 'undefined' ? currentUser.username : 'Sistema',
            data: {
                users: getUsers(),
                cursos: getCursos(),
                estudiantes: getEstudiantes(),
                instructores: getInstructores(),
                pagos: getPagos(),
                asistencias_profesores: getAsistenciasProfesores ? getAsistenciasProfesores() : [],
                calificaciones: typeof getCalificaciones === 'function' ? getCalificaciones() : [],
                inasistenciasEstudiantes: typeof getInasistenciasEstudiantes === 'function' ? getInasistenciasEstudiantes() : [],
                plantillas: typeof getPlantillas === 'function' ? getPlantillas() : [],
                certificados: typeof getCertificados === 'function' ? getCertificados() : [],
                recordatorios: typeof getRecordatorios === 'function' ? getRecordatorios() : [],
                // AGREGADOS: Datos del módulo de horario
                actividades_horario: typeof getActividadesHorario === 'function' ? getActividadesHorario() : getActividadesHorarioGlobal(),
                colores_cursos: getColoresCursos(),
                config: {
                    theme: localStorage.getItem('inventory_theme'),
                    logo: localStorage.getItem('inventory_logo')
                }
            }
        };
        
        // Crear nombre para la copia de seguridad
        const date = new Date();
        const backupName = `backup_${date.getFullYear()}-${(date.getMonth()+1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}_${date.getHours().toString().padStart(2, '0')}-${date.getMinutes().toString().padStart(2, '0')}`;
        
        // Agregar al historial
        backupHistory.push({
            name: backupName,
            date: new Date().toISOString(),
            data: backupData
        });
        
        // Guardar historial
        saveBackupHistory();
        
        // Descargar archivo
        downloadBackupFile(backupData, backupName);
        
        if (typeof showToast === 'function') {
            showToast('Copia de seguridad creada exitosamente', 'success');
        } else {
            alert('Copia de seguridad creada exitosamente');
        }
        
    } catch (error) {
        console.error('Error creating backup:', error);
        if (typeof showToast === 'function') {
            showToast('Error al crear la copia de seguridad: ' + error.message, 'error');
        } else {
            alert('Error al crear la copia de seguridad: ' + error.message);
        }
    }
}

// FUNCIÓN AUXILIAR: Obtener actividades del horario desde variable global
function getActividadesHorarioGlobal() {
    if (typeof actividadesHorario !== 'undefined') {
        return actividadesHorario;
    }
    
    // Intentar obtener del localStorage directamente
    try {
        const stored = localStorage.getItem('inventory_actividades_horario');
        if (stored) {
            if (typeof decryptData === 'function') {
                const decrypted = decryptData(stored);
                return JSON.parse(decrypted);
            }
            return JSON.parse(stored);
        }
    } catch (e) {
        console.error('Error obteniendo actividades del horario:', e);
    }
    
    return [];
}

// FUNCIÓN AUXILIAR: Obtener colores de cursos
function getColoresCursos() {
    if (typeof coloresCursos !== 'undefined' && coloresCursos instanceof Map) {
        // Convertir Map a objeto para almacenamiento
        const coloresObj = {};
        coloresCursos.forEach((value, key) => {
            coloresObj[key] = value;
        });
        return coloresObj;
    }
    
    // Si no existe la variable global, intentar obtener del localStorage
    try {
        const stored = localStorage.getItem('inventory_colores_cursos');
        if (stored) {
            if (typeof decryptData === 'function') {
                const decrypted = decryptData(stored);
                return JSON.parse(decrypted);
            }
            return JSON.parse(stored);
        }
    } catch (e) {
        console.error('Error obteniendo colores de cursos:', e);
    }
    
    return {};
}

// Descargar archivo de copia de seguridad
function downloadBackupFile(backupData, fileName) {
    try {
        const dataStr = JSON.stringify(backupData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${fileName}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error downloading backup file:', error);
        if (typeof showToast === 'function') {
            showToast('Error al descargar la copia de seguridad', 'error');
        } else {
            alert('Error al descargar la copia de seguridad');
        }
    }
}

// Descargar copia de seguridad del historial
function downloadBackup(index) {
    if (index < 0 || index >= backupHistory.length) return;
    
    const backup = backupHistory[index];
    downloadBackupFile(backup.data, backup.name);
}

// Manejar carga de archivo de copia de seguridad
function handleBackupFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // IMPORTANTE: Guardar una referencia al input y limpiarlo después
    const fileInput = event.target;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const backupData = JSON.parse(e.target.result);
            
            // Limpiar el input inmediatamente después de leer el archivo
            if (fileInput) {
                fileInput.value = '';
            }
            
            showRestoreConfirmation(backupData);
        } catch (error) {
            console.error('Error parsing backup file:', error);
            
            // Limpiar el input incluso si hay error
            if (fileInput) {
                fileInput.value = '';
            }
            
            if (typeof showToast === 'function') {
                showToast('El archivo de copia de seguridad no es válido', 'error');
            } else {
                alert('El archivo de copia de seguridad no es válido');
            }
        }
    };
    
    reader.onerror = function() {
        // Limpiar el input si hay error
        if (fileInput) {
            fileInput.value = '';
        }
        
        if (typeof showToast === 'function') {
            showToast('Error al leer el archivo', 'error');
        } else {
            alert('Error al leer el archivo');
        }
    };
    
    reader.readAsText(file);
}

// Mostrar confirmación para restaurar
function showRestoreConfirmation(backupData) {
    showBackupConfirmation(
        'Restaurar Sistema',
        '¿Está seguro de que desea restaurar el sistema desde esta copia de seguridad? TODOS los datos actuales serán reemplazados. Esta acción no se puede deshacer.',
        'restore',
        null,
        backupData
    );
}

// Restaurar copia de seguridad desde el historial
function restoreBackupFromHistory(index) {
    if (index < 0 || index >= backupHistory.length) return;
    
    // Verificar si el usuario es administrador
    if (typeof currentUser === 'undefined' || currentUser.role !== 'Administrador') {
        if (typeof showToast === 'function') {
            showToast('Solo los administradores pueden restaurar copias de seguridad', 'error');
        } else {
            alert('Solo los administradores pueden restaurar copias de seguridad');
        }
        return;
    }
    
    const backup = backupHistory[index];
    showRestoreConfirmation(backup.data);
}

// Realizar la restauración de datos
function performRestore(backupData) {
    try {
        console.log('Iniciando restauración del sistema...');
        
        // Verificar estructura del archivo de respaldo
        if (!backupData || !backupData.data || !backupData.version) {
            throw new Error('Formato de archivo de respaldo inválido');
        }
        
        // Mostrar mensaje de progreso
        if (typeof showToast === 'function') {
            showToast('Restaurando sistema... Por favor espere.', 'info');
        }
        
        // Restaurar datos principales
        if (backupData.data.users) {
            localStorage.setItem('inventory_users', encryptData(JSON.stringify(backupData.data.users)));
        }
        
        if (backupData.data.cursos) {
            localStorage.setItem('inventory_cursos', encryptData(JSON.stringify(backupData.data.cursos)));
        }
        
        if (backupData.data.estudiantes) {
            localStorage.setItem('inventory_estudiantes', encryptData(JSON.stringify(backupData.data.estudiantes)));
        }
        
        if (backupData.data.instructores) {
            localStorage.setItem('inventory_instructores', encryptData(JSON.stringify(backupData.data.instructores)));
        }
        
        if (backupData.data.pagos) {
            localStorage.setItem('inventory_pagos', encryptData(JSON.stringify(backupData.data.pagos)));
        }
        
        if (backupData.data.asistencias_profesores) {
            localStorage.setItem('inventory_asistencias_profesores', encryptData(JSON.stringify(backupData.data.asistencias_profesores)));
        }
        
        // Restaurar datos adicionales si existen
        if (backupData.data.calificaciones) {
            localStorage.setItem('inventory_calificaciones', encryptData(JSON.stringify(backupData.data.calificaciones)));
        }
        
        if (backupData.data.inasistenciasEstudiantes) {
            localStorage.setItem('inventory_inasistenciasEstudiantes', encryptData(JSON.stringify(backupData.data.inasistenciasEstudiantes)));
        }
        
        if (backupData.data.plantillas) {
            localStorage.setItem('inventory_plantillas', encryptData(JSON.stringify(backupData.data.plantillas)));
        }
        
        if (backupData.data.certificados) {
            localStorage.setItem('inventory_certificados', encryptData(JSON.stringify(backupData.data.certificados)));
        }
        
        if (backupData.data.recordatorios) {
            localStorage.setItem('inventory_recordatorios', encryptData(JSON.stringify(backupData.data.recordatorios)));
        }
        
        // AGREGADOS: Restaurar datos del módulo de horario
        if (backupData.data.actividades_horario) {
            localStorage.setItem('inventory_actividades_horario', encryptData(JSON.stringify(backupData.data.actividades_horario)));
        }
        
        if (backupData.data.colores_cursos) {
            localStorage.setItem('inventory_colores_cursos', encryptData(JSON.stringify(backupData.data.colores_cursos)));
        }
        
        // Restaurar configuración
        if (backupData.data.config) {
            if (backupData.data.config.theme) {
                localStorage.setItem('inventory_theme', backupData.data.config.theme);
            }
            if (backupData.data.config.logo) {
                localStorage.setItem('inventory_logo', backupData.data.config.logo);
            }
        }
        
        console.log('Restauración completada exitosamente');
        
        if (typeof showToast === 'function') {
            showToast('Sistema restaurado exitosamente. Recargando...', 'success');
        } else {
            alert('Sistema restaurado exitosamente. Recargando...');
        }
        
        // Recargar la página para aplicar los cambios
        setTimeout(() => {
            location.reload();
        }, 2000);
        
    } catch (error) {
        console.error('Error restoring backup:', error);
        if (typeof showToast === 'function') {
            showToast('Error al restaurar la copia de seguridad: ' + error.message, 'error');
        } else {
            alert('Error al restaurar la copia de seguridad: ' + error.message);
        }
    }
}

// Guardar historial de copias de seguridad
function saveBackupHistory() {
    try {
        const historyString = JSON.stringify(backupHistory);
        localStorage.setItem('inventory_backupHistory', encryptData(historyString));
        updateBackupHistoryUI();
    } catch (error) {
        console.error('Error saving backup history:', error);
    }
}

// Función auxiliar para mostrar confirmación (si no existe en app.js)
if (typeof showConfirmation === 'undefined') {
    function showConfirmation(title, message, callback) {
        const confirmed = confirm(`${title}\n\n${message}`);
        if (confirmed && callback) {
            callback();
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Esperar a que se carguen las funciones principales
    if (typeof getUsers !== 'function' || typeof encryptData !== 'function') {
        // Intentar de nuevo después de un tiempo
        setTimeout(function() {
            if (typeof getUsers === 'function' && typeof encryptData === 'function') {
                initializeBackupModule();
            } else {
                console.warn('Funciones necesarias no cargadas, reintentando en 2 segundos...');
                setTimeout(initializeBackupModule, 2000);
            }
        }, 500);
    } else {
        initializeBackupModule();
    }
});
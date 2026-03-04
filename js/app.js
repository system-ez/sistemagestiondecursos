// Variables globales
let currentUser = null;
let inactivityTimer = null;
const INACTIVITY_TIMEOUT = 10 * 60 * 1000; // 10 minutos en milisegundos
const encryptionKey = "inventory-system-secure-key-2024"; // Clave para cifrado

// Variables globales para paginación
let currentCursosPage = 1;
let currentEstudiantesPage = 1;
let currentInstructoresPage = 1;
let currentPagosPage = 1;
let currentUsersPage = 1;
let currentUnidadesPage = 1;
let currentInasistenciasPage = 1;
const ITEMS_PER_PAGE = 9; // Mostrar 9 elementos por página

// Variables para almacenar datos filtrados
let filteredCursos = [];
let filteredEstudiantes = [];
let filteredInstructores = [];
let filteredPagos = [];
let filteredUsers = [];
let filteredInasistencias = [];

// Elementos del DOM
const dashboardSection = document.getElementById('dashboardSection');
const userName = document.getElementById('userName');
const welcomeUserName = document.getElementById('welcomeUserName');
const headerLogo = document.getElementById('headerLogo');
const toggleDarkMode = document.getElementById('toggleDarkMode');
const darkModeText = document.getElementById('darkModeText');
const editProfileBtn = document.getElementById('editProfileBtn');
const uploadLogoBtn = document.getElementById('uploadLogoBtn');
const manageUsersBtn = document.getElementById('manageUsersBtn');
const logoutBtn = document.getElementById('logoutBtn');
const toastContainer = document.getElementById('toastContainer');
const confirmationModal = document.getElementById('confirmationModal');
const confirmationTitle = document.getElementById('confirmationTitle');
const confirmationMessage = document.getElementById('confirmationMessage');
const confirmYes = document.getElementById('confirmYes');
const confirmNo = document.getElementById('confirmNo');
const passwordStrength = document.getElementById('passwordStrength');
const passwordStrengthText = document.getElementById('passwordStrengthText');
const newPasswordStrength = document.getElementById('newPasswordStrength');
const newPasswordStrengthText = document.getElementById('newPasswordStrengthText');
const userModal = document.getElementById('userModal');
const userFormModal = document.getElementById('userFormModal');
const profileModal = document.getElementById('profileModal');
const usersTableBody = document.getElementById('usersTableBody');
const addUserBtn = document.getElementById('addUserBtn');
const userForm = document.getElementById('userForm');
const userFormTitle = document.getElementById('userFormTitle');
const userId = document.getElementById('userId');
const usernameInput = document.getElementById('usernameInput');
const userRole = document.getElementById('userRole');
const passwordInput = document.getElementById('passwordInput');
const confirmPasswordInput = document.getElementById('confirmPasswordInput');
const passwordFields = document.getElementById('passwordFields');
const cancelUserBtn = document.getElementById('cancelUserBtn');
const profileForm = document.getElementById('profileForm');
const profileUsername = document.getElementById('profileUsername');
const profileName = document.getElementById('profileName');
const currentPassword = document.getElementById('currentPassword');
const newProfilePassword = document.getElementById('newProfilePassword');
const confirmPassword = document.getElementById('confirmPassword');
const userAlert = document.getElementById('userAlert');
const userFormAlert = document.getElementById('userFormAlert');
const profileAlert = document.getElementById('profileAlert');

// Elementos del dashboard
const recentActivityList = document.getElementById('recentActivityList');
const shortcutCards = document.querySelectorAll('.shortcut-card');

// Elementos del menú móvil y sidebar
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const mobileEditProfileBtn = document.getElementById('mobileEditProfileBtn');
const mobileUploadLogoBtn = document.getElementById('mobileUploadLogoBtn');
const mobileManageUsersBtn = document.getElementById('mobileManageUsersBtn');
const mobileToggleDarkMode = document.getElementById('mobileToggleDarkMode');
const mobileDarkModeText = document.getElementById('mobileDarkModeText');
const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
const mobileUserAvatar = document.getElementById('mobileUserAvatar');
const sidebar = document.getElementById('sidebar');
const mainContent = document.getElementById('mainContent');
const sidebarLinks = document.querySelectorAll('.sidebar-link');
const contentSections = document.querySelectorAll('.content-section');

// Elementos para cursos
const addCursoBtn = document.getElementById('addCursoBtn');
const searchCursos = document.getElementById('searchCursos');
const cursosTableBody = document.getElementById('cursosTableBody');
const cursoModal = document.getElementById('cursoModal');
const cursoModalTitle = document.getElementById('cursoModalTitle');
const cursoForm = document.getElementById('cursoForm');
const cursoId = document.getElementById('cursoId');
const cursoTipo = document.getElementById('cursoTipo');
const cursoPersonalizadoFields = document.getElementById('cursoPersonalizadoFields');
const cancelCursoBtn = document.getElementById('cancelCursoBtn');
const cursoAlert = document.getElementById('cursoAlert');
const unidadesModal = document.getElementById('unidadesModal');
const unidadesModalTitle = document.getElementById('unidadesModalTitle');
const unidadesTableBody = document.getElementById('unidadesTableBody');
const addUnidadBtn = document.getElementById('addUnidadBtn');
const unidadesAlert = document.getElementById('unidadesAlert');
const unidadFormModal = document.getElementById('unidadFormModal');
const unidadFormTitle = document.getElementById('unidadFormTitle');
const unidadForm = document.getElementById('unidadForm');
const unidadId = document.getElementById('unidadId');
const cursoUnidadId = document.getElementById('cursoUnidadId');
const cancelUnidadBtn = document.getElementById('cancelUnidadBtn');
const unidadFormAlert = document.getElementById('unidadFormAlert');

// Elementos para estudiantes
const addEstudianteBtn = document.getElementById('addEstudianteBtn');
const searchEstudiantes = document.getElementById('searchEstudiantes');
const estudiantesTableBody = document.getElementById('estudiantesTableBody');
const estudianteModal = document.getElementById('estudianteModal');
const estudianteModalTitle = document.getElementById('estudianteModalTitle');
const estudianteForm = document.getElementById('estudianteForm');
const estudianteId = document.getElementById('estudianteId');
const estudianteCedula = document.getElementById('estudianteCedula');
const estudianteCurso = document.getElementById('estudianteCurso');
const cancelEstudianteBtn = document.getElementById('cancelEstudianteBtn');
const estudianteAlert = document.getElementById('estudianteAlert');

// Elementos para profesores
const addInstructorBtn = document.getElementById('addInstructorBtn');
const searchInstructores = document.getElementById('searchInstructores');
const instructoresTableBody = document.getElementById('instructoresTableBody');
const instructorModal = document.getElementById('instructorModal');
const instructorModalTitle = document.getElementById('instructorModalTitle');
const instructorForm = document.getElementById('instructorForm');
const instructorId = document.getElementById('instructorId');
const instructorNombre = document.getElementById('instructorNombre');
const instructorEmail = document.getElementById('instructorEmail');
const instructorTelefono = document.getElementById('instructorTelefono');
const instructorEspecialidad = document.getElementById('instructorEspecialidad');
const instructorCurso = document.getElementById('instructorCurso');
const instructorEstado = document.getElementById('instructorEstado');
const cancelInstructorBtn = document.getElementById('cancelInstructorBtn');
const instructorAlert = document.getElementById('instructorAlert');

// Elementos para pagos
const addPagoBtn = document.getElementById('addPagoBtn');
const searchPagos = document.getElementById('searchPagos');
const pagosTableBody = document.getElementById('pagosTableBody');
const pagoModal = document.getElementById('pagoModal');
const pagoModalTitle = document.getElementById('pagoModalTitle');
const pagoForm = document.getElementById('pagoForm');
const pagoId = document.getElementById('pagoId');
const pagoCurso = document.getElementById('pagoCurso');
const pagoEstudiante = document.getElementById('pagoEstudiante');
const pagoMonto = document.getElementById('pagoMonto');
const pagoFecha = document.getElementById('pagoFecha');
const pagoMetodo = document.getElementById('pagoMetodo');
const pagoEstado = document.getElementById('pagoEstado');
const cancelPagoBtn = document.getElementById('cancelPagoBtn');
const pagoAlert = document.getElementById('pagoAlert');

// Elementos para asistencias de profesores
const addInasistenciaBtn = document.getElementById('addInasistenciaBtn');
const searchInasistencias = document.getElementById('searchInasistencias');
const inasistenciasTableBody = document.getElementById('inasistenciasTableBody');
const inasistenciaModal = document.getElementById('inasistenciaModal');
const inasistenciaModalTitle = document.getElementById('inasistenciaModalTitle');
const inasistenciaForm = document.getElementById('inasistenciaForm');
const inasistenciaId = document.getElementById('inasistenciaId');
const inasistenciaFecha = document.getElementById('inasistenciaFecha');
const inasistenciaCurso = document.getElementById('inasistenciaCurso');
const inasistenciaProfesor = document.getElementById('inasistenciaProfesor');
const inasistenciaAsistio = document.getElementById('inasistenciaAsistio');
const inasistenciaJustificacion = document.getElementById('inasistenciaJustificacion');
const cancelInasistenciaBtn = document.getElementById('cancelInasistenciaBtn');
const inasistenciaAlert = document.getElementById('inasistenciaAlert');

// Inicialización
document.addEventListener('DOMContentLoaded', initializeApp);

function initializeApp() {
    // Verificar si hay un usuario logueado
    checkLoggedIn();
    
    // Configurar event listeners
    setupEventListeners();
    
    // Aplicar tema guardado
    applySavedTheme();
    
    // Configurar monitoreo de inactividad
    setupInactivityMonitoring();
    
    // Inicializar usuarios de ejemplo si no existen
    initializeUsers();
    
    // Inicializar cursos y estudiantes de ejemplo
    initializeCursos();
    initializeEstudiantes();
    
    // Inicializar profesores de ejemplo
    initializeInstructores();
    
    // Inicializar pagos de ejemplo
    initializePagos();
    
    // Inicializar asistencias de profesores de ejemplo
    initializeAsistenciasProfesores();
    
    // Cargar cursos en el selector de estudiantes
    loadCursosSelector();
    
    // Cargar tablas con paginación (página 1)
    loadCursosTable(1);
    loadEstudiantesTable(1);
    loadInstructoresTable(1);
    loadPagosTable(1);
    loadAsistenciasProfesoresTable(1);

    // Inicializar calificaciones
    initializeCalificaciones();
    // Inicializar inasistencias de estudiantes
    initializeInasistenciasEstudiantes();
    // Inicializar módulos de certificados
    initializePlantillas();
    initializeEditor();
    initializeRellenarCertificados();
    initializeGenerarCertificados();
    initializeRecordatoriosModule();
    initializeBackupModule()
}

function checkLoggedIn() {
    const loggedInUser = localStorage.getItem('inventory_loggedInUser');
    if (loggedInUser) {
        try {
            const decryptedUser = decryptData(loggedInUser);
            currentUser = JSON.parse(decryptedUser);
            showDashboard();
        } catch (e) {
            console.error('Error parsing logged in user:', e);
            logout();
        }
    } else {
        // Redirigir al login si no hay usuario logueado
        window.location.href = 'login.html';
    }
}

function setupEventListeners() {
    // Dashboard
    toggleDarkMode.addEventListener('click', toggleTheme);
    editProfileBtn.addEventListener('click', showProfileModal);
    uploadLogoBtn.addEventListener('click', triggerLogoUpload);
    manageUsersBtn.addEventListener('click', showUserModal);
    logoutBtn.addEventListener('click', logout);
    
    // Confirmation modal
    confirmNo.addEventListener('click', () => {
        confirmationModal.style.display = 'none';
    });
    
    // Monitorear actividad del usuario
    document.addEventListener('mousemove', resetInactivityTimer);
    document.addEventListener('keypress', resetInactivityTimer);
    document.addEventListener('click', resetInactivityTimer);
    document.addEventListener('scroll', resetInactivityTimer);
    
    // Gestión de usuarios
    addUserBtn.addEventListener('click', addNewUser);
    userForm.addEventListener('submit', saveUser);
    cancelUserBtn.addEventListener('click', closeUserFormModal);
    
    // Perfil de usuario
    profileForm.addEventListener('submit', updateProfile);
    document.getElementById('cancelProfileBtn').addEventListener('click', () => {
        profileModal.style.display = 'none';
    });
    
    // Cerrar modales al hacer clic en la X
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal === userFormModal) {
                closeUserFormModal();
            } else if (modal === document.getElementById('inasistenciaEstudianteModal')) {
                modal.style.display = 'none';
            } else {
                modal.style.display = 'none';
            }
        });
    });
    
    // Cerrar modales al hacer clic fuera
    window.addEventListener('click', (event) => {
        if (event.target === userFormModal) {
            closeUserFormModal();
        }
        if (event.target === userModal) {
            userModal.style.display = 'none';
        }
        if (event.target === profileModal) {
            profileModal.style.display = 'none';
        }
        if (event.target === confirmationModal) {
            confirmationModal.style.display = 'none';
        }
        if (event.target === cursoModal) {
            cursoModal.style.display = 'none';
        }
        if (event.target === unidadesModal) {
            unidadesModal.style.display = 'none';
        }
        if (event.target === unidadFormModal) {
            unidadFormModal.style.display = 'none';
        }
        if (event.target === estudianteModal) {
            estudianteModal.style.display = 'none';
        }
        if (event.target === instructorModal) {
            instructorModal.style.display = 'none';
        }
        if (event.target === pagoModal) {
            pagoModal.style.display = 'none';
        }
        if (event.target === inasistenciaModal) {
            inasistenciaModal.style.display = 'none';
        }
        if (event.target === document.getElementById('inasistenciaEstudianteModal')) {
            document.getElementById('inasistenciaEstudianteModal').style.display = 'none';
        }
        if (event.target === calificacionModal) {
            calificacionModal.style.display = 'none';
        }
    });
    
    // Validación de fortaleza de contraseña
    passwordInput.addEventListener('input', checkPasswordStrength);
    newProfilePassword.addEventListener('input', () => {
        checkPasswordStrength(newProfilePassword, newPasswordStrength, newPasswordStrengthText);
    });
    
    // Validación de campos en tiempo real
    setupRealTimeValidation();
    
    // Botones para mostrar/ocultar contraseña
    setupPasswordToggles();
    
    // Menú móvil y sidebar
    mobileMenuBtn.addEventListener('click', toggleSidebar);
    mobileUserAvatar.addEventListener('click', toggleMobileMenu);
    
    // Eventos del menú móvil
    mobileEditProfileBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showProfileModal();
        mobileMenu.classList.remove('active');
    });
    
    mobileUploadLogoBtn.addEventListener('click', (e) => {
        e.preventDefault();
        triggerLogoUpload();
        mobileMenu.classList.remove('active');
    });
    
    mobileManageUsersBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showUserModal();
        mobileMenu.classList.remove('active');
    });
    
    mobileToggleDarkMode.addEventListener('click', (e) => {
        e.preventDefault();
        toggleTheme();
        mobileMenu.classList.remove('active');
    });
    
    mobileLogoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
        mobileMenu.classList.remove('active');
    });
    
    // Cerrar menú móvil al hacer clic fuera
    document.addEventListener('click', (e) => {
        if (!mobileMenu.contains(e.target) && !mobileUserAvatar.contains(e.target)) {
            mobileMenu.classList.remove('active');
        }
        
        // Cerrar sidebar al hacer clic fuera en móvil
        if (window.innerWidth <= 768 && !sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target) && sidebar.classList.contains('active')) {
            toggleSidebar();
        }
    });

    // Sidebar navigation
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            showSection(section);
            
            // Actualizar clase activa
            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Cerrar sidebar en móvil después de hacer clic
            if (window.innerWidth <= 768) {
                toggleSidebar();
            }
        });
    });

    // Tarjetas de atajos
    shortcutCards.forEach(card => {
        card.addEventListener('click', (e) => {
            const section = e.currentTarget.getAttribute('data-section');
            showSection(section);
            
            // Actualizar clase activa en sidebar
            sidebarLinks.forEach(l => l.classList.remove('active'));
            document.querySelector(`.sidebar-link[data-section="${section}"]`).classList.add('active');
        });
    });

    // Cursos
    addCursoBtn.addEventListener('click', addNewCurso);
    searchCursos.addEventListener('input', () => {
        currentCursosPage = 1;
        loadCursosTable(1);
    });
    cursoForm.addEventListener('submit', saveCurso);
    cancelCursoBtn.addEventListener('click', () => {
        cursoModal.style.display = 'none';
    });
    cursoTipo.addEventListener('change', toggleCursoFields);
    
    // Validaciones específicas para campos de curso
    document.getElementById('cursoDuracion').addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9]/g, '').slice(0, 3);
    });
    
    document.getElementById('cursoPrecio').addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9.]/g, '').slice(0, 7);
    });
    
    document.getElementById('cursoParticipantes').addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9]/g, '').slice(0, 4);
    });
    
    // Validación para nombres (solo letras y espacios, máximo 50 caracteres)
    const nombreInputs = [
        'cursoNombre', 'cursoInstructor', 'cursoCategoria', 'cursoCliente', 'cursoGrupoDestinatario',
        'unidadNombre', 'estudianteNombre', 'instructorNombre', 'instructorEspecialidad'
    ];
    
    nombreInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', function(e) {
                this.value = this.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '').slice(0, 50);
            });
        }
    });
    
    // Unidades
    addUnidadBtn.addEventListener('click', addNewUnidad);
    unidadForm.addEventListener('submit', saveUnidad);
    cancelUnidadBtn.addEventListener('click', () => {
        unidadFormModal.style.display = 'none';
    });
    
    // Validación para duración de unidad
    document.getElementById('unidadDuracion').addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9]/g, '').slice(0, 3);
    });
    
    // Estudiantes
    addEstudianteBtn.addEventListener('click', addNewEstudiante);
    searchEstudiantes.addEventListener('input', () => {
        currentEstudiantesPage = 1;
        loadEstudiantesTable(1);
    });
    estudianteForm.addEventListener('submit', saveEstudiante);
    cancelEstudianteBtn.addEventListener('click', () => {
        estudianteModal.style.display = 'none';
    });
    
    // Validación para cédula
    estudianteCedula.addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9]/g, '').slice(0, 8);
    });
    
    // Validación para teléfono
    document.getElementById('estudianteTelefono').addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9]/g, '').slice(0, 10);
    });
    
    // Profesores
    addInstructorBtn.addEventListener('click', addNewInstructor);
    searchInstructores.addEventListener('input', () => {
        currentInstructoresPage = 1;
        loadInstructoresTable(1);
    });
    instructorForm.addEventListener('submit', saveInstructor);
    cancelInstructorBtn.addEventListener('click', () => {
        instructorModal.style.display = 'none';
    });
    
    // Validación para teléfono de instructor
    instructorTelefono.addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9]/g, '').slice(0, 10);
    });
    
    // Pagos
    addPagoBtn.addEventListener('click', addNewPago);
    searchPagos.addEventListener('input', () => {
        currentPagosPage = 1;
        loadPagosTable(1);
    });
    pagoForm.addEventListener('submit', savePago);
    cancelPagoBtn.addEventListener('click', () => {
        pagoModal.style.display = 'none';
    });
    
    // Validación para monto
    pagoMonto.addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9.]/g, '').slice(0, 7);
    });
    
    // Cargar estudiantes cuando se selecciona un curso
    pagoCurso.addEventListener('change', loadEstudiantesPorCurso);
    
    // Asistencias de Profesores
    addInasistenciaBtn.addEventListener('click', addNewAsistenciaProfesor);
    searchInasistencias.addEventListener('input', () => {
        currentInasistenciasPage = 1;
        loadAsistenciasProfesoresTable(1);
    });
    inasistenciaForm.addEventListener('submit', saveAsistenciaProfesor);
    cancelInasistenciaBtn.addEventListener('click', () => {
        inasistenciaModal.style.display = 'none';
    });
    
    // Cargar profesores cuando se selecciona un curso
    inasistenciaCurso.addEventListener('change', loadProfesoresPorCurso);
    
    // Inasistencias de Estudiantes
    const addInasistenciaEstudianteBtn = document.getElementById('addInasistenciaEstudianteBtn');
    const inasistenciaEstudianteForm = document.getElementById('inasistenciaEstudianteForm');
    const cancelInasistenciaEstudianteBtn = document.getElementById('cancelInasistenciaEstudianteBtn');
    const searchInasistenciasEstudiantes = document.getElementById('searchInasistenciasEstudiantes');
    const toggleVistaBtn = document.getElementById('toggleVistaBtn');
    
    if (addInasistenciaEstudianteBtn) {
        addInasistenciaEstudianteBtn.addEventListener('click', addNewInasistenciaEstudiante);
    }
    
    if (inasistenciaEstudianteForm) {
        inasistenciaEstudianteForm.addEventListener('submit', saveInasistenciaEstudiante);
    }
    
    if (cancelInasistenciaEstudianteBtn) {
        cancelInasistenciaEstudianteBtn.addEventListener('click', () => {
            document.getElementById('inasistenciaEstudianteModal').style.display = 'none';
        });
    }
    
    if (searchInasistenciasEstudiantes) {
        searchInasistenciasEstudiantes.addEventListener('input', () => {
            currentInasistenciasEstudiantesPage = 1;
            loadInasistenciasEstudiantesTable(1);
        });
    }
    
    if (toggleVistaBtn) {
        toggleVistaBtn.addEventListener('click', function() {
            const vistaTabla = document.getElementById('vistaTablaInasistencias');
            const vistaJerarquica = document.getElementById('vistaJerarquicaInasistencias');
            const boton = this;
            
            if (vistaTabla.style.display !== 'none') {
                vistaTabla.style.display = 'none';
                vistaJerarquica.style.display = 'block';
                boton.innerHTML = '<i class="fas fa-table"></i> Vista Tabla';
                loadVistaJerarquicaInasistencias();
            } else {
                vistaTabla.style.display = 'block';
                vistaJerarquica.style.display = 'none';
                boton.innerHTML = '<i class="fas fa-sitemap"></i> Vista Jerárquica';
                loadInasistenciasEstudiantesTable(1);
            }
        });
    }
    
    // Calificaciones
    addCalificacionBtn.addEventListener('click', addNewCalificacion);
    searchCalificaciones.addEventListener('input', () => {
        currentCalificacionesPage = 1;
        loadCalificacionesTable(1);
    });
    
    // Formulario de calificaciones
    const calificacionForm = document.getElementById('calificacionForm');
    if (calificacionForm) {
        calificacionForm.addEventListener('submit', saveCalificacion);
    }
    
    // Botón cancelar calificación
    const cancelCalificacionBtn = document.getElementById('cancelCalificacionBtn');
    if (cancelCalificacionBtn) {
        cancelCalificacionBtn.addEventListener('click', () => {
            calificacionModal.style.display = 'none';
        });
    }
    
    // Cerrar modal de calificaciones al hacer clic en la X
    const calificacionModalClose = calificacionModal ? calificacionModal.querySelector('.close') : null;
    if (calificacionModalClose) {
        calificacionModalClose.addEventListener('click', () => {
            calificacionModal.style.display = 'none';
        });
    }
    
    // Cargar estudiantes cuando se selecciona un curso en calificaciones
    const calificacionCurso = document.getElementById('calificacionCurso');
    if (calificacionCurso) {
        calificacionCurso.addEventListener('change', loadEstudiantesPorCursoCalificaciones);
    }
    
    // Cargar unidades cuando se selecciona un curso en calificaciones
    if (calificacionCurso) {
        calificacionCurso.addEventListener('change', loadUnidadesPorCurso);
    }
    
    // Generar reporte de calificaciones
    if (generarReporteBtn) {
        generarReporteBtn.addEventListener('click', generarReporteCalificaciones);
    }
}

function setupRealTimeValidation() {
    // Validación en tiempo real para nombres
    document.querySelectorAll('input[type="text"]').forEach(input => {
        if (input.id.includes('Nombre') || input.id.includes('nombre') || 
            input.id.includes('Instructor') || input.id.includes('Categoria') ||
            input.id.includes('Cliente') || input.id.includes('Grupo')) {
            
            input.addEventListener('input', function() {
                const value = this.value;
                if (value.length > 0) {
                    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(value)) {
                        this.classList.add('error');
                        showTooltip(this, 'Solo se permiten letras y espacios');
                    } else if (value.length > 50) {
                        this.classList.add('error');
                        showTooltip(this, 'Máximo 50 caracteres');
                    } else {
                        this.classList.remove('error');
                        hideTooltip(this);
                    }
                }
            });
        }
    });
}

function showTooltip(element, message) {
    let tooltip = element.nextElementSibling;
    if (!tooltip || !tooltip.classList.contains('validation-tooltip')) {
        tooltip = document.createElement('span');
        tooltip.className = 'validation-tooltip';
        element.parentNode.insertBefore(tooltip, element.nextSibling);
    }
    tooltip.textContent = message;
    tooltip.style.display = 'inline-block';
}

function hideTooltip(element) {
    const tooltip = element.nextElementSibling;
    if (tooltip && tooltip.classList.contains('validation-tooltip')) {
        tooltip.style.display = 'none';
    }
}

function toggleSidebar() {
    sidebar.classList.toggle('active');
    // En móviles, ajustar el contenido principal cuando el sidebar está visible
    if (window.innerWidth <= 768) {
        if (sidebar.classList.contains('active')) {
            mainContent.style.marginLeft = '0';
        } else {
            mainContent.style.marginLeft = '0';
        }
    }
}

function toggleMobileMenu() {
    mobileMenu.classList.toggle('active');
}

function closeUserFormModal() {
    userFormModal.style.display = 'none';
    // Reiniciar la barra de fortaleza de la contraseña
    passwordStrength.className = 'password-strength';
    passwordStrengthText.textContent = '';
    passwordStrengthText.className = 'strength-text';
    // Limpiar todos los campos del formulario
    userForm.reset();
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });
}

function setupPasswordToggles() {
    // Configurar botones para mostrar/ocultar contraseña
    const togglePassword = document.getElementById('togglePassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    const toggleCurrentPassword = document.getElementById('toggleCurrentPassword');
    const toggleNewPassword = document.getElementById('toggleNewPassword');
    const toggleConfirmNewPassword = document.getElementById('toggleConfirmNewPassword');
    
    togglePassword.addEventListener('click', () => togglePasswordVisibility(passwordInput, togglePassword));
    toggleConfirmPassword.addEventListener('click', () => togglePasswordVisibility(confirmPasswordInput, toggleConfirmPassword));
    toggleCurrentPassword.addEventListener('click', () => togglePasswordVisibility(currentPassword, toggleCurrentPassword));
    toggleNewPassword.addEventListener('click', () => togglePasswordVisibility(newProfilePassword, toggleNewPassword));
    toggleConfirmNewPassword.addEventListener('click', () => togglePasswordVisibility(confirmPassword, toggleConfirmNewPassword));
}

function togglePasswordVisibility(inputElement, toggleButton) {
    if (inputElement.type === 'password') {
        inputElement.type = 'text';
        toggleButton.innerHTML = '<i class="fas fa-eye-slash"></i>';
    } else {
        inputElement.type = 'password';
        toggleButton.innerHTML = '<i class="fas fa-eye"></i>';
    }
}

function setupInactivityMonitoring() {
    resetInactivityTimer();
}

function resetInactivityTimer() {
    clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
        // Mostrar alerta de inactividad después de 10 minutos
        if (currentUser && dashboardSection.style.display === 'block') {
            showToast('Has estado inactivo por 10 minutos', 'warning');
        }
    }, INACTIVITY_TIMEOUT);
}

function showSection(sectionId) {
    // Ocultar todas las secciones
    contentSections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Mostrar la sección seleccionada
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Cargar contenido específico de cada sección
    switch(sectionId) {
        case 'dashboard':
            // Cargar actividad reciente y métricas del dashboard
            loadRecentActivity();
            break;
            
        case 'cursos':
            // Cargar tabla de cursos
            loadCursosTable(1);
            break;
            
        case 'estudiantes':
            // Cargar tabla de estudiantes
            loadEstudiantesTable(1);
            break;
            
        case 'instructores':
            // Cargar tabla de profesores
            loadInstructoresTable(1);
            break;
            
        case 'pagos':
            // Cargar tabla de pagos
            loadPagosTable(1);
            break;
            
        case 'inasistencias':
            // Cargar tabla de asistencias de profesores
            loadAsistenciasProfesoresTable(1);
            break;
            
        case 'inasistencias-estudiantes':
            // Cargar tabla de inasistencias de estudiantes
            loadInasistenciasEstudiantesTable(1);
            
            // Asegurarse de que la vista tabla esté visible por defecto
            const vistaTabla = document.getElementById('vistaTablaInasistencias');
            const vistaJerarquica = document.getElementById('vistaJerarquicaInasistencias');
            const toggleVistaBtn = document.getElementById('toggleVistaBtn');
            
            if (vistaTabla && vistaJerarquica && toggleVistaBtn) {
                vistaTabla.style.display = 'block';
                vistaJerarquica.style.display = 'none';
                toggleVistaBtn.innerHTML = '<i class="fas fa-sitemap"></i> Vista Jerárquica';
            }
            break;
            
        case 'calificaciones':
            // Cargar tabla de calificaciones
            loadCalificacionesTable(1);
            break;

        case 'recordatorios':
            // Cargar sección de recordatorios y calendario
            if (typeof initializeRecordatorios === 'function') {
                initializeRecordatorios();
            } else {
                console.warn('La función initializeRecordatorios no está disponible');
                // Cargar recordatorios básicos si la función no existe
                loadRecordatoriosTable(1);
                initializeCalendar();
                updateUpcomingEvents();
            }
            break;
            
        case 'estadisticas':
            // Cargar métricas
            loadMetrics();
            
            // Destruir gráficas existentes si las hay
            if (typeof Chart !== 'undefined') {
                Chart.helpers.each(Chart.instances, function(instance) {
                    instance.destroy();
                });
            }
            
            // Renderizar las gráficas
            setTimeout(() => {
                renderDistribucionCursosChart();
                renderEstadosEstudiantesChart();
                renderIngresosMensualesChart();
                renderEstadoPagosChart();
                renderEstadoProfesoresChart();
                renderInasistenciasMensualesChart();
            }, 100);
            break;

        // Módulos de certificados
        case 'gestion-plantillas':
            // Cargar gestión de plantillas de certificados
            loadPlantillasTable(1);
            
            // Asegurarse de que la vista cuadrícula esté visible por defecto
            const vistaCuadriculaPlantillas = document.getElementById('vistaCuadriculaPlantillas');
            const vistaListaPlantillas = document.getElementById('vistaListaPlantillas');
            const toggleVistaPlantillasBtn = document.getElementById('toggleVistaPlantillasBtn');
            
            if (vistaCuadriculaPlantillas && vistaListaPlantillas && toggleVistaPlantillasBtn) {
                vistaCuadriculaPlantillas.style.display = 'block';
                vistaListaPlantillas.style.display = 'none';
                toggleVistaPlantillasBtn.innerHTML = '<i class="fas fa-list"></i> Vista Lista';
                vistaActualPlantillas = 'cuadricula';
            }
            break;
            
        case 'editor-certificados':
            // El editor ya está inicializado, solo asegurar que esté limpio si es necesario
            break;
            
        case 'rellenar-certificados':
            // Cargar plantillas para rellenar certificados
            loadPlantillasRellenar();
            
            // Ocultar formulario si está visible
            const formularioContainer = document.getElementById('formularioCertificado');
            if (formularioContainer) {
                formularioContainer.style.display = 'none';
            }
            plantillaSeleccionadaRellenar = null;
            break;
            
        case 'generar-certificados':
            // Cargar certificados generados
            loadCertificadosTable(1);
            
            // Ocultar filtros por defecto
            const filtrosContainer = document.getElementById('filtrosCertificados');
            if (filtrosContainer) {
                filtrosContainer.style.display = 'none';
            }
            
            // Cargar opciones de filtros
            loadFiltros();
            break;
            
        default:
            console.log('Sección no reconocida:', sectionId);
    }
    
    // Actualizar el título de la página según la sección activa
    updatePageTitle(sectionId);
}

// Función auxiliar para actualizar el título de la página
function updatePageTitle(sectionId) {
    const titles = {
        'dashboard': 'Dashboard - Sistema de Gestión de Cursos',
        'cursos': 'Gestión de Cursos - Sistema de Gestión de Cursos',
        'estudiantes': 'Gestión de Estudiantes - Sistema de Gestión de Cursos',
        'instructores': 'Gestión de Profesores - Sistema de Gestión de Cursos',
        'pagos': 'Gestión de Pagos - Sistema de Gestión de Cursos',
        'inasistencias': 'Asistencia de Profesores - Sistema de Gestión de Cursos',
        'inasistencias-estudiantes': 'Asistencia por Clases - Sistema de Gestión de Cursos',
        'calificaciones': 'Gestión de Calificaciones - Sistema de Gestión de Cursos',
        'recordatorios': 'Recordatorios y Calendario - Sistema de Gestión de Cursos',
        'estadisticas': 'Estadísticas - Sistema de Gestión de Cursos',
        'gestion-plantillas': 'Gestión de Plantillas - Sistema de Certificados',
        'editor-certificados': 'Editor de Certificados - Sistema de Certificados',
        'rellenar-certificados': 'Rellenar Certificados - Sistema de Certificados',
        'generar-certificados': 'Generar Certificados - Sistema de Certificados'
    };
    
    document.title = titles[sectionId] || 'Sistema de Gestión de Cursos';
}

function loadRecentActivity() {
    console.log('Cargando actividad reciente...');
    
    const activityList = document.getElementById('recentActivityList');
    if (activityList) {
        const activities = getRecentActivities();
        
        while (activityList.children.length > 1) {
            activityList.removeChild(activityList.lastChild);
        }
        
        activities.forEach(activity => {
            const activityItem = document.createElement('li');
            activityItem.className = 'activity-item';
            activityItem.innerHTML = `
                <div class="activity-icon">
                    <i class="fas ${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-title">${activity.title}</div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            `;
            activityList.appendChild(activityItem);
        });
    }
}

function getRecentActivities() {
    return [
        {
            icon: 'fa-user-plus',
            title: 'Nuevo estudiante registrado',
            time: 'Hace 2 horas'
        },
        {
            icon: 'fa-money-bill-wave',
            title: 'Pago procesado exitosamente',
            time: 'Hace 4 horas'
        },
        {
            icon: 'fa-certificate',
            title: 'Certificado generado',
            time: 'Hace 1 día'
        }
    ];
}

function triggerLogoUpload() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validar tipo y tamaño de archivo
            if (!file.type.startsWith('image/')) {
                showToast('Por favor, seleccione un archivo de imagen válido', 'error');
                return;
            }
            
            if (file.size > 2 * 1024 * 1024) { // 2MB máximo
                showToast('La imagen no debe exceder los 2MB', 'error');
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(event) {
                const logoData = event.target.result;
                localStorage.setItem('inventory_logo', logoData);
                headerLogo.src = logoData;
                showToast('Logo actualizado correctamente', 'success');
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

function showDashboard() {
    dashboardSection.style.display = 'block';
    
    const userNameText = currentUser.name || currentUser.username;
    userName.textContent = userNameText;
    welcomeUserName.textContent = userNameText;
    
    // Actualizar avatar móvil con la primera letra del nombre
    if (userNameText && userNameText.length > 0) {
        mobileUserAvatar.textContent = userNameText.charAt(0).toUpperCase();
    }
    
    // Mostrar u ocultar funcionalidades según el rol
    if (currentUser.role === 'Administrador') {
        manageUsersBtn.style.display = 'block';
        uploadLogoBtn.style.display = 'block';
        mobileManageUsersBtn.style.display = 'block';
        mobileUploadLogoBtn.style.display = 'block';
    } else {
        manageUsersBtn.style.display = 'none';
        uploadLogoBtn.style.display = 'none';
        mobileManageUsersBtn.style.display = 'none';
        mobileUploadLogoBtn.style.display = 'none';
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('inventory_theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
    
    // Actualizar el texto del botón
    if (document.body.classList.contains('dark-mode')) {
        darkModeText.textContent = 'Modo Claro';
        mobileDarkModeText.textContent = 'Modo Claro';
    } else {
        darkModeText.textContent = 'Modo Oscuro';
        mobileDarkModeText.textContent = 'Modo Oscuro';
    }
}

function applySavedTheme() {
    const savedTheme = localStorage.getItem('inventory_theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        darkModeText.textContent = 'Modo Claro';
        mobileDarkModeText.textContent = 'Modo Claro';
    } else {
        darkModeText.textContent = 'Modo Oscuro';
        mobileDarkModeText.textContent = 'Modo Oscuro';
    }
}

function logout() {
    clearTimeout(inactivityTimer);
    
    // Actualizar último acceso
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].lastAccess = new Date().toISOString();
        saveUsers(users);
    }
    
    localStorage.removeItem('inventory_loggedInUser');
    
    // Redirigir al login
    window.location.href = 'login.html';
}

function showUserModal() {
    if (currentUser.role !== 'Administrador') {
        showToast('No tiene permisos para administrar usuarios', 'error');
        return;
    }
    
    userAlert.style.display = 'none';
    userModal.style.display = 'block';
    loadUsersTable();
}

function loadUsersTable(page = 1) {
    currentUsersPage = page;
    const users = getUsers();
    
    usersTableBody.innerHTML = '';
    
    // Eliminar controles de paginación existentes
    document.querySelectorAll('.pagination-controls').forEach(el => {
        if (el.closest('#userModal')) {
            el.remove();
        }
    });
    
    if (users.length === 0) {
        usersTableBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No hay usuarios registrados</td></tr>';
        return;
    }
    
    // Paginar resultados
    const pagination = paginateArray(users, page, ITEMS_PER_PAGE);
    const paginatedUsers = pagination.items;
    
    paginatedUsers.forEach(user => {
        const tr = document.createElement('tr');
        
        const lastAccess = user.lastAccess 
            ? new Date(user.lastAccess).toLocaleString('es-ES') 
            : 'Nunca';
        
        tr.innerHTML = `
            <td>${user.username}</td>
            <td>${user.role}</td>
            <td>${lastAccess}</td>
            <td>
                <button class="btn btn-sm btn-primary edit-user" data-id="${user.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                ${user.id !== currentUser.id ? `
                <button class="btn btn-sm btn-danger delete-user" data-id="${user.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
                ` : ''}
            </td>
        `;
        
        usersTableBody.appendChild(tr);
    });
    
    // Agregar controles de paginación
    if (pagination.totalPages > 1) {
        const paginationControls = createPaginationControls(page, pagination.totalPages, 'users');
        usersTableBody.parentNode.insertAdjacentHTML('afterend', paginationControls);
        
        // Agregar event listeners a los botones de paginación
        setTimeout(() => {
            document.querySelectorAll('.pagination-btn').forEach(btn => {
                btn.addEventListener('click', handlePaginationClick);
            });
        }, 100);
    }
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.edit-user').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const userId = e.currentTarget.getAttribute('data-id');
            editUser(userId);
        });
    });
    
    document.querySelectorAll('.delete-user').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const userId = e.currentTarget.getAttribute('data-id');
            deleteUser(userId);
        });
    });
}

function addNewUser() {
    userFormTitle.textContent = 'Agregar Nuevo Usuario';
    userForm.reset();
    userId.value = '';
    passwordFields.style.display = 'grid';
    userFormModal.style.display = 'block';
    userFormAlert.style.display = 'none';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });
    
    // Asegurarse de que la barra de fortaleza de la contraseña sea visible y reseteada
    passwordStrength.style.display = 'block';
    passwordStrength.className = 'password-strength';
    passwordStrengthText.textContent = '';
    passwordStrengthText.className = 'strength-text';
}

function editUser(id) {
    const users = getUsers();
    const user = users.find(u => u.id === parseInt(id));
    
    if (user) {
        userFormTitle.textContent = 'Editar Usuario';
        userId.value = user.id;
        usernameInput.value = user.username;
        userRole.value = user.role;
        
        // Ocultar campos de contraseña para edición
        passwordFields.style.display = 'none';
        
        userFormModal.style.display = 'block';
        userFormAlert.style.display = 'none';
        
        // Limpiar mensajes de error
        document.querySelectorAll('.error-message').forEach(el => {
            el.style.display = 'none';
        });
        document.querySelectorAll('.form-control').forEach(el => {
            el.classList.remove('error');
        });
        
        // Resetear la barra de fortaleza de contraseña
        passwordStrength.className = 'password-strength';
        passwordStrengthText.textContent = '';
        passwordStrengthText.className = 'strength-text';
    }
}

function saveUser(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validateUserForm()) {
        return;
    }
    
    const users = getUsers();
    const id = userId.value ? parseInt(userId.value) : null;
    const username = usernameInput.value.trim();
    const role = userRole.value;
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    
    // Verificar si el nombre de usuario ya existe (excepto para el usuario actual)
    const existingUser = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.id !== id);
    if (existingUser) {
        showFormError('usernameError', 'El nombre de usuario ya existe');
        return;
    }
    
    if (id) {
        // Editar usuario existente
        const userIndex = users.findIndex(u => u.id === id);
        if (userIndex !== -1) {
            users[userIndex].username = username;
            users[userIndex].role = role;
            
            // Si se proporcionó una nueva contraseña, actualizarla
            if (password) {
                users[userIndex].password = encryptPassword(password);
            }
            
            saveUsers(users);
            showAlert(userFormAlert, 'Usuario actualizado correctamente', 'success');
            
            // Recargar tabla de usuarios después de un breve retraso
            setTimeout(() => {
                userFormModal.style.display = 'none';
                loadUsersTable();
            }, 1500);
        }
    } else {
        // Agregar nuevo usuario
        const newUser = {
            id: Date.now(), // ID único basado en timestamp
            username: username,
            password: encryptPassword(password),
            name: username, // Nombre por defecto igual al username
            role: role,
            lastAccess: null
        };
        
        users.push(newUser);
        saveUsers(users);
        showAlert(userFormAlert, 'Usuario agregado correctamente', 'success');
        
        // Recargar tabla de usuarios después de un breve retraso
        setTimeout(() => {
            userFormModal.style.display = 'none';
            loadUsersTable();
        }, 1500);
    }
}

function validateUserForm() {
    let isValid = true;
    
    // Validar nombre de usuario
    const username = usernameInput.value.trim();
    if (!username) {
        showFormError('usernameError', 'El nombre de usuario es obligatorio');
        isValid = false;
    } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        showFormError('usernameError', 'Solo se permiten letras, números y guiones bajos');
        isValid = false;
    } else if (username.length > 50) {
        showFormError('usernameError', 'Máximo 50 caracteres');
        isValid = false;
    } else {
        hideFormError('usernameError');
    }
    
    // Validar contraseña (solo para nuevo usuario)
    if (!userId.value) {
        const password = passwordInput.value;
        if (!password) {
        showFormError('passwordError', 'La contraseña es obligatoria');
        isValid = false;
        } else if (password.length < 8) {
            showFormError('passwordError', 'La contraseña debe tener al menos 8 caracteres');
            isValid = false;
        } else {
            hideFormError('passwordError');
        }
        
        // Validar confirmación de contraseña
        const confirmPassword = confirmPasswordInput.value;
        if (password !== confirmPassword) {
            showFormError('confirmPasswordError', 'Las contraseñas no coinciden');
            isValid = false;
        } else {
            hideFormError('confirmPasswordError');
        }
    }
    
    return isValid;
}

function deleteUser(id) {
    const users = getUsers();
    const user = users.find(u => u.id === parseInt(id));
    
    if (!user) return;
    
    confirmationTitle.textContent = 'Eliminar Usuario';
    confirmationMessage.textContent = `¿Está seguro de que desea eliminar al usuario "${user.username}"? Esta acción no se puede deshacer.`;
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        const filteredUsers = users.filter(u => u.id !== parseInt(id));
        saveUsers(filteredUsers);
        confirmationModal.style.display = 'none';
        showToast('Usuario eliminado correctamente', 'success');
        loadUsersTable();
    };
}

function showProfileModal() {
    profileUsername.value = currentUser.username;
    profileName.value = currentUser.name || currentUser.username;
    profileForm.reset();
    profileAlert.style.display = 'none';
    profileModal.style.display = 'block';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });
}

function updateProfile(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validateProfileForm()) {
        return;
    }
    
    const name = profileName.value.trim();
    const currentPwd = currentPassword.value;
    const newPwd = newProfilePassword.value;
    const confirmPwd = confirmPassword.value;
    
    // Obtener usuarios y encontrar el usuario actual
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex === -1) {
        showAlert(profileAlert, 'Error al actualizar el perfil', 'error');
        return;
    }
    
    // Verificar la contraseña actual si se proporcionó
    if (currentPwd || newPwd) {
        if (!verifyPassword(currentPwd, users[userIndex].password)) {
            showFormError('currentPasswordError', 'La contraseña actual es incorrecta');
            return;
        }
    }
    
    // Validar nombre (solo letras y espacios, máximo 50 caracteres)
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(name)) {
        showFormError('profileNameError', 'Solo se permiten letras y espacios');
        return;
    }
    
    // Actualizar nombre
    users[userIndex].name = name;
    currentUser.name = name;
    
    // Actualizar contraseña si se proporcionó una nueva
    if (newPwd) {
        users[userIndex].password = encryptPassword(newPwd);
    }
    
    // Guardar cambios
    saveUsers(users);
    
    // Actualizar el nombre en la barra superior
    userName.textContent = name;
    welcomeUserName.textContent = name;
    
    // Actualizar el avatar móvil con la primera letra del nombre
    if (name && name.length > 0) {
        mobileUserAvatar.textContent = name.charAt(0).toUpperCase();
    }
    
    // Actualizar el usuario en el almacenamiento local
    localStorage.setItem('inventory_loggedInUser', encryptData(JSON.stringify(currentUser)));
    
    showAlert(profileAlert, 'Perfil actualizado correctamente', 'success');
    
    // Cerrar el modal después de un breve retraso
    setTimeout(() => {
        profileModal.style.display = 'none';
    }, 1500);
}

function validateProfileForm() {
    let isValid = true;
    
    // Validar nombre
    const name = profileName.value.trim();
    if (!name) {
        showFormError('profileNameError', 'El nombre es obligatorio');
        isValid = false;
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(name)) {
        showFormError('profileNameError', 'Solo se permiten letras y espacios');
        isValid = false;
    } else if (name.length > 50) {
        showFormError('profileNameError', 'Máximo 50 caracteres');
        isValid = false;
    } else {
        hideFormError('profileNameError');
    }
    
    // Validar contraseñas si se proporcionaron
    const currentPwd = currentPassword.value;
    const newPwd = newProfilePassword.value;
    const confirmPwd = confirmPassword.value;
    
    if (currentPwd || newPwd || confirmPwd) {
        // Si se completa alguno, todos son obligatorios
        if (!currentPwd) {
            showFormError('currentPasswordError', 'La contraseña actual es obligatoria para cambiar la contraseña');
            isValid = false;
        } else {
            hideFormError('currentPasswordError');
        }
        
        if (!newPwd) {
            showFormError('newPasswordError', 'La nueva contraseña es obligatoria');
            isValid = false;
        } else if (newPwd.length < 8) {
            showFormError('newPasswordError', 'La nueva contraseña debe tener al menos 8 caracteres');
            isValid = false;
        } else {
            hideFormError('newPasswordError');
        }
        
        if (newPwd !== confirmPwd) {
            showFormError('confirmNewPasswordError', 'Las contraseñas no coinciden');
            isValid = false;
        } else {
            hideFormError('confirmNewPasswordError');
        }
    }
    return isValid;
}

function initializeUsers() {
    // Verificar si ya existen usuarios en el almacenamiento local
    const users = getUsers();
    
    // Si no hay usuarios, crear algunos de ejemplo
    if (users.length === 0) {
        const defaultUsers = [
            {
                id: 1,
                username: 'admin',
                password: encryptPassword('admin123'),
                name: 'Administrador Principal',
                role: 'Administrador',
                lastAccess: null
            },
            {
                id: 2,
                username: 'empleado1',
                password: encryptPassword('empleado123'),
                name: 'Empleado Ejemplo',
                role: 'Empleado',
                lastAccess: null
            }
        ];
        
        localStorage.setItem('inventory_users', encryptData(JSON.stringify(defaultUsers)));
    }
}

function initializeCursos() {
    // Verificar si ya existen cursos en el almacenamiento local
    const cursos = getCursos();
    
    // Si no hay cursos, crear algunos de ejemplo
    if (cursos.length === 0) {
        const defaultCursos = [
            {
                id: 1,
                nombre: 'Introducción a la Programación',
                duracion: '40 horas',
                instructor: 'Juan Pérez',
                precio: 299.99,
                categoria: 'Tecnología',
                tipo: 'regular',
                unidades: [
                    { id: 1, nombre: 'Fundamentos de Programación', descripcion: 'Conceptos básicos de programación', duracion: '10 horas' },
                    { id: 2, nombre: 'Estructuras de Control', descripcion: 'Condicionales y bucles', duracion: '10 horas' },
                    { id: 3, nombre: 'Funciones y Modularización', descripcion: 'Creación y uso de funciones', duracion: '10 horas' },
                    { id: 4, nombre: 'Proyecto Final', descripcion: 'Aplicación de lo aprendido', duracion: '10 horas' }
                ]
            },
            {
                id: 2,
                nombre: 'Marketing Digital Avanzado',
                duracion: '60 horas',
                instructor: 'María García',
                precio: 499.99,
                categoria: 'Marketing',
                tipo: 'personalizado',
                cliente: 'Empresa XYZ',
                tipoCliente: 'Corporativo',
                numeroParticipantes: 15,
                grupoDestinatario: 'Equipo de Marketing',
                unidades: [
                    { id: 1, nombre: 'Estrategias de SEO', descripcion: 'Optimización para motores de búsqueda', duracion: '15 horas' },
                    { id: 2, nombre: 'Publicidad en Redes Sociales', descripcion: 'Campañas efectivas en redes', duracion: '15 horas' },
                    { id: 3, nombre: 'Email Marketing', descripcion: 'Campañas de correo electrónico', duracion: '15 hours' },
                    { id: 4, nombre: 'Analítica Web', descripcion: 'Medición y análisis de resultados', duracion: '15 horas' }
                ]
            }
        ];
        
        localStorage.setItem('inventory_cursos', encryptData(JSON.stringify(defaultCursos)));
    }
    
    // Cargar tabla de cursos
    loadCursosTable();
}

function initializeEstudiantes() {
    // Verificar si ya existen estudiantes en el almacenamiento local
    const estudiantes = getEstudiantes();
    
    // Si no hay estudiantes, crear algunos de ejemplo
    if (estudiantes.length === 0) {
        const defaultEstudiantes = [
            {
                id: 1,
                cedula: '12345678',
                nombre: 'Carlos Rodríguez',
                email: 'carlos@email.com',
                telefono: '4121234567',
                cursoId: 1,
                activo: true
            },
            {
                id: 2,
                cedula: '87654321',
                nombre: 'Ana Martínez',
                email: 'ana@email.com',
                telefono: '4149876543',
                cursoId: 2,
                activo: true
            },
            {
                id: 3,
                cedula: '11223344',
                nombre: 'Luis González',
                email: 'luis@email.com',
                telefono: '4165551234',
                cursoId: 1,
                activo: false
            }
        ];
        
        localStorage.setItem('inventory_estudiantes', encryptData(JSON.stringify(defaultEstudiantes)));
    }
    
    // Cargar tabla de estudiantes
    loadEstudiantesTable();
}

function initializeInstructores() {
    // Verificar si ya existen profesores en el almacenamiento local
    const instructores = getInstructores();
    
    // Si no hay profesores, crear algunos de ejemplo
    if (instructores.length === 0) {
        const defaultInstructores = [
            {
                id: 1,
                nombre: 'Juan Pérez',
                email: 'juan.perez@email.com',
                telefono: '4121234567',
                especialidad: 'Programación',
                cursoId: 1,
                estado: 'activo'
            },
            {
                id: 2,
                nombre: 'María García',
                email: 'maria.garcia@email.com',
                telefono: '4149876543',
                especialidad: 'Marketing Digital',
                cursoId: 2,
                estado: 'activo'
            },
            {
                id: 3,
                nombre: 'Carlos López',
                email: 'carlos.lopez@email.com',
                telefono: '4165551234',
                especialidad: 'Diseño Gráfico',
                cursoId: 3,
                estado: 'vacaciones'
            }
        ];
        
        localStorage.setItem('inventory_instructores', encryptData(JSON.stringify(defaultInstructores)));
    }
    
    // Cargar tabla de profesores
    loadInstructoresTable();
}

function initializePagos() {
    // Verificar si ya existen pagos en el almacenamiento local
    const pagos = getPagos();
    
    // Si no hay pagos, crear algunos de ejemplo
    if (pagos.length === 0) {
        const defaultPagos = [
            {
                id: 1,
                estudianteId: 1,
                cursoId: 1,
                monto: 299.99,
                fechaPago: '2023-10-01',
                metodoPago: 'transferencia',
                estado: 'pagado'
            },
            {
                id: 2,
                estudianteId: 2,
                cursoId: 2,
                monto: 250.00,
                fechaPago: '2023-10-15',
                metodoPago: 'efectivo',
                estado: 'pendiente'
            },
            {
                id: 3,
                estudianteId: 3,
                cursoId: 1,
                monto: 299.99,
                fechaPago: '2023-10-20',
                metodoPago: 'transferencia',
                estado: 'pagado'
            }
        ];
        
        localStorage.setItem('inventory_pagos', encryptData(JSON.stringify(defaultPagos)));
    }
    
    // Cargar tabla de pagos
    loadPagosTable();
}

function initializeAsistenciasProfesores() {
    // Verificar si ya existen asistencias de profesores en el almacenamiento local
    const asistenciasProfesores = getAsistenciasProfesores();
    
    // Si no hay asistencias, crear algunas de ejemplo
    if (asistenciasProfesores.length === 0) {
        const defaultAsistencias = [
            {
                id: 1,
                fecha: '2023-10-05',
                cursoId: 1,
                profesorId: 1,
                asistio: true,
                justificacion: ''
            },
            {
                id: 2,
                fecha: '2023-10-10',
                cursoId: 2,
                profesorId: 2,
                asistio: false,
                justificacion: 'Viaje de trabajo'
            },
            {
                id: 3,
                fecha: '2023-10-15',
                cursoId: 1,
                profesorId: 1,
                asistio: true,
                justificacion: ''
            }
        ];
        
        localStorage.setItem('inventory_asistencias_profesores', encryptData(JSON.stringify(defaultAsistencias)));
    }
    
    // Cargar tabla de asistencias
    loadAsistenciasProfesoresTable();
}

function getUsers() {
    const encryptedUsers = localStorage.getItem('inventory_users');
    if (encryptedUsers) {
        try {
            const decryptedUsers = decryptData(encryptedUsers);
            return JSON.parse(decryptedUsers);
        } catch (e) {
            console.error('Error parsing users:', e);
            return [];
        }
    }
    return [];
}

function getCursos() {
    const encryptedCursos = localStorage.getItem('inventory_cursos');
    if (encryptedCursos) {
        try {
            const decryptedCursos = decryptData(encryptedCursos);
            return JSON.parse(decryptedCursos);
        } catch (e) {
            console.error('Error parsing cursos:', e);
            return [];
        }
    }
    return [];
}

function getEstudiantes() {
    const encryptedEstudiantes = localStorage.getItem('inventory_estudiantes');
    if (encryptedEstudiantes) {
        try {
            const decryptedEstudiantes = decryptData(encryptedEstudiantes);
            return JSON.parse(decryptedEstudiantes);
        } catch (e) {
            console.error('Error parsing estudiantes:', e);
            return [];
        }
    }
    return [];
}

function getInstructores() {
    const encryptedInstructores = localStorage.getItem('inventory_instructores');
    if (encryptedInstructores) {
        try {
            const decryptedInstructores = decryptData(encryptedInstructores);
            return JSON.parse(decryptedInstructores);
        } catch (e) {
            console.error('Error parsing instructores:', e);
            return [];
        }
    }
    return [];
}

function getPagos() {
    const encryptedPagos = localStorage.getItem('inventory_pagos');
    if (encryptedPagos) {
        try {
            const decryptedPagos = decryptData(encryptedPagos);
            return JSON.parse(decryptedPagos);
        } catch (e) {
            console.error('Error parsing pagos:', e);
            return [];
        }
    }
    return [];
}

function getAsistenciasProfesores() {
    const encryptedAsistencias = localStorage.getItem('inventory_asistencias_profesores');
    if (encryptedAsistencias) {
        try {
            const decryptedAsistencias = decryptData(encryptedAsistencias);
            return JSON.parse(decryptedAsistencias);
        } catch (e) {
            console.error('Error parsing asistencias de profesores:', e);
            return [];
        }
    }
    return [];
}

function saveUsers(users) {
    localStorage.setItem('inventory_users', encryptData(JSON.stringify(users)));
}

function saveCursos(cursos) {
    localStorage.setItem('inventory_cursos', encryptData(JSON.stringify(cursos)));
}

function saveEstudiantes(estudiantes) {
    localStorage.setItem('inventory_estudiantes', encryptData(JSON.stringify(estudiantes)));
}

function saveInstructores(instructores) {
    localStorage.setItem('inventory_instructores', encryptData(JSON.stringify(instructores)));
}

function savePagos(pagos) {
    localStorage.setItem('inventory_pagos', encryptData(JSON.stringify(pagos)));
}

function saveAsistenciasProfesores(asistencias) {
    localStorage.setItem('inventory_asistencias_profesores', encryptData(JSON.stringify(asistencias)));
}

// Funciones para Cursos
function addNewCurso() {
    cursoModalTitle.textContent = 'Agregar Nuevo Curso';
    cursoForm.reset();
    cursoId.value = '';
    cursoPersonalizadoFields.style.display = 'none';
    cursoModal.style.display = 'block';
    cursoAlert.style.display = 'none';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });

    // Cargar las categorías predefinidas (solo en HTML, no visible en JS)
    cargarCategoriasPredefinidas();
}

function cargarCategoriasPredefinidas() {
    const cursoCategoria = document.getElementById('cursoCategoria');
    if (!cursoCategoria) return;

    // Lista de categorías predefinidas (solo se usa para llenar el HTML, no se muestra en JS)
    const categorias = [
        "Tecnología",
        "Programación",
        "Desarrollo Web",
        "Desarrollo Móvil",
        "Ciencia de Datos",
        "Inteligencia Artificial",
        "Machine Learning",
        "Cloud Computing",
        "Ciberseguridad",
        "Marketing Digital",
        "Ventas",
        "Finanzas",
        "Diseño Gráfico",
        "Diseño UX/UI",
        "Edición de Video",
        "Fotografía",
        "Música",
        "Arte y Creatividad",
        "Salud y Bienestar",
        "Nutrición",
        "Cocina",
        "Desarrollo Personal",
        "Oratoria",
        "Negociación",
        "Productividad",
        "Habilidades Blandas",
        "Ciencias",
        "Matemáticas",
        "Física",
        "Química",
        "Biología",
        "Ingeniería",
        "Arquitectura",
        "Robótica",
        "Legal",
        "Educación",
        "Pedagogía",
        "Docencia",
        "Administración",
        "Negocios Internacionales",
        "Redes Sociales",
        "Community Management",
        "Publicidad",
        "Copywriting",
        "Contenidos",
        "SEO/SEM",
        "Email Marketing",
        "Inbound Marketing",
        "Ventas Consultivas",
        "Estrategia Comercial",
        "Liderazgo",
        "Gestión de Proyectos",
        "Emprendimiento",
        "Metodologías Ágiles",
        "Scrum",
        "Kanban",
        "Lean",
        "Six Sigma",
        "Calidad",
        "Sostenibilidad",
        "Medio Ambiente",
        "Energías Renovables"
    ];

    // Limpiar el select y agregar la opción por defecto
    cursoCategoria.innerHTML = '<option value="">Seleccione una categoría</option>';

    // Agregar las categorías al select (solo para mostrar en el HTML)
    categorias.sort().forEach(categoria => {
        const option = document.createElement('option');
        option.value = categoria;
        option.textContent = categoria;
        cursoCategoria.appendChild(option);
    });
}

function editCurso(id) {
    const cursos = getCursos();
    const curso = cursos.find(c => c.id === parseInt(id));
    
    if (curso) {
        cursoModalTitle.textContent = 'Editar Curso';
        cursoId.value = curso.id;
        document.getElementById('cursoNombre').value = curso.nombre;
        // Extraer solo el número de la duración
        const duracionNum = curso.duracion.replace(' horas', '');
        document.getElementById('cursoDuracion').value = duracionNum;
        document.getElementById('cursoInstructor').value = curso.instructor;
        document.getElementById('cursoPrecio').value = curso.precio;
        
        // Cargar categorías predefinidas antes de asignar el valor
        cargarCategoriasPredefinidas();
        document.getElementById('cursoCategoria').value = curso.categoria;
        
        document.getElementById('cursoTipo').value = curso.tipo;
        
        // Mostrar campos adicionales para cursos personalizados (sin fecha inicio/fin)
        if (curso.tipo === 'personalizado') {
            cursoPersonalizadoFields.style.display = 'block';
            document.getElementById('cursoCliente').value = curso.cliente || '';
            document.getElementById('cursoTipoCliente').value = curso.tipoCliente || '';
            document.getElementById('cursoParticipantes').value = curso.numeroParticipantes || '';
            document.getElementById('cursoGrupoDestinatario').value = curso.grupoDestinatario || '';
        } else {
            cursoPersonalizadoFields.style.display = 'none';
        }
        
        cursoModal.style.display = 'block';
        cursoAlert.style.display = 'none';
        
        // Limpiar mensajes de error
        document.querySelectorAll('.error-message').forEach(el => {
            el.style.display = 'none';
        });
        document.querySelectorAll('.form-control').forEach(el => {
            el.classList.remove('error');
        });
    }
}

function viewUnidadesCurso(id) {
    const cursos = getCursos();
    const curso = cursos.find(c => c.id === parseInt(id));
    
    if (curso) {
        unidadesModalTitle.textContent = `Unidades del Curso: ${curso.nombre}`;
        cursoUnidadId.value = curso.id;
        unidadesModal.style.display = 'block';
        unidadesAlert.style.display = 'none';
        loadUnidadesTable(curso.id);
    }
}

function deleteCurso(id) {
    const cursos = getCursos();
    const curso = cursos.find(c => c.id === parseInt(id));
    
    if (!curso) return;
    
    // Verificar si hay estudiantes inscritos en este curso
    const estudiantes = getEstudiantes();
    const estudiantesInscritos = estudiantes.filter(e => e.cursoId === parseInt(id));
    
    if (estudiantesInscritos.length > 0) {
        showToast('No se puede eliminar el curso porque tiene estudiantes inscritos', 'error');
        return;
    }
    
    confirmationTitle.textContent = 'Eliminar Curso';
    confirmationMessage.textContent = `¿Está seguro de que desea eliminar el curso "${curso.nombre}"? Esta acción no se puede deshacer.`;
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        const filteredCursos = cursos.filter(c => c.id !== parseInt(id));
        saveCursos(filteredCursos);
        confirmationModal.style.display = 'none';
        showToast('Curso eliminado correctamente', 'success');
        loadCursosTable();
    };
}

function saveCurso(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validateCursoForm()) {
        return;
    }
    
    const cursos = getCursos();
    const id = cursoId.value ? parseInt(cursoId.value) : null;
    const nombre = document.getElementById('cursoNombre').value.trim();
    const duracion = document.getElementById('cursoDuracion').value;
    const instructor = document.getElementById('cursoInstructor').value.trim();
    const precio = parseFloat(document.getElementById('cursoPrecio').value);
    const categoria = document.getElementById('cursoCategoria').value.trim();
    const tipo = document.getElementById('cursoTipo').value;
    
    if (id) {
        // Editar curso existente
        const cursoIndex = cursos.findIndex(c => c.id === id);
        if (cursoIndex !== -1) {
            cursos[cursoIndex].nombre = nombre;
            cursos[cursoIndex].duracion = `${duracion} horas`;
            cursos[cursoIndex].instructor = instructor;
            cursos[cursoIndex].precio = precio;
            cursos[cursoIndex].categoria = categoria;
            cursos[cursoIndex].tipo = tipo;
            
            // Guardar campos adicionales para cursos personalizados (sin fecha inicio/fin)
            if (tipo === 'personalizado') {
                cursos[cursoIndex].cliente = document.getElementById('cursoCliente').value;
                cursos[cursoIndex].tipoCliente = document.getElementById('cursoTipoCliente').value;
                cursos[cursoIndex].numeroParticipantes = parseInt(document.getElementById('cursoParticipantes').value) || 0;
                cursos[cursoIndex].grupoDestinatario = document.getElementById('cursoGrupoDestinatario').value;
            } else {
                // Eliminar campos de personalización si se cambió a curso regular
                delete cursos[cursoIndex].cliente;
                delete cursos[cursoIndex].tipoCliente;
                delete cursos[cursoIndex].numeroParticipantes;
                delete cursos[cursoIndex].grupoDestinatario;
            }
            
            saveCursos(cursos);
            showAlert(cursoAlert, 'Curso actualizado correctamente', 'success');
            
            // Recargar tabla de cursos después de un breve retraso
            setTimeout(() => {
                cursoModal.style.display = 'none';
                loadCursosTable();
            }, 1500);
        }
    } else {
        // Agregar nuevo curso
        const newCurso = {
            id: Date.now(), // ID único basado en timestamp
            nombre: nombre,
            duracion: `${duracion} horas`,
            instructor: instructor,
            precio: precio,
            categoria: categoria,
            tipo: tipo,
            unidades: []
        };
        
        // Agregar campos adicionales para cursos personalizados (sin fecha inicio/fin)
        if (tipo === 'personalizado') {
            newCurso.cliente = document.getElementById('cursoCliente').value;
            newCurso.tipoCliente = document.getElementById('cursoTipoCliente').value;
            newCurso.numeroParticipantes = parseInt(document.getElementById('cursoParticipantes').value) || 0;
            newCurso.grupoDestinatario = document.getElementById('cursoGrupoDestinatario').value;
        }
        
        cursos.push(newCurso);
        saveCursos(cursos);
        showAlert(cursoAlert, 'Curso agregado correctamente', 'success');
        
        // Recargar tabla de cursos después de un breve retraso
        setTimeout(() => {
            cursoModal.style.display = 'none';
            loadCursosTable();
        }, 1500);
    }
}

function validateCursoForm() {
    let isValid = true;
    
    // Validar nombre
    const nombre = document.getElementById('cursoNombre').value.trim();
    if (!nombre) {
        showFormError('cursoNombreError', 'El nombre del curso es obligatorio');
        isValid = false;
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(nombre)) {
        showFormError('cursoNombreError', 'Solo se permiten letras y espacios');
        isValid = false;
    } else if (nombre.length > 50) {
        showFormError('cursoNombreError', 'Máximo 50 caracteres');
        isValid = false;
    } else {
        hideFormError('cursoNombreError');
    }
    
    // Validar duración
    const duracion = document.getElementById('cursoDuracion').value;
    if (!duracion || duracion <= 0) {
        showFormError('cursoDuracionError', 'La duración debe ser un número positivo');
        isValid = false;
    } else if (duracion.toString().length > 3) {
        showFormError('cursoDuracionError', 'Máximo 3 cifras');
        isValid = false;
    } else {
        hideFormError('cursoDuracionError');
    }
    
    // Validar instructor
    const instructor = document.getElementById('cursoInstructor').value.trim();
    if (!instructor) {
        showFormError('cursoInstructorError', 'El instructor es obligatorio');
        isValid = false;
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(instructor)) {
        showFormError('cursoInstructorError', 'Solo se permiten letras y espacios');
        isValid = false;
    } else if (instructor.length > 50) {
        showFormError('cursoInstructorError', 'Máximo 50 caracteres');
        isValid = false;
    } else {
        hideFormError('cursoInstructorError');
    }
    
    // Validar precio
    const precio = document.getElementById('cursoPrecio').value;
    if (!precio || precio < 0) {
        showFormError('cursoPrecioError', 'El precio debe ser un número positivo');
        isValid = false;
    } else if (precio.toString().replace('.', '').length > 4) {
        showFormError('cursoPrecioError', 'Máximo 4 cifras');
        isValid = false;
    } else {
        hideFormError('cursoPrecioError');
    }
    
    // Validar categoría (ahora con opciones predefinidas)
    const categoria = document.getElementById('cursoCategoria').value;
    if (!categoria) {
        showFormError('cursoCategoriaError', 'Debe seleccionar una categoría');
        isValid = false;
    } else {
        hideFormError('cursoCategoriaError');
    }
    
    // Validar número de participantes si es curso personalizado
    if (document.getElementById('cursoTipo').value === 'personalizado') {
        const participantes = document.getElementById('cursoParticipantes').value;
        if (participantes && participantes.toString().length > 4) {
            showFormError('cursoParticipantesError', 'Máximo 4 cifras');
            isValid = false;
        }
    }
    
    return isValid;
}

function loadCursosTable(page = 1) {
    currentCursosPage = page;
    const cursos = getCursos();
    const searchText = searchCursos.value.toLowerCase();
    
    // Filtrar cursos si hay texto de búsqueda
    filteredCursos = filterData(cursos, searchText, 'cursos');
    
    // Paginar resultados
    const pagination = paginateArray(filteredCursos, page, ITEMS_PER_PAGE);
    const paginatedCursos = pagination.items;
    
    cursosTableBody.innerHTML = '';
    
    // Eliminar controles de paginación existentes
    document.querySelectorAll('.pagination-controls').forEach(el => {
        if (el.closest('#cursos')) {
            el.remove();
        }
    });
    
    if (paginatedCursos.length === 0) {
        cursosTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No hay cursos registrados</td></tr>';
        return;
    }
    
    paginatedCursos.forEach(curso => {
        const tr = document.createElement('tr');
        
        const tipoTexto = curso.tipo === 'personalizado' ? 'Personalizado' : 'Estándar';
        
        tr.innerHTML = `
            <td>${curso.nombre}</td>
            <td>${curso.duracion}</td>
            <td>${curso.instructor}</td>
            <td>$${curso.precio.toFixed(2)}</td>
            <td>${curso.categoria}</td>
            <td>${tipoTexto}</td>
            <td>
                <button class="btn btn-sm btn-primary edit-curso" data-id="${curso.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm btn-info view-unidades" data-id="${curso.id}">
                    <i class="fas fa-list"></i> Unidades
                </button>
                <button class="btn btn-sm btn-danger delete-curso" data-id="${curso.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        
        cursosTableBody.appendChild(tr);
    });
    
    // Agregar controles de paginación
    if (pagination.totalPages > 1) {
        const paginationControls = createPaginationControls(page, pagination.totalPages, 'cursos');
        cursosTableBody.parentNode.insertAdjacentHTML('afterend', paginationControls);
        
        // Agregar event listeners a los botones de paginación
        setTimeout(() => {
            document.querySelectorAll('.pagination-btn').forEach(btn => {
                btn.addEventListener('click', handlePaginationClick);
            });
        }, 100);
    }
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.edit-curso').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cursoId = e.currentTarget.getAttribute('data-id');
            editCurso(cursoId);
        });
    });
    
    document.querySelectorAll('.view-unidades').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cursoId = e.currentTarget.getAttribute('data-id');
            viewUnidadesCurso(cursoId);
        });
    });
    
    document.querySelectorAll('.delete-curso').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cursoId = e.currentTarget.getAttribute('data-id');
            deleteCurso(cursoId);
        });
    });
}

function toggleCursoFields() {
    const tipo = cursoTipo.value;
    if (tipo === 'personalizado') {
        cursoPersonalizadoFields.style.display = 'block';
        // Ocultar campos de fecha si existen
        const fechaInicioField = document.getElementById('cursoFechaInicio');
        const fechaFinField = document.getElementById('cursoFechaFin');
        if (fechaInicioField) fechaInicioField.parentNode.style.display = 'none';
        if (fechaFinField) fechaFinField.parentNode.style.display = 'none';
    } else {
        cursoPersonalizadoFields.style.display = 'none';
    }
}

// Funciones para Unidades
function addNewUnidad() {
    unidadFormTitle.textContent = 'Agregar Nueva Unidad';
    unidadForm.reset();
    unidadId.value = '';
    unidadFormModal.style.display = 'block';
    unidadFormAlert.style.display = 'none';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });
}

function editUnidad(id) {
    const cursos = getCursos();
    const cursoId = parseInt(cursoUnidadId.value);
    const curso = cursos.find(c => c.id === cursoId);
    
    if (curso && curso.unidades) {
        const unidad = curso.unidades.find(u => u.id === parseInt(id));
        
        if (unidad) {
            unidadFormTitle.textContent = 'Editar Unidad';
            unidadId.value = unidad.id;
            document.getElementById('unidadNombre').value = unidad.nombre;
            document.getElementById('unidadDescripcion').value = unidad.descripcion || '';
            // Extraer solo el número de la duración
            const duracionNum = unidad.duracion.replace(' horas', '');
            document.getElementById('unidadDuracion').value = duracionNum;
            
            unidadFormModal.style.display = 'block';
            unidadFormAlert.style.display = 'none';
            
            // Limpiar mensajes de error
            document.querySelectorAll('.error-message').forEach(el => {
                el.style.display = 'none';
            });
            document.querySelectorAll('.form-control').forEach(el => {
                el.classList.remove('error');
            });
        }
    }
}

function deleteUnidad(id) {
    const cursos = getCursos();
    const cursoId = parseInt(cursoUnidadId.value);
    const cursoIndex = cursos.findIndex(c => c.id === cursoId);
    
    if (cursoIndex === -1) return;
    
    confirmationTitle.textContent = 'Eliminar Unidad';
    confirmationMessage.textContent = '¿Está seguro de que desea eliminar esta unidad? Esta acción no se puede deshacer.';
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        cursos[cursoIndex].unidades = cursos[cursoIndex].unidades.filter(u => u.id !== parseInt(id));
        saveCursos(cursos);
        confirmationModal.style.display = 'none';
        showToast('Unidad eliminada correctamente', 'success');
        loadUnidadesTable(cursoId);
    };
}

function saveUnidad(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validateUnidadForm()) {
        return;
    }
    
    const cursos = getCursos();
    const cursoId = parseInt(cursoUnidadId.value);
    const cursoIndex = cursos.findIndex(c => c.id === cursoId);
    
    if (cursoIndex === -1) {
        showAlert(unidadFormAlert, 'Error al guardar la unidad', 'error');
        return;
    }
    
    const id = unidadId.value ? parseInt(unidadId.value) : null;
    const nombre = document.getElementById('unidadNombre').value.trim();
    const descripcion = document.getElementById('unidadDescripcion').value.trim();
    const duracion = document.getElementById('unidadDuracion').value;
    
    if (id) {
        // Editar unidad existente
        const unidadIndex = cursos[cursoIndex].unidades.findIndex(u => u.id === id);
        if (unidadIndex !== -1) {
            cursos[cursoIndex].unidades[unidadIndex].nombre = nombre;
            cursos[cursoIndex].unidades[unidadIndex].descripcion = descripcion;
            cursos[cursoIndex].unidades[unidadIndex].duracion = `${duracion} horas`;
            
            saveCursos(cursos);
            showAlert(unidadFormAlert, 'Unidad actualizada correctamente', 'success');
            
            // Recargar tabla de unidades después de un breve retraso
            setTimeout(() => {
                unidadFormModal.style.display = 'none';
                loadUnidadesTable(cursoId);
                }, 1500);
        }
    } else {
        // Agregar nueva unidad
        const newUnidad = {
            id: Date.now(), // ID único basado en timestamp
            nombre: nombre,
            descripcion: descripcion,
            duracion: `${duracion} horas`
        };
        
        if (!cursos[cursoIndex].unidades) {
            cursos[cursoIndex].unidades = [];
        }
        
        cursos[cursoIndex].unidades.push(newUnidad);
        saveCursos(cursos);
        showAlert(unidadFormAlert, 'Unidad agregada correctamente', 'success');
        
        // Recargar tabla de unidades después de un breve retraso
        setTimeout(() => {
            unidadFormModal.style.display = 'none';
            loadUnidadesTable(cursoId);
        }, 1500);
        }
}

function validateUnidadForm() {
    let isValid = true;
    
    // Validar nombre
    const nombre = document.getElementById('unidadNombre').value.trim();
    if (!nombre) {
        showFormError('unidadNombreError', 'El nombre de la unidad es obligatorio');
        isValid = false;
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(nombre)) {
        showFormError('unidadNombreError', 'Solo se permiten letras y espacios');
        isValid = false;
    } else if (nombre.length > 50) {
        showFormError('unidadNombreError', 'Máximo 50 caracteres');
        isValid = false;
    } else {
        hideFormError('unidadNombreError');
    }
    
    // Validar duración
    const duracion = document.getElementById('unidadDuracion').value;
    if (!duracion || duracion <= 0) {
        showFormError('unidadDuracionError', 'La duración debe ser un número positivo');
        isValid = false;
    } else if (duracion.toString().length > 3) {
        showFormError('unidadDuracionError', 'Máximo 3 cifras');
        isValid = false;
    } else {
        hideFormError('unidadDuracionError');
    }
    
    return isValid;
}

function loadUnidadesTable(cursoId, page = 1) {
    currentUnidadesPage = page;
    const cursos = getCursos();
    const curso = cursos.find(c => c.id === parseInt(cursoId));
    
    unidadesTableBody.innerHTML = '';
    
    // Eliminar controles de paginación existentes
    document.querySelectorAll('.pagination-controls').forEach(el => {
        if (el.closest('#unidadesModal')) {
            el.remove();
        }
    });
    
    if (!curso || !curso.unidades || curso.unidades.length === 0) {
        unidadesTableBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No hay unidades registradas para este curso</td></tr>';
        return;
    }
    
    // Paginar resultados
    const pagination = paginateArray(curso.unidades, page, ITEMS_PER_PAGE);
    const paginatedUnidades = pagination.items;
    
    paginatedUnidades.forEach(unidad => {
        const tr = document.createElement('tr');
        
        tr.innerHTML = `
            <td>${unidad.nombre}</td>
            <td>${unidad.descripcion || '-'}</td>
            <td>${unidad.duracion}</td>
            <td>
                <button class="btn btn-sm btn-primary edit-unidad" data-id="${unidad.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm btn-danger delete-unidad" data-id="${unidad.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        
        unidadesTableBody.appendChild(tr);
    });
    
    // Agregar controles de paginación
    if (pagination.totalPages > 1) {
        const paginationControls = createPaginationControls(page, pagination.totalPages, 'unidades');
        unidadesTableBody.parentNode.insertAdjacentHTML('afterend', paginationControls);
        
        // Agregar event listeners a los botones de paginación
        setTimeout(() => {
            document.querySelectorAll('.pagination-btn').forEach(btn => {
                btn.addEventListener('click', handlePaginationClick);
            });
        }, 100);
    }
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.edit-unidad').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const unidadId = e.currentTarget.getAttribute('data-id');
            editUnidad(unidadId);
        });
    });
    
    document.querySelectorAll('.delete-unidad').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const unidadId = e.currentTarget.getAttribute('data-id');
            deleteUnidad(unidadId);
        });
    });
}

// Funciones para Estudiantes
function addNewEstudiante() {
    estudianteModalTitle.textContent = 'Agregar Nuevo Estudiante';
    estudianteForm.reset();
    estudianteId.value = '';
    estudianteModal.style.display = 'block';
    estudianteAlert.style.display = 'none';
    
    // Limpiar mensajes de error
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.form-control').forEach(el => {
        el.classList.remove('error');
    });
    
    // Cargar cursos en el selector
    loadCursosSelector();
}

function editEstudiante(id) {
    const estudiantes = getEstudiantes();
    const estudiante = estudiantes.find(e => e.id === parseInt(id));
    
    if (estudiante) {
        estudianteModalTitle.textContent = 'Editar Estudiante';
        estudianteId.value = estudiante.id;
        document.getElementById('estudianteCedula').value = estudiante.cedula;
        document.getElementById('estudianteNombre').value = estudiante.nombre;
        document.getElementById('estudianteEmail').value = estudiante.email;
        document.getElementById('estudianteTelefono').value = estudiante.telefono;
        
        // Cargar cursos en el selector y seleccionar el curso actual
        loadCursosSelector(estudiante.cursoId);
        
        estudianteModal.style.display = 'block';
        estudianteAlert.style.display = 'none';
        
        // Limpiar mensajes de error
        document.querySelectorAll('.error-message').forEach(el => {
            el.style.display = 'none';
        });
        document.querySelectorAll('.form-control').forEach(el => {
            el.classList.remove('error');
        });
    }
}

function toggleEstudianteStatus(id) {
    const estudiantes = getEstudiantes();
    const estudianteIndex = estudiantes.findIndex(e => e.id === parseInt(id));
    
    if (estudianteIndex !== -1) {
        estudiantes[estudianteIndex].activo = !estudiantes[estudianteIndex].activo;
        saveEstudiantes(estudiantes);
        showToast(`Estudiante ${estudiantes[estudianteIndex].activo ? 'activado' : 'desactivado'} correctamente`, 'success');
        loadEstudiantesTable();
    }
}

function deleteEstudiante(id) {
    const estudiantes = getEstudiantes();
    const estudiante = estudiantes.find(e => e.id === parseInt(id));
    
    if (!estudiante) return;
    
    confirmationTitle.textContent = 'Eliminar Estudiante';
    confirmationMessage.textContent = `¿Está seguro de que desea eliminar al estudiante "${estudiante.nombre}"? Esta acción no se puede deshacer.`;
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        const filteredEstudiantes = estudiantes.filter(e => e.id !== parseInt(id));
        saveEstudiantes(filteredEstudiantes);
        confirmationModal.style.display = 'none';
        showToast('Estudiante eliminado correctamente', 'success');
        loadEstudiantesTable();
    };
}

function saveEstudiante(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validateEstudianteForm()) {
        return;
    }
    
    const estudiantes = getEstudiantes();
    const id = estudianteId.value ? parseInt(estudianteId.value) : null;
    const cedula = document.getElementById('estudianteCedula').value.trim();
    const nombre = document.getElementById('estudianteNombre').value.trim();
    const email = document.getElementById('estudianteEmail').value.trim();
    const telefono = document.getElementById('estudianteTelefono').value.trim();
    const cursoId = parseInt(document.getElementById('estudianteCurso').value);
    
    // Validar que la cédula sea única
    const existingEstudiante = estudiantes.find(e => e.cedula === cedula && e.id !== id);
    if (existingEstudiante) {
        showFormError('estudianteCedulaError', 'La cédula de identidad ya está registrada');
        return;
    }
    
    if (id) {
        // Editar estudiante existente
        const estudianteIndex = estudiantes.findIndex(e => e.id === id);
        if (estudianteIndex !== -1) {
            estudiantes[estudianteIndex].cedula = cedula;
            estudiantes[estudianteIndex].nombre = nombre;
            estudiantes[estudianteIndex].email = email;
            estudiantes[estudianteIndex].telefono = telefono;
            estudiantes[estudianteIndex].cursoId = cursoId;
            
            saveEstudiantes(estudiantes);
            showAlert(estudianteAlert, 'Estudiante actualizado correctamente', 'success');
            
            // Recargar tabla de estudiantes después de un breve retraso
            setTimeout(() => {
                estudianteModal.style.display = 'none';
                loadEstudiantesTable();
            }, 1500);
        }
    } else {
        // Agregar nuevo estudiante
        const newEstudiante = {
            id: Date.now(), // ID único basado en timestamp
            cedula: cedula,
            nombre: nombre,
            email: email,
            telefono: telefono,
            cursoId: cursoId,
            activo: true
        };
        
        estudiantes.push(newEstudiante);
        saveEstudiantes(estudiantes);
        showAlert(estudianteAlert, 'Estudiante agregado correctamente', 'success');
        
        // Recargar tabla de estudiantes después de un breve retraso
        setTimeout(() => {
            estudianteModal.style.display = 'none';
            loadEstudiantesTable();
        }, 1500);
    }
}

function validateEstudianteForm() {
    let isValid = true;
    
    // Validar cédula
    const cedula = document.getElementById('estudianteCedula').value.trim();
    if (!cedula) {
        showFormError('estudianteCedulaError', 'La cédula es obligatoria');
        isValid = false;
    } else if (!/^\d+$/.test(cedula)) {
        showFormError('estudianteCedulaError', 'La cédula debe contener solo números');
        isValid = false;
    } else if (cedula.length < 6 || cedula.length > 8) {
        showFormError('estudianteCedulaError', 'La cédula debe tener entre 6 y 8 dígitos');
        isValid = false;
    } else {
        hideFormError('estudianteCedulaError');
    }
    
    // Validar nombre
    const nombre = document.getElementById('estudianteNombre').value.trim();
    if (!nombre) {
        showFormError('estudianteNombreError', 'El nombre es obligatorio');
        isValid = false;
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(nombre)) {
        showFormError('estudianteNombreError', 'Solo se permiten letras y espacios');
        isValid = false;
    } else if (nombre.length > 50) {
        showFormError('estudianteNombreError', 'Máximo 50 caracteres');
        isValid = false;
    } else {
        hideFormError('estudianteNombreError');
    }
    
    // Validar email
    const email = document.getElementById('estudianteEmail').value.trim();
    if (!email) {
        showFormError('estudianteEmailError', 'El email es obligatorio');
        isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormError('estudianteEmailError', 'El formato del email no es válido');
        isValid = false;
    } else {
        hideFormError('estudianteEmailError');
    }
    
    // Validar teléfono
    const telefono = document.getElementById('estudianteTelefono').value.trim();
    if (!telefono) {
        showFormError('estudianteTelefonoError', 'El teléfono es obligatorio');
        isValid = false;
    } else if (!/^\d+$/.test(telefono)) {
        showFormError('estudianteTelefonoError', 'El teléfono debe contener solo números');
        isValid = false;
    } else if (telefono.length !== 10) {
        showFormError('estudianteTelefonoError', 'El teléfono debe tener 10 dígitos');
        isValid = false;
    } else {
        hideFormError('estudianteTelefonoError');
    }
    
    // Validar curso
    const cursoId = document.getElementById('estudianteCurso').value;
    if (!cursoId) {
        showFormError('estudianteCursoError', 'Debe seleccionar un curso');
        isValid = false;
    } else {
        hideFormError('estudianteCursoError');
    }
    
    return isValid;
}

function loadEstudiantesTable(page = 1) {
    currentEstudiantesPage = page;
    const estudiantes = getEstudiantes();
    const cursos = getCursos();
    const searchText = searchEstudiantes.value.toLowerCase();
    
    // Filtrar estudiantes si hay texto de búsqueda
    filteredEstudiantes = filterData(estudiantes, searchText, 'estudiantes');
    
    // Paginar resultados
    const pagination = paginateArray(filteredEstudiantes, page, ITEMS_PER_PAGE);
    const paginatedEstudiantes = pagination.items;
    
    estudiantesTableBody.innerHTML = '';
    
    // Eliminar controles de paginación existentes
    document.querySelectorAll('.pagination-controls').forEach(el => {
        if (el.closest('#estudiantes')) {
            el.remove();
        }
    });
    
    if (paginatedEstudiantes.length === 0) {
        estudiantesTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No hay estudiantes registrados</td></tr>';
        return;
    }
    
    paginatedEstudiantes.forEach(estudiante => {
        const tr = document.createElement('tr');
        const curso = cursos.find(c => c.id === estudiante.cursoId);
        const cursoNombre = curso ? curso.nombre : 'Curso no encontrado';
        
        tr.innerHTML = `
            <td>${estudiante.cedula}</td>
            <td>${estudiante.nombre}</td>
            <td>${estudiante.email}</td>
            <td>+58 ${estudiante.telefono}</td>
            <td>${cursoNombre}</td>
            <td>
                <label class="status-toggle">
                    <input type="checkbox" ${estudiante.activo ? 'checked' : ''} data-id="${estudiante.id}">
                    <span class="status-slider"></span>
                </label>
            </td>
            <td>
                <button class="btn btn-sm btn-primary edit-estudiante" data-id="${estudiante.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm btn-danger delete-estudiante" data-id="${estudiante.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        
        estudiantesTableBody.appendChild(tr);
    });
    
    // Agregar controles de paginación
    if (pagination.totalPages > 1) {
        const paginationControls = createPaginationControls(page, pagination.totalPages, 'estudiantes');
        estudiantesTableBody.parentNode.insertAdjacentHTML('afterend', paginationControls);
        
        // Agregar event listeners a los botones de paginación
        setTimeout(() => {
            document.querySelectorAll('.pagination-btn').forEach(btn => {
                btn.addEventListener('click', handlePaginationClick);
            });
        }, 100);
    }
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.edit-estudiante').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const estudianteId = e.currentTarget.getAttribute('data-id');
            editEstudiante(estudianteId);
        });
    });
    
    document.querySelectorAll('.delete-estudiante').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const estudianteId = e.currentTarget.getAttribute('data-id');
            deleteEstudiante(estudianteId);
        });
    });
    
    // Agregar event listeners a los toggles de estado
    document.querySelectorAll('.status-toggle input').forEach(toggle => {
        toggle.addEventListener('change', (e) => {
            const estudianteId = e.currentTarget.getAttribute('data-id');
            toggleEstudianteStatus(estudianteId);
        });
    });
}

function loadCursosSelector(selectedId = null) {
    const cursos = getCursos();
    estudianteCurso.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Seleccione un curso';
    estudianteCurso.appendChild(defaultOption);
    
    cursos.forEach(curso => {
        const option = document.createElement('option');
        option.value = curso.id;
        option.textContent = curso.nombre;
        if (selectedId && curso.id === selectedId) {
            option.selected = true;
        }
        estudianteCurso.appendChild(option);
    });
}

// Funciones de utilidad y seguridad
function encryptData(data) {
    // Cifrar datos sensibles antes de almacenarlos
    return CryptoJS.AES.encrypt(data, encryptionKey).toString();
}

function decryptData(encryptedData) {
    // Descifrar datos almacenados
    const bytes = CryptoJS.AES.decrypt(encryptedData, encryptionKey);
    return bytes.toString(CryptoJS.enc.Utf8);
}

function showFormError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    
    const inputElement = errorElement.previousElementSibling;
    if (inputElement && inputElement.classList.contains('form-control')) {
        inputElement.classList.add('error');
    }
}

function hideFormError(elementId) {
    const errorElement = document.getElementById(elementId);
    errorElement.style.display = 'none';
    
    const inputElement = errorElement.previousElementSibling;
    if (inputElement && inputElement.classList.contains('form-control')) {
        inputElement.classList.remove('error');
    }
}

function showAlert(alertElement, message, type) {
    alertElement.textContent = message;
    alertElement.className = `alert alert-${type}`;
    alertElement.style.display = 'block';
    
    // Desplazarse hasta la alerta
    alertElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function checkPasswordStrength(inputElement = passwordInput, strengthElement = passwordStrength, strengthTextElement = passwordStrengthText) {
    const password = inputElement.value;
    let strength = 0;
    
    // Si está vacío, ocultar la barra de fortaleza
    if (password.length === 0) {
        strengthElement.className = 'password-strength';
        strengthTextElement.textContent = '';
        strengthTextElement.className = 'strength-text';
        return;
    }
    
    // Verificar longitud
    if (password.length >= 8) strength++;
    
    // Verificar si contiene letras minúsculas
    if (/[a-z]/.test(password)) strength++;
    
    // Verificar si contiene letras mayúsculas
    if (/[A-Z]/.test(password)) strength++;
    
    // Verificar si contiene números
    if (/[0-9]/.test(password)) strength++;
    
    // Verificar si contiene caracteres especiales
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    // Actualizar la visualización de fortaleza
    if (strength <= 2) {
        strengthElement.className = 'password-strength strength-weak';
        strengthTextElement.textContent = 'Contraseña débil';
        strengthTextElement.className = 'strength-text strength-weak-text';
    } else if (strength <= 4) {
        strengthElement.className = 'password-strength strength-medium';
        strengthTextElement.textContent = 'Contraseña media';
        strengthTextElement.className = 'strength-text strength-medium-text';
    } else {
        strengthElement.className = 'password-strength strength-strong';
        strengthTextElement.textContent = 'Contraseña fuerte';
        strengthTextElement.className = 'strength-text strength-strong-text';
    }
}

function encryptPassword(password) {
    return CryptoJS.SHA256(password).toString();
}

function verifyPassword(password, encryptedPassword) {
    return encryptPassword(password) === encryptedPassword;
}

function showToast(message, type) {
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
            toastContainer.removeChild(toast);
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

// Función para paginar cualquier array
function paginateArray(array, page, itemsPerPage) {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return {
        items: array.slice(startIndex, endIndex),
        totalPages: Math.ceil(array.length / itemsPerPage),
        currentPage: page,
        totalItems: array.length
    };
}


// Función para generar controles de paginación
function createPaginationControls(page, totalPages, sectionId) {
    if (totalPages <= 1) return '';
    
    let paginationHTML = `
        <div class="pagination-controls" style="margin-top: 20px; display: flex; justify-content: center; align-items: center; gap: 10px;">
            <button class="btn btn-sm btn-secondary pagination-btn" data-page="first" data-section="${sectionId}" ${page === 1 ? 'disabled' : ''}>
                <i class="fas fa-fast-backward"></i>
            </button>
            <button class="btn btn-sm btn-secondary pagination-btn" data-page="prev" data-section="${sectionId}" ${page === 1 ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i>
            </button>
            <span>Página ${page} de ${totalPages}</span>
            <button class="btn btn-sm btn-secondary pagination-btn" data-page="next" data-section="${sectionId}" ${page === totalPages ? 'disabled' : ''}>
                <i class="fas fa-chevron-right"></i>
            </button>
            <button class="btn btn-sm btn-secondary pagination-btn" data-page="last" data-section="${sectionId}" ${page === totalPages ? 'disabled' : ''}>
                <i class="fas fa-fast-forward"></i>
            </button>
        </div>
    `;
    return paginationHTML;
}

// Función para manejar los clics en la paginación
function handlePaginationClick(e) {
    const targetPage = e.currentTarget.getAttribute('data-page');
    const sectionId = e.currentTarget.getAttribute('data-section');
    
    // Obtener la página actual según la sección
    let currentPage;
    switch(sectionId) {
        case 'cursos':
            currentPage = currentCursosPage;
            break;
        case 'estudiantes':
            currentPage = currentEstudiantesPage;
            break;
        case 'instructores':
            currentPage = currentInstructoresPage;
            break;
        case 'pagos':
            currentPage = currentPagosPage;
            break;
        case 'users':
            currentPage = currentUsersPage;
            break;
        case 'unidades':
            currentPage = currentUnidadesPage;
            break;
        case 'inasistencias':
            currentPage = currentInasistenciasPage;
            break;
        case 'inasistenciasEstudiantes':
            currentPage = currentInasistenciasEstudiantesPage;
            break;
        case 'calificaciones':
            currentPage = currentCalificacionesPage;
            break;
        default:
            return;
    }
    
    // Obtener datos para calcular el total de páginas
    let data = [];
    switch(sectionId) {
        case 'cursos':
            data = filteredCursos.length > 0 ? filteredCursos : getCursos();
            break;
        case 'estudiantes':
            data = filteredEstudiantes.length > 0 ? filteredEstudiantes : getEstudiantes();
            break;
        case 'instructores':
            data = filteredInstructores.length > 0 ? filteredInstructores : getInstructores();
            break;
        case 'pagos':
            data = filteredPagos.length > 0 ? filteredPagos : getPagos();
            break;
        case 'users':
            data = filteredUsers.length > 0 ? filteredUsers : getUsers();
            break;
        case 'unidades':
            const cursoId = document.getElementById('cursoUnidadId') ? parseInt(document.getElementById('cursoUnidadId').value) : 0;
            const cursos = getCursos();
            const curso = cursos.find(c => c.id === cursoId);
            data = curso && curso.unidades ? curso.unidades : [];
            break;
        case 'inasistencias':
            data = filteredInasistencias.length > 0 ? filteredInasistencias : getAsistenciasProfesores();
            break;
        case 'inasistenciasEstudiantes':
            data = filteredInasistenciasEstudiantes.length > 0 ? filteredInasistenciasEstudiantes : getInasistenciasEstudiantes();
            break;
        case 'calificaciones':
            data = filteredCalificaciones.length > 0 ? filteredCalificaciones : getCalificaciones();
            break;
        default:
            data = [];
    }
    
    const totalPages = Math.ceil(data.length / ITEMS_PER_PAGE);
    
    // Determinar la nueva página según el botón clickeado
    let newPage;
    switch(targetPage) {
        case 'first':
            newPage = 1;
            break;
        case 'prev':
            newPage = Math.max(1, currentPage - 1);
            break;
        case 'next':
            newPage = Math.min(totalPages, currentPage + 1);
            break;
        case 'last':
            newPage = totalPages;
            break;
        default:
            newPage = parseInt(targetPage);
    }
    
    // Llamar a la función de carga adecuada
    switch(sectionId) {
        case 'cursos':
            loadCursosTable(newPage);
            break;
        case 'estudiantes':
            loadEstudiantesTable(newPage);
            break;
        case 'instructores':
            loadInstructoresTable(newPage);
            break;
        case 'pagos':
            loadPagosTable(newPage);
            break;
        case 'users':
            loadUsersTable(newPage);
            break;
        case 'unidades':
            const cursoId = document.getElementById('cursoUnidadId') ? parseInt(document.getElementById('cursoUnidadId').value) : 0;
            loadUnidadesTable(cursoId, newPage);
            break;
        case 'inasistencias':
            loadAsistenciasProfesoresTable(newPage);
            break;
        case 'inasistenciasEstudiantes':
            loadInasistenciasEstudiantesTable(newPage);
            break;
        case 'calificaciones':
            loadCalificacionesTable(newPage);
            break;
    }
}

// Función auxiliar para filtrar datos
function filterData(data, searchText, sectionId) {
    if (!searchText) return data;
    
    switch(sectionId) {
        case 'cursos':
            return data.filter(item => 
                item.nombre.toLowerCase().includes(searchText) ||
                item.instructor.toLowerCase().includes(searchText) ||
                item.categoria.toLowerCase().includes(searchText)
            );
        case 'estudiantes':
            const cursos = getCursos();
            return data.filter(item => {
                const curso = cursos.find(c => c.id === item.cursoId);
                const cursoNombre = curso ? curso.nombre : '';
                return (
                    item.cedula.toLowerCase().includes(searchText) ||
                    item.nombre.toLowerCase().includes(searchText) ||
                    item.email.toLowerCase().includes(searchText) ||
                    cursoNombre.toLowerCase().includes(searchText)
                );
            });
        case 'instructores':
            const cursosInstructores = getCursos();
            return data.filter(item => {
                const curso = cursosInstructores.find(c => c.id === item.cursoId);
                const cursoNombre = curso ? curso.nombre : '';
                return (
                    item.nombre.toLowerCase().includes(searchText) ||
                    item.email.toLowerCase().includes(searchText) ||
                    item.especialidad.toLowerCase().includes(searchText) ||
                    cursoNombre.toLowerCase().includes(searchText)
                );
            });
        case 'pagos':
            const estudiantesPagos = getEstudiantes();
            const cursosPagos = getCursos();
            return data.filter(item => {
                const estudiante = estudiantesPagos.find(e => e.id === item.estudianteId);
                const curso = cursosPagos.find(c => c.id === item.cursoId);
                
                const estudianteNombre = estudiante ? estudiante.nombre.toLowerCase() : '';
                const cursoNombre = curso ? curso.nombre.toLowerCase() : '';
                
                return (
                    estudianteNombre.includes(searchText) ||
                    cursoNombre.includes(searchText) ||
                    item.monto.toString().includes(searchText) ||
                    item.fechaPago.includes(searchText) ||
                    item.metodoPago.toLowerCase().includes(searchText) ||
                    item.estado.toLowerCase().includes(searchText)
                );
            });
        case 'inasistencias':
            // Filtrar asistencias de profesores
            const profesoresInasistencias = getInstructores();
            const cursosInasistencias = getCursos();
            return data.filter(item => {
                const curso = cursosInasistencias.find(c => c.id === item.cursoId);
                const profesor = profesoresInasistencias.find(i => i.id === item.profesorId);
                
                const cursoNombre = curso ? curso.nombre.toLowerCase() : '';
                const profesorNombre = profesor ? profesor.nombre.toLowerCase() : '';
                
                // Convertir estado de asistencia a texto
                const estadoAsistencia = item.asistio ? 'asistió' : 'no asistió';
                
                return (
                    item.fecha.includes(searchText) ||
                    cursoNombre.includes(searchText) ||
                    profesorNombre.includes(searchText) ||
                    estadoAsistencia.includes(searchText) ||
                    (item.justificacion && item.justificacion.toLowerCase().includes(searchText))
                );
            });
        case 'inasistenciasEstudiantes':
            const estudiantesInasistenciasEst = getEstudiantes();
            const cursosInasistenciasEst = getCursos();
            return data.filter(item => {
                const curso = cursosInasistenciasEst.find(c => c.id === item.cursoId);
                const estudiante = estudiantesInasistenciasEst.find(e => e.id === item.estudianteId);
                
                const cursoNombre = curso ? curso.nombre.toLowerCase() : '';
                const estudianteNombre = estudiante ? estudiante.nombre.toLowerCase() : '';
                
                // Obtener nombre de la unidad
                let unidadNombre = '';
                if (curso && curso.unidades) {
                    const unidad = curso.unidades.find(u => u.id === item.unidadId);
                    unidadNombre = unidad ? unidad.nombre.toLowerCase() : '';
                }
                
                // Convertir estado de asistencia a texto
                const estadoAsistencia = item.asistio ? 'asistió' : 'no asistió';
                
                return (
                    cursoNombre.includes(searchText) ||
                    unidadNombre.includes(searchText) ||
                    estudianteNombre.includes(searchText) ||
                    item.fecha.includes(searchText) ||
                    estadoAsistencia.includes(searchText) ||
                    (item.justificacion && item.justificacion.toLowerCase().includes(searchText))
                );
            });
        case 'calificaciones':
            const estudiantesCalificaciones = getEstudiantes();
            const cursosCalificaciones = getCursos();
            return data.filter(item => {
                const estudiante = estudiantesCalificaciones.find(e => e.id === item.estudianteId);
                const curso = cursosCalificaciones.find(c => c.id === item.cursoId);
                
                const estudianteNombre = estudiante ? estudiante.nombre.toLowerCase() : '';
                const cursoNombre = curso ? curso.nombre.toLowerCase() : '';
                
                // Obtener nombre de la unidad
                let unidadNombre = '';
                if (curso && curso.unidades) {
                    const unidad = curso.unidades.find(u => u.id === item.unidadId);
                    unidadNombre = unidad ? unidad.nombre.toLowerCase() : '';
                }
                
                return (
                    estudianteNombre.includes(searchText) ||
                    cursoNombre.includes(searchText) ||
                    unidadNombre.includes(searchText) ||
                    item.nota.toString().includes(searchText) ||
                    (item.observaciones && item.observaciones.toLowerCase().includes(searchText))
                );
            });
        case 'users':
            return data.filter(item => 
                item.username.toLowerCase().includes(searchText) ||
                item.role.toLowerCase().includes(searchText) ||
                (item.name && item.name.toLowerCase().includes(searchText)) ||
                (item.lastAccess && item.lastAccess.toLowerCase().includes(searchText))
            );
        default:
            return data.filter(item => 
                JSON.stringify(item).toLowerCase().includes(searchText)
            );
    }
}

// Funciones para Asistencias de Profesores
function addNewAsistenciaProfesor() {
    inasistenciaModalTitle.textContent = 'Registrar Asistencia de Profesor';
    inasistenciaForm.reset();
    inasistenciaId.value = '';
    inasistenciaAsistio.checked = true;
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
    loadCursosSelectorAsistencias();
    // Limpiar selector de profesores
    inasistenciaProfesor.innerHTML = '<option value="">Seleccione un profesor</option>';
}

function editAsistenciaProfesor(id) {
    const asistencias = getAsistenciasProfesores();
    const asistencia = asistencias.find(a => a.id === parseInt(id));
    
    if (asistencia) {
        inasistenciaModalTitle.textContent = 'Editar Asistencia de Profesor';
        inasistenciaId.value = asistencia.id;
        inasistenciaFecha.value = asistencia.fecha;
        inasistenciaAsistio.checked = asistencia.asistio;
        inasistenciaJustificacion.value = asistencia.justificacion || '';
        
        // Cargar cursos en el selector y seleccionar el curso actual
        loadCursosSelectorAsistencias(asistencia.cursoId);
        // Cargar profesores del curso seleccionado
        loadProfesoresPorCurso(asistencia.profesorId);
        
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

function deleteAsistenciaProfesor(id) {
    const asistencias = getAsistenciasProfesores();
    const asistencia = asistencias.find(a => a.id === parseInt(id));
    
    if (!asistencia) return;
    
    confirmationTitle.textContent = 'Eliminar Registro de Asistencia';
    confirmationMessage.textContent = '¿Está seguro de que desea eliminar este registro de asistencia? Esta acción no se puede deshacer.';
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        const filteredAsistencias = asistencias.filter(a => a.id !== parseInt(id));
        saveAsistenciasProfesores(filteredAsistencias);
        confirmationModal.style.display = 'none';
        showToast('Registro de asistencia eliminado correctamente', 'success');
        loadAsistenciasProfesoresTable();
    };
}

function saveAsistenciaProfesor(e) {
    e.preventDefault();
    
    // Validar formulario
    if (!validateAsistenciaProfesorForm()) {
        return;
    }
    
    const asistencias = getAsistenciasProfesores();
    const id = inasistenciaId.value ? parseInt(inasistenciaId.value) : null;
    const fecha = inasistenciaFecha.value;
    const cursoId = parseInt(inasistenciaCurso.value);
    const profesorId = parseInt(inasistenciaProfesor.value);
    const asistio = inasistenciaAsistio.checked;
    const justificacion = inasistenciaJustificacion.value.trim();
    
    if (id) {
        // Editar asistencia existente
        const asistenciaIndex = asistencias.findIndex(a => a.id === id);
        if (asistenciaIndex !== -1) {
            asistencias[asistenciaIndex].fecha = fecha;
            asistencias[asistenciaIndex].cursoId = cursoId;
            asistencias[asistenciaIndex].profesorId = profesorId;
            asistencias[asistenciaIndex].asistio = asistio;
            asistencias[asistenciaIndex].justificacion = justificacion;
            
            saveAsistenciasProfesores(asistencias);
            showAlert(inasistenciaAlert, 'Asistencia actualizada correctamente', 'success');
            
            // Recargar tabla después de un breve retraso
            setTimeout(() => {
                inasistenciaModal.style.display = 'none';
                loadAsistenciasProfesoresTable();
            }, 1500);
        }
    } else {
        // Agregar nueva asistencia
        const nuevaAsistencia = {
            id: Date.now(), // ID único basado en timestamp
            fecha: fecha,
            cursoId: cursoId,
            profesorId: profesorId,
            asistio: asistio,
            justificacion: justificacion
        };
        
        asistencias.push(nuevaAsistencia);
        saveAsistenciasProfesores(asistencias);
        showAlert(inasistenciaAlert, 'Asistencia registrada correctamente', 'success');
        
        // Recargar tabla después de un breve retraso
        setTimeout(() => {
            inasistenciaModal.style.display = 'none';
            loadAsistenciasProfesoresTable();
        }, 1500);
    }
}

function validateAsistenciaProfesorForm() {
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
    
    // Validar profesor
    const profesorId = inasistenciaProfesor.value;
    if (!profesorId) {
        showFormError('inasistenciaProfesorError', 'Debe seleccionar un profesor');
        isValid = false;
    } else {
        hideFormError('inasistenciaProfesorError');
    }
    
    return isValid;
}

function loadCursosSelectorAsistencias(selectedId = null) {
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
}

function loadProfesoresPorCurso(selectedId = null) {
    const cursoId = parseInt(inasistenciaCurso.value);
    if (!cursoId) {
        inasistenciaProfesor.innerHTML = '<option value="">Seleccione un profesor</option>';
        return;
    }
    
    const profesores = getInstructores();
    const profesoresDelCurso = profesores.filter(p => p.cursoId === cursoId);
    
    inasistenciaProfesor.innerHTML = '';
    
    // Agregar opción por defecto
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Seleccione un profesor';
    inasistenciaProfesor.appendChild(defaultOption);
    
    profesoresDelCurso.forEach(profesor => {
        const option = document.createElement('option');
        option.value = profesor.id;
        option.textContent = profesor.nombre;
        if (selectedId && profesor.id === selectedId) {
            option.selected = true;
        }
        inasistenciaProfesor.appendChild(option);
    });
}

function loadAsistenciasProfesoresTable(page = 1) {
    currentInasistenciasPage = page;
    const asistencias = getAsistenciasProfesores();
    const cursos = getCursos();
    const profesores = getInstructores();
    const searchText = searchInasistencias.value.toLowerCase();
    
    // Filtrar asistencias si hay texto de búsqueda
    filteredInasistencias = filterData(asistencias, searchText, 'inasistencias');
    
    // Paginar resultados
    const pagination = paginateArray(filteredInasistencias, page, ITEMS_PER_PAGE);
    const paginatedAsistencias = pagination.items;
    
    inasistenciasTableBody.innerHTML = '';
    
    // Eliminar controles de paginación existentes
    document.querySelectorAll('.pagination-controls').forEach(el => {
        if (el.closest('#inasistencias')) {
            el.remove();
        }
    });
    
    if (paginatedAsistencias.length === 0) {
        inasistenciasTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No hay registros de asistencia</td></tr>';
        return;
    }
    
    paginatedAsistencias.forEach(asistencia => {
        const tr = document.createElement('tr');
        const curso = cursos.find(c => c.id === asistencia.cursoId);
        const profesor = profesores.find(p => p.id === asistencia.profesorId);
        
        const cursoNombre = curso ? curso.nombre : 'Curso no encontrado';
        const profesorNombre = profesor ? profesor.nombre : 'Profesor no encontrado';
        const asistioTexto = asistencia.asistio ? 'Sí' : 'No';
        const asistioClase = asistencia.asistio ? 'status-active' : 'status-inactive';
        
        tr.innerHTML = `
            <td>${asistencia.fecha}</td>
            <td>${cursoNombre}</td>
            <td>${profesorNombre}</td>
            <td><span class="status-badge ${asistioClase}">${asistioTexto}</span></td>
            <td>${asistencia.justificacion || '-'}</td>
            <td>
                <button class="btn btn-sm btn-primary edit-asistencia" data-id="${asistencia.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm btn-danger delete-asistencia" data-id="${asistencia.id}">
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
    document.querySelectorAll('.edit-asistencia').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const asistenciaId = e.currentTarget.getAttribute('data-id');
            editAsistenciaProfesor(asistenciaId);
        });
    });
    
    document.querySelectorAll('.delete-asistencia').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const asistenciaId = e.currentTarget.getAttribute('data-id');
            deleteAsistenciaProfesor(asistenciaId);
        });
    });
}

// Funciones para métricas y estadísticas
function loadMetrics() {
    const cursos = getCursos();
    const estudiantes = getEstudiantes();
    const instructores = getInstructores();
    const pagos = getPagos();
    
    // Calcular total de ingresos
    const totalIngresos = pagos
        .filter(p => p.estado === 'pagado')
        .reduce((sum, pago) => sum + pago.monto, 0);
    
    // Actualizar métricas en el DOM
    document.getElementById('totalCursos').textContent = cursos.length;
    document.getElementById('totalEstudiantes').textContent = estudiantes.length;
    document.getElementById('totalProfesores').textContent = instructores.length;
    document.getElementById('totalIngresos').textContent = `$${totalIngresos.toFixed(2)}`;
}

// Añadir estilos CSS para los badges de estado y tooltips
const style = document.createElement('style');
style.textContent = `
    .status-badge {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
    }
    .status-active {
        background-color: #d4edda;
        color: #155724;
    }
    .status-inactive {
        background-color: #f8d7da;
        color: #721c24;
    }
    .validation-tooltip {
        position: absolute;
        background-color: #f8d7da;
        color: #721c24;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
        margin-left: 10px;
        display: none;
    }
    .form-control.error {
        border-color: #dc3545;
    }
`;
document.head.appendChild(style);

// Función auxiliar para generar colores
function generarColores(cantidad) {
    const colores = [];
    for (let i = 0; i < cantidad; i++) {
        const hue = (i * 360 / cantidad) % 360;
        colores.push(`hsla(${hue}, 70%, 60%, 0.7)`);
    }
    return colores;
}

// Manejar redimensionamiento de ventana
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (document.getElementById('estadisticas').classList.contains('active')) {
            // Recargar gráficas cuando se redimensiona la ventana
            loadMetrics();
            
            // Destruir gráficas existentes
            if (typeof Chart !== 'undefined') {
                Chart.helpers.each(Chart.instances, function(instance) {
                    instance.destroy();
                });
            }
            
            // Volver a renderizar las gráficas
            renderDistribucionCursosChart();
            renderEstadosEstudiantesChart();
            renderIngresosMensualesChart();
            renderEstadoPagosChart();
            renderEstadoProfesoresChart();
            renderInasistenciasMensualesChart();
        }
    }, 250);
});
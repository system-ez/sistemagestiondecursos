// Módulo 4: Generar Certificados
let currentCertificadosPage = 1;
let filteredCertificados = [];
let filtrosActivos = {
    plantilla: '',
    fechaInicio: '',
    fechaFin: ''
};

// Inicializar módulo de generar certificados
function initializeGenerarCertificados() {
    // Cargar certificados
    loadCertificadosTable();
    
    // Cargar filtros
    loadFiltros();
}

// Cargar tabla de certificados
function loadCertificadosTable(page = 1) {
    currentCertificadosPage = page;
    const certificados = getCertificados();
    const searchText = document.getElementById('searchCertificados').value.toLowerCase();
    
    // Filtrar certificados
    let certificadosFiltrados = filterData(certificados, searchText, 'certificados');
    
    // Aplicar filtros adicionales
    certificadosFiltrados = aplicarFiltrosCertificados(certificadosFiltrados);
    
    filteredCertificados = certificadosFiltrados;
    
    // Paginar resultados
    const pagination = paginateArray(filteredCertificados, page, ITEMS_PER_PAGE);
    const paginatedCertificados = pagination.items;
    
    const tbody = document.getElementById('certificadosTableBody');
    tbody.innerHTML = '';
    
    if (paginatedCertificados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No hay certificados generados</td></tr>';
        return;
    }
    
    const plantillas = getPlantillas();
    
    paginatedCertificados.forEach(certificado => {
        const tr = document.createElement('tr');
        const plantilla = plantillas.find(p => p.id === certificado.plantillaId);
        const plantillaNombre = plantilla ? plantilla.nombre : 'Plantilla no encontrada';
        
        tr.innerHTML = `
            <td>${certificado.id}</td>
            <td>${plantillaNombre}</td>
            <td>${certificado.estudiante}</td>
            <td>${new Date(certificado.fechaCreacion).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-sm btn-primary ver-certificado-btn" data-id="${certificado.id}">
                    <i class="fas fa-eye"></i> Ver
                </button>
                <button class="btn btn-sm btn-info descargar-certificado-btn" data-id="${certificado.id}">
                    <i class="fas fa-download"></i> PDF
                </button>
                <button class="btn btn-sm btn-warning editar-certificado-btn" data-id="${certificado.id}">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-sm btn-danger eliminar-certificado-btn" data-id="${certificado.id}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </td>
        `;
        
        tbody.appendChild(tr);
    });
    
    // Actualizar controles de paginación
    updatePaginationControls('certificadosPagination', page, pagination.totalPages, 'certificados');
    
    // Agregar event listeners
    addCertificadosEventListeners();
}

// Agregar event listeners a los botones de certificados
function addCertificadosEventListeners() {
    // Botón ver certificado
    document.querySelectorAll('.ver-certificado-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const certificadoId = e.currentTarget.getAttribute('data-id');
            verCertificado(certificadoId);
        });
    });
    
    // Botón descargar certificado
    document.querySelectorAll('.descargar-certificado-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const certificadoId = e.currentTarget.getAttribute('data-id');
            descargarCertificado(certificadoId);
        });
    });
    
    // Botón editar certificado
    document.querySelectorAll('.editar-certificado-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const certificadoId = e.currentTarget.getAttribute('data-id');
            editarCertificado(certificadoId);
        });
    });
    
    // Botón eliminar certificado
    document.querySelectorAll('.eliminar-certificado-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const certificadoId = e.currentTarget.getAttribute('data-id');
            eliminarCertificado(certificadoId);
        });
    });
}

// Ver certificado
function verCertificado(certificadoId) {
    const certificados = getCertificados();
    const certificado = certificados.find(c => c.id === parseInt(certificadoId));
    
    if (certificado) {
        mostrarVistaPreviaCertificado(certificado);
    }
}

// Mostrar vista previa del certificado
function mostrarVistaPreviaCertificado(certificado) {
    const plantillas = getPlantillas();
    const plantilla = plantillas.find(p => p.id === certificado.plantillaId);
    
    if (!plantilla) {
        showToast('No se encontró la plantilla del certificado', 'error');
        return;
    }
    
    // Crear modal de vista previa
    const modalHTML = `
        <div class="modal certificado-preview-modal" id="certificadoPreviewModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Vista Previa del Certificado - ${certificado.estudiante}</h2>
                    <span class="close">&times;</span>
                </div>
                <div class="certificado-preview-container" style="width: 100%; overflow: auto; padding: 20px; background: #f5f5f5; display: flex; justify-content: center;">
                    <div id="certificadoPreviewContent" style="transform-origin: center; transform: scale(0.8);"></div>
                </div>
                <div style="text-align: center; margin-top: 20px;">
                    <button class="btn btn-primary" id="descargarDesdePreviewBtn" data-id="${certificado.id}">
                        <i class="fas fa-download"></i> Descargar PDF
                    </button>
                    <button class="btn btn-secondary" id="cerrarPreviewBtn" style="margin-left: 10px;">
                        <i class="fas fa-times"></i> Cerrar
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Agregar modal al DOM
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Generar contenido del certificado
    generarContenidoCertificadoParaVistaPrevia(plantilla, certificado.datos, 'certificadoPreviewContent');
    
    // Mostrar modal
    const modal = document.getElementById('certificadoPreviewModal');
    modal.style.display = 'block';
    
    // Event listeners del modal
    const closeBtn = modal.querySelector('.close');
    const cerrarBtn = document.getElementById('cerrarPreviewBtn');
    
    const closeModal = () => {
        modal.style.display = 'none';
        setTimeout(() => {
            if (document.body.contains(modal)) {
                modal.remove();
            }
        }, 300);
    };
    
    closeBtn.addEventListener('click', closeModal);
    if (cerrarBtn) {
        cerrarBtn.addEventListener('click', closeModal);
    }
    
    const descargarBtn = document.getElementById('descargarDesdePreviewBtn');
    descargarBtn.addEventListener('click', () => {
        descargarCertificado(certificado.id);
        closeModal();
    });
    
    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}

// Generar contenido del certificado para vista previa (exactamente como en el editor)
function generarContenidoCertificadoParaVistaPrevia(plantilla, datos, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    // Crear elemento de certificado (mismo tamaño que en el editor)
    const certificadoElement = document.createElement('div');
    certificadoElement.id = 'certificado-vista-previa';
    certificadoElement.style.width = '800px';
    certificadoElement.style.height = '600px';
    certificadoElement.style.position = 'relative';
    certificadoElement.style.margin = '0 auto';
    certificadoElement.style.boxSizing = 'border-box';
    certificadoElement.style.overflow = 'hidden';
    certificadoElement.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)';
    
    // Aplicar fondo exactamente como en la plantilla
    if (plantilla.fondo) {
        certificadoElement.style.backgroundImage = `url(${plantilla.fondo})`;
        certificadoElement.style.backgroundSize = 'cover';
        certificadoElement.style.backgroundPosition = 'center';
        certificadoElement.style.backgroundRepeat = 'no-repeat';
    } else {
        certificadoElement.style.backgroundColor = 'white';
    }
    
    // Agregar campos con datos y estilos exactos
    plantilla.campos.forEach((campo, index) => {
        const campoElement = document.createElement('div');
        campoElement.className = 'campo-certificado-vista-previa';
        campoElement.style.position = 'absolute';
        campoElement.style.left = `${campo.x}px`;
        campoElement.style.top = `${campo.y}px`;
        campoElement.style.width = `${campo.width}px`;
        campoElement.style.height = `${campo.height}px`;
        campoElement.style.margin = '0';
        campoElement.style.padding = '0';
        campoElement.style.boxSizing = 'border-box';
        
        // Aplicar TODOS los estilos exactamente como en la plantilla
        campoElement.style.fontFamily = campo.fontFamily || 'Arial';
        campoElement.style.fontSize = `${campo.fontSize}px`;
        campoElement.style.color = campo.color || '#000000';
        campoElement.style.textAlign = campo.align || 'left';
        campoElement.style.fontWeight = campo.bold ? 'bold' : 'normal';
        campoElement.style.fontStyle = campo.italic ? 'italic' : 'normal';
        campoElement.style.textDecoration = campo.underline ? 'underline' : 'none';
        campoElement.style.display = 'flex';
        campoElement.style.alignItems = 'center';
        campoElement.style.justifyContent = campo.align === 'center' ? 'center' : 
                                           campo.align === 'right' ? 'flex-end' : 'flex-start';
        campoElement.style.lineHeight = '1.2';
        campoElement.style.overflow = 'hidden';
        campoElement.style.wordWrap = 'break-word';
        campoElement.style.whiteSpace = 'pre-wrap';
        
        // Agregar contenido según el tipo de campo y datos
        let contenido = '';
        switch(campo.tipo) {
            case 'nombre':
                contenido = datos.nombre || '[Nombre del Estudiante]';
                break;
            case 'curso':
                contenido = datos.curso || '[Nombre del Curso]';
                break;
            case 'fecha':
                contenido = datos.fecha || '[Fecha]';
                break;
            case 'instructor':
                contenido = datos.instructor || '[Nombre del Instructor]';
                break;
            case 'horas':
                contenido = datos.horas || '[Horas del Curso]';
                break;
            default:
                contenido = datos[campo.tipo] || `[${campo.tipo}]`;
        }
        
        campoElement.textContent = contenido;
        certificadoElement.appendChild(campoElement);
    });
    
    container.appendChild(certificadoElement);
}

// Descargar certificado como PDF (CORREGIDO)
function descargarCertificado(certificadoId) {
    const certificados = getCertificados();
    const certificado = certificados.find(c => c.id === parseInt(certificadoId));
    
    if (!certificado) {
        showToast('Certificado no encontrado', 'error');
        return;
    }
    
    const plantillas = getPlantillas();
    const plantilla = plantillas.find(p => p.id === certificado.plantillaId);
    
    if (!plantilla) {
        showToast('Plantilla no encontrada', 'error');
        return;
    }
    
    showToast('Generando PDF, por favor espere...', 'info');
    
    // Crear elemento temporal VISIBLE para html2canvas
    const tempContainer = document.createElement('div');
    tempContainer.id = 'temp-pdf-container-' + Date.now();
    tempContainer.style.width = '800px';
    tempContainer.style.height = '600px';
    tempContainer.style.position = 'absolute';
    tempContainer.style.left = '0';
    tempContainer.style.top = '0';
    tempContainer.style.zIndex = '9999';
    tempContainer.style.backgroundColor = 'white';
    
    // Hacerlo visible pero fuera de la pantalla
    tempContainer.style.transform = 'translateX(-10000px)';
    
    document.body.appendChild(tempContainer);
    
    // Generar contenido del certificado
    generarContenidoCertificadoParaPDF(plantilla, certificado.datos, tempContainer);
    
    // Esperar a que se renderice el contenido y las imágenes se carguen
    setTimeout(() => {
        // Esperar a que las imágenes de fondo se carguen completamente
        const images = tempContainer.querySelectorAll('*');
        let imagesLoaded = 0;
        let totalImages = 0;
        
        images.forEach(element => {
            if (element.style.backgroundImage && element.style.backgroundImage !== 'none') {
                totalImages++;
                const img = new Image();
                img.onload = () => {
                    imagesLoaded++;
                    if (imagesLoaded === totalImages) {
                        generarCanvas();
                    }
                };
                img.onerror = () => {
                    imagesLoaded++;
                    if (imagesLoaded === totalImages) {
                        generarCanvas();
                    }
                };
                const bgImage = element.style.backgroundImage.replace(/url\(['"]?(.*?)['"]?\)/i, '$1');
                img.src = bgImage;
            }
        });
        
        if (totalImages === 0) {
            generarCanvas();
        }
        
        function generarCanvas() {
            html2canvas(tempContainer, {
                scale: 2, // Alta resolución
                useCORS: true,
                allowTaint: true,
                logging: false,
                width: 800,
                height: 600,
                scrollX: 0,
                scrollY: 0,
                backgroundColor: '#FFFFFF',
                onclone: function(clonedDoc) {
                    // Asegurar que los estilos se mantengan en el clon
                    const clonedContainer = clonedDoc.getElementById(tempContainer.id);
                    if (clonedContainer) {
                        clonedContainer.style.width = '800px';
                        clonedContainer.style.height = '600px';
                        clonedContainer.style.transform = 'none';
                        clonedContainer.style.position = 'relative';
                    }
                }
            }).then(canvas => {
                // Crear PDF en orientación landscape para mantener proporciones
                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF({
                    orientation: 'landscape',
                    unit: 'px',
                    format: [800, 600]
                });
                
                // Convertir canvas a imagen
                const imgData = canvas.toDataURL('image/jpeg', 0.95);
                
                // Agregar imagen al PDF ocupando toda la página
                pdf.addImage(imgData, 'JPEG', 0, 0, 800, 600, '', 'FAST');
                
                // Descargar PDF con nombre personalizado
                const fileName = `certificado_${certificado.estudiante.replace(/[^\w\s]/gi, '').replace(/\s+/g, '_').toLowerCase()}.pdf`;
                pdf.save(fileName);
                
                // Limpiar elemento temporal
                if (document.body.contains(tempContainer)) {
                    document.body.removeChild(tempContainer);
                }
                
                showToast('Certificado descargado correctamente', 'success');
            }).catch(error => {
                console.error('Error al generar PDF:', error);
                showToast('Error al generar el PDF: ' + error.message, 'error');
                if (document.body.contains(tempContainer)) {
                    document.body.removeChild(tempContainer);
                }
            });
        }
    }, 1000);
}

// Función para generar contenido del certificado para PDF (CORREGIDA)
function generarContenidoCertificadoParaPDF(plantilla, datos, container) {
    if (!container) return;
    
    container.innerHTML = '';
    
    // Crear elemento de certificado
    const certificadoElement = document.createElement('div');
    certificadoElement.style.width = '800px';
    certificadoElement.style.height = '600px';
    certificadoElement.style.position = 'relative';
    certificadoElement.style.margin = '0';
    certificadoElement.style.padding = '0';
    certificadoElement.style.boxSizing = 'border-box';
    certificadoElement.style.overflow = 'hidden';
    certificadoElement.style.backgroundColor = 'white';
    
    // Aplicar fondo - IMPORTANTE: usar URL directa
    if (plantilla.fondo && plantilla.fondo !== 'null') {
        certificadoElement.style.backgroundImage = `url(${plantilla.fondo})`;
        certificadoElement.style.backgroundSize = 'cover';
        certificadoElement.style.backgroundPosition = 'center';
        certificadoElement.style.backgroundRepeat = 'no-repeat';
    } else {
        certificadoElement.style.backgroundColor = 'white';
    }
    
    // Agregar campos con datos y estilos
    plantilla.campos.forEach((campo, index) => {
        const campoElement = document.createElement('div');
        campoElement.style.position = 'absolute';
        campoElement.style.left = `${campo.x}px`;
        campoElement.style.top = `${campo.y}px`;
        campoElement.style.width = `${campo.width}px`;
        campoElement.style.height = `${campo.height}px`;
        campoElement.style.margin = '0';
        campoElement.style.padding = '0';
        campoElement.style.boxSizing = 'border-box';
        campoElement.style.backgroundColor = 'transparent';
        
        // Aplicar TODOS los estilos
        campoElement.style.fontFamily = campo.fontFamily || 'Arial, sans-serif';
        campoElement.style.fontSize = `${campo.fontSize}px`;
        campoElement.style.color = campo.color || '#000000';
        campoElement.style.textAlign = campo.align || 'left';
        campoElement.style.fontWeight = campo.bold ? 'bold' : 'normal';
        campoElement.style.fontStyle = campo.italic ? 'italic' : 'normal';
        campoElement.style.textDecoration = campo.underline ? 'underline' : 'none';
        campoElement.style.display = 'flex';
        campoElement.style.alignItems = 'center';
        campoElement.style.justifyContent = campo.align === 'center' ? 'center' : 
                                           campo.align === 'right' ? 'flex-end' : 'flex-start';
        campoElement.style.lineHeight = '1.2';
        campoElement.style.overflow = 'hidden';
        campoElement.style.wordWrap = 'break-word';
        campoElement.style.whiteSpace = 'pre-wrap';
        
        // Agregar contenido según el tipo de campo y datos
        let contenido = '';
        switch(campo.tipo) {
            case 'nombre':
                contenido = datos.nombre || '[Nombre del Estudiante]';
                break;
            case 'curso':
                contenido = datos.curso || '[Nombre del Curso]';
                break;
            case 'fecha':
                contenido = datos.fecha || '[Fecha]';
                break;
            case 'instructor':
                contenido = datos.instructor || '[Nombre del Instructor]';
                break;
            case 'horas':
                contenido = datos.horas || '[Horas del Curso]';
                break;
            default:
                contenido = datos[campo.tipo] || `[${campo.tipo}]`;
        }
        
        campoElement.textContent = contenido;
        certificadoElement.appendChild(campoElement);
    });
    
    container.appendChild(certificadoElement);
}

// Descargar certificados masivamente (CORREGIDO)
function descargarCertificadosMasivamente() {
    if (filteredCertificados.length === 0) {
        showToast('No hay certificados para descargar', 'warning');
        return;
    }
    
    confirmationTitle.textContent = 'Descargar Certificados';
    confirmationMessage.textContent = `¿Está seguro de que desea descargar ${filteredCertificados.length} certificados? Esta acción puede tomar varios minutos.`;
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        confirmationModal.style.display = 'none';
        
        // Mostrar indicador de progreso
        showToast(`Iniciando descarga de ${filteredCertificados.length} certificados...`, 'info');
        
        // Crear archivo ZIP
        const zip = new JSZip();
        let procesados = 0;
        
        // Procesar cada certificado
        filteredCertificados.forEach((certificado, index) => {
            setTimeout(() => {
                generarCertificadoParaZip(certificado, zip).then(() => {
                    procesados++;
                    
                    // Actualizar progreso
                    if (procesados % 5 === 0 || procesados === filteredCertificados.length) {
                        showToast(`Procesando... ${procesados}/${filteredCertificados.length} certificados`, 'info');
                    }
                    
                    if (procesados === filteredCertificados.length) {
                        // Todos los certificados procesados, generar ZIP
                        zip.generateAsync({ 
                            type: 'blob',
                            compression: 'DEFLATE',
                            compressionOptions: { level: 6 }
                        }).then(content => {
                            // Descargar ZIP
                            saveAs(content, `certificados_lote_${new Date().toISOString().split('T')[0]}.zip`);
                            showToast('Descarga masiva completada', 'success');
                        });
                    }
                });
            }, index * 1000); // Mayor espacio entre generaciones
        });
    };
}

// Generar certificado para ZIP (CORREGIDO)
function generarCertificadoParaZip(certificado, zip) {
    return new Promise((resolve) => {
        const certificados = getCertificados();
        const cert = certificados.find(c => c.id === certificado.id);
        
        if (!cert) {
            resolve();
            return;
        }
        
        const plantillas = getPlantillas();
        const plantilla = plantillas.find(p => p.id === cert.plantillaId);
        
        if (!plantilla) {
            resolve();
            return;
        }
        
        // Crear elemento temporal VISIBLE
        const tempContainer = document.createElement('div');
        tempContainer.id = 'temp-zip-container-' + Date.now() + '-' + cert.id;
        tempContainer.style.width = '800px';
        tempContainer.style.height = '600px';
        tempContainer.style.position = 'absolute';
        tempContainer.style.left = '0';
        tempContainer.style.top = '0';
        tempContainer.style.zIndex = '9999';
        tempContainer.style.backgroundColor = 'white';
        tempContainer.style.transform = 'translateX(-10000px)';
        
        document.body.appendChild(tempContainer);
        
        // Generar contenido
        generarContenidoCertificadoParaPDF(plantilla, cert.datos, tempContainer);
        
        setTimeout(() => {
            html2canvas(tempContainer, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                logging: false,
                width: 800,
                height: 600,
                scrollX: 0,
                scrollY: 0,
                backgroundColor: '#FFFFFF'
            }).then(canvas => {
                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF({
                    orientation: 'landscape',
                    unit: 'px',
                    format: [800, 600]
                });
                
                const imgData = canvas.toDataURL('image/jpeg', 0.95);
                pdf.addImage(imgData, 'JPEG', 0, 0, 800, 600, '', 'FAST');
                
                // Agregar PDF al ZIP
                const pdfBlob = pdf.output('blob');
                const fileName = `certificado_${cert.estudiante.replace(/[^\w\s]/gi, '').replace(/\s+/g, '_').toLowerCase()}.pdf`;
                zip.file(fileName, pdfBlob);
                
                // Limpiar
                if (document.body.contains(tempContainer)) {
                    document.body.removeChild(tempContainer);
                }
                resolve();
            }).catch(error => {
                console.error('Error al generar PDF para ZIP:', error);
                if (document.body.contains(tempContainer)) {
                    document.body.removeChild(tempContainer);
                }
                resolve();
            });
        }, 1000);
    });
}

// ... (el resto del código permanece igual)

// Editar certificado
function editarCertificado(certificadoId) {
    const certificados = getCertificados();
    const certificado = certificados.find(c => c.id === parseInt(certificadoId));
    
    if (!certificado) {
        showToast('Certificado no encontrado', 'error');
        return;
    }
    
    // Cambiar a la sección de rellenar certificados
    showSection('rellenar-certificados');
    
    // Cargar la plantilla y datos existentes
    setTimeout(() => {
        const plantillas = getPlantillas();
        const plantilla = plantillas.find(p => p.id === certificado.plantillaId);
        
        if (plantilla) {
            plantillaSeleccionadaRellenar = plantilla;
            mostrarFormularioRellenarConDatos(certificado.datos);
        }
    }, 100);
}

// Mostrar formulario con datos existentes para edición
function mostrarFormularioRellenarConDatos(datos) {
    const formularioContainer = document.getElementById('formularioCertificado');
    const formularioTitulo = document.getElementById('formularioTitulo');
    const camposFormulario = document.getElementById('camposFormulario');
    
    if (!formularioContainer || !formularioTitulo || !camposFormulario) return;
    
    // Actualizar título
    formularioTitulo.textContent = `Editar Certificado - ${plantillaSeleccionadaRellenar.nombre}`;
    
    // Generar campos del formulario con datos existentes
    camposFormulario.innerHTML = '';
    
    plantillaSeleccionadaRellenar.campos.forEach((campo, index) => {
        const campoDiv = document.createElement('div');
        campoDiv.className = 'campo-formulario';
        
        let tipoInput = 'text';
        let placeholder = '';
        let valor = datos[campo.tipo] || '';
        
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
                   value="${valor}"
                   ${campo.tipo === 'horas' ? 'min="1"' : ''}>
        `;
        
        camposFormulario.appendChild(campoDiv);
    });
    
    // Mostrar formulario
    formularioContainer.style.display = 'block';
    
    // Desplazar hasta el formulario
    formularioContainer.scrollIntoView({ behavior: 'smooth' });
    
    // Cambiar el texto del botón de guardar
    const submitBtn = document.querySelector('#certificadoForm button[type="submit"]');
    if (submitBtn) {
        submitBtn.textContent = 'Actualizar Certificado';
        submitBtn.classList.remove('btn-primary');
        submitBtn.classList.add('btn-warning');
    }
}

// Eliminar certificado
function eliminarCertificado(certificadoId) {
    const certificados = getCertificados();
    const certificado = certificados.find(c => c.id === parseInt(certificadoId));
    
    if (!certificado) return;
    
    confirmationTitle.textContent = 'Eliminar Certificado';
    confirmationMessage.textContent = `¿Está seguro de que desea eliminar el certificado de "${certificado.estudiante}"? Esta acción no se puede deshacer.`;
    confirmationModal.style.display = 'block';
    
    confirmYes.onclick = function() {
        const filteredCertificados = certificados.filter(c => c.id !== parseInt(certificadoId));
        saveCertificados(filteredCertificados);
        confirmationModal.style.display = 'none';
        showToast('Certificado eliminado correctamente', 'success');
        loadCertificadosTable();
    };
}

// Cargar filtros
function loadFiltros() {
    const plantillas = getPlantillas();
    const filtroPlantilla = document.getElementById('filtroPlantilla');
    
    if (filtroPlantilla) {
        filtroPlantilla.innerHTML = '<option value="">Todas las plantillas</option>';
        
        plantillas.forEach(plantilla => {
            const option = document.createElement('option');
            option.value = plantilla.id;
            option.textContent = plantilla.nombre;
            filtroPlantilla.appendChild(option);
        });
    }
}

// Aplicar filtros a certificados
function aplicarFiltrosCertificados(certificados) {
    let filtered = [...certificados];
    
    // Filtrar por plantilla
    if (filtrosActivos.plantilla) {
        filtered = filtered.filter(c => c.plantillaId === parseInt(filtrosActivos.plantilla));
    }
    
    // Filtrar por fecha de inicio
    if (filtrosActivos.fechaInicio) {
        filtered = filtered.filter(c => new Date(c.fechaCreacion) >= new Date(filtrosActivos.fechaInicio));
    }
    
    // Filtrar por fecha fin
    if (filtrosActivos.fechaFin) {
        const fechaFin = new Date(filtrosActivos.fechaFin);
        fechaFin.setHours(23, 59, 59, 999); // Incluir todo el día
        filtered = filtered.filter(c => new Date(c.fechaCreacion) <= fechaFin);
    }
    
    return filtered;
}

// Mostrar/ocultar filtros
function toggleFiltrosCertificados() {
    const filtrosContainer = document.getElementById('filtrosCertificados');
    if (filtrosContainer) {
        if (filtrosContainer.style.display === 'none') {
            filtrosContainer.style.display = 'block';
        } else {
            filtrosContainer.style.display = 'none';
        }
    }
}

// Aplicar filtros
function aplicarFiltros() {
    const filtroPlantilla = document.getElementById('filtroPlantilla');
    const filtroFechaInicio = document.getElementById('filtroFechaInicio');
    const filtroFechaFin = document.getElementById('filtroFechaFin');
    
    filtrosActivos.plantilla = filtroPlantilla ? filtroPlantilla.value : '';
    filtrosActivos.fechaInicio = filtroFechaInicio ? filtroFechaInicio.value : '';
    filtrosActivos.fechaFin = filtroFechaFin ? filtroFechaFin.value : '';
    
    currentCertificadosPage = 1;
    loadCertificadosTable(1);
    
    showToast('Filtros aplicados correctamente', 'success');
}

// Limpiar filtros
function limpiarFiltros() {
    const filtroPlantilla = document.getElementById('filtroPlantilla');
    const filtroFechaInicio = document.getElementById('filtroFechaInicio');
    const filtroFechaFin = document.getElementById('filtroFechaFin');
    
    if (filtroPlantilla) filtroPlantilla.value = '';
    if (filtroFechaInicio) filtroFechaInicio.value = '';
    if (filtroFechaFin) filtroFechaFin.value = '';
    
    filtrosActivos = {
        plantilla: '',
        fechaInicio: '',
        fechaFin: ''
    };
    
    currentCertificadosPage = 1;
    loadCertificadosTable(1);
    
    showToast('Filtros limpiados', 'info');
}

// Inicializar event listeners del módulo
document.addEventListener('DOMContentLoaded', function() {
    // Botón descargar masivo
    const descargarMasivoBtn = document.getElementById('descargarMasivoBtn');
    if (descargarMasivoBtn) {
        descargarMasivoBtn.addEventListener('click', descargarCertificadosMasivamente);
    }
    
    // Botón filtrar
    const filtrarCertificadosBtn = document.getElementById('filtrarCertificadosBtn');
    if (filtrarCertificadosBtn) {
        filtrarCertificadosBtn.addEventListener('click', toggleFiltrosCertificados);
    }
    
    // Botón aplicar filtros
    const aplicarFiltrosBtn = document.getElementById('aplicarFiltrosBtn');
    if (aplicarFiltrosBtn) {
        aplicarFiltrosBtn.addEventListener('click', aplicarFiltros);
    }
    
    // Botón limpiar filtros
    const limpiarFiltrosBtn = document.getElementById('limpiarFiltrosBtn');
    if (limpiarFiltrosBtn) {
        limpiarFiltrosBtn.addEventListener('click', limpiarFiltros);
    }
    
    // Búsqueda de certificados
    const searchCertificados = document.getElementById('searchCertificados');
    if (searchCertificados) {
        searchCertificados.addEventListener('input', () => {
            currentCertificadosPage = 1;
            loadCertificadosTable(1);
        });
    }
});

// Función auxiliar para obtener etiqueta del campo (necesaria para edición)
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
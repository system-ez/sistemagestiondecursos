// js/zeq-assistant.js - CÓDIGO COMPLETO OPTIMIZADO Y CORREGIDO
// CON TABLA COMPARATIVA MEJORADA Y MÁS ESTADÍSTICAS
// SIN BOTÓN DE RECARGAR - LA IA LO HACE AUTOMÁTICO
// SIN NOTIFICACIONES AUTOMÁTICAS
// MENSAJE DE BIENVENIDA MÁS CORTO
// AL BORRAR CHAT SE LIMPIA TODO PERO QUEDA MENSAJE DE BIENVENIDA

class ZeqAssistant {
    constructor() {
        this.isOpen = false;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.conversationHistory = [];
        this.systemData = this.initializeSystemData();
        this.lastDataHash = '';
        this.currentProcessing = null;
        this.certificadosContexto = null;
        this.isEsperandoRespuestaCertificado = false;
        this.isEsperandoOpcionFinal = false;
        this.hasShownWelcome = false;
        this.toastTimeout = null;
        this.setupGlobalEventListeners();
        this.initializeZeq();
        this.startRealTimeMonitoring();
    }

    initializeSystemData() {
        return {
            cursos: [],
            estudiantes: [],
            instructores: [],
            pagos: [],
            asistenciasUnidades: [],
            calificaciones: [],
            usuarios: [],
            recordatorios: [],
            certificados: [],
            plantillasCertificados: [],
            backups: [],
            configuraciones: [],
            notificaciones: [],
            logsAuditoria: []
        };
    }

    initializeZeq() {
        if (document.getElementById('zeqAssistant')) {
            return;
        }

        this.createZeqHTML();
        this.setupEventListeners();
        this.loadPosition();
        this.loadConversationHistory();
        this.loadAllSystemData();
    }

    createZeqHTML() {
        const zeqHTML = `
            <div class="chatbot-container" id="zeqAssistant">
                <div class="chatbot-modal" id="chatbotModal">
                    <div class="chatbot-header">
                        <div class="header-title">
                            <span class="chatbot-status" id="chatbotStatus"></span>
                            <i class="fas fa-robot"></i>
                            <div class="title-text">
                                <span class="main-title">Zeq - Asistente Inteligente</span>
                                <span class="sub-title">Versión 4.2</span>
                            </div>
                        </div>
                        <div class="header-actions">
                            <button class="header-btn" id="clearChat" title="Limpiar chat">
                                <i class="fas fa-eraser"></i>
                            </button>
                            <button class="chatbot-close" id="closeChatbot" title="Cerrar">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="chatbot-messages" id="chatMessages"></div>
                    
                    <div class="typing-indicator" id="typingIndicator">
                        <div class="typing-dots">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                        <span id="typingText">Zeq está analizando tu pregunta...</span>
                    </div>
                    
                    <div class="quick-actions" id="quickActions">
                        <button class="quick-action" data-action="ayuda" title="Mostrar todos los comandos">
                            <i class="fas fa-question-circle"></i>
                            <span>Ayuda / Comandos</span>
                        </button>
                    </div>
                    
                    <div class="chatbot-input-container">
                        <div class="input-wrapper">
                            <div class="text-area-container">
                                <textarea class="chatbot-input" id="chatInput" 
                                       placeholder="Pregunta a Zeq sobre estudiantes, cursos, pagos, certificados..." 
                                       maxlength="1000"
                                       autocomplete="off"
                                       rows="1"></textarea>
                                <div class="textarea-controls">
                                    <button class="new-line-btn" id="newLineBtn" title="Nueva línea (Shift+Enter)">
                                        <i class="fas fa-arrow-down"></i>
                                    </button>
                                </div>
                            </div>
                            <button class="chatbot-send" id="sendMessage" title="Enviar mensaje">
                                <i class="fas fa-paper-plane"></i>
                            </button>
                        </div>
                        <div class="input-hint" id="inputHint">
                            Presiona Enter para enviar • Shift+Enter para nueva línea • /ayuda para comandos
                        </div>
                    </div>
                </div>
                
                <button class="chatbot-button" id="chatbotButton" title="Abrir Zeq Assistant">
                    <i class="fas fa-robot"></i>
                    <span class="update-indicator" id="updateIndicator"></span>
                </button>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', zeqHTML);
        
        this.elements = {
            chatbotContainer: document.getElementById('zeqAssistant'),
            chatbotModal: document.getElementById('chatbotModal'),
            chatbotButton: document.getElementById('chatbotButton'),
            closeButton: document.getElementById('closeChatbot'),
            chatMessages: document.getElementById('chatMessages'),
            chatInput: document.getElementById('chatInput'),
            sendButton: document.getElementById('sendMessage'),
            newLineBtn: document.getElementById('newLineBtn'),
            typingIndicator: document.getElementById('typingIndicator'),
            typingText: document.getElementById('typingText'),
            quickActions: document.getElementById('quickActions'),
            clearChat: document.getElementById('clearChat'),
            updateIndicator: document.getElementById('updateIndicator'),
            chatbotStatus: document.getElementById('chatbotStatus'),
            inputHint: document.getElementById('inputHint')
        };
    }

    setupEventListeners() {
        const { 
            chatbotButton, closeButton, sendButton, chatInput, 
            quickActions, clearChat, newLineBtn
        } = this.elements;

        chatbotButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleChatbot();
        });
        
        closeButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeChatbot();
        });
        
        sendButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.sendMessage();
        });
        
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.stopPropagation();
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        chatInput.addEventListener('input', (e) => {
            this.autoResizeTextarea();
        });
        
        newLineBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.insertNewLine();
        });
        
        quickActions.addEventListener('click', (e) => {
            e.stopPropagation();
            if (e.target.closest('.quick-action')) {
                const action = e.target.closest('.quick-action').getAttribute('data-action');
                this.handleQuickAction(action);
            }
        });

        clearChat.addEventListener('click', (e) => {
            e.stopPropagation();
            this.clearConversation();
        });
        
        this.setupDragAndDrop();
        
        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.elements.chatbotContainer.contains(e.target)) {
                this.closeChatbot();
            }
        });

        this.elements.chatbotModal.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    autoResizeTextarea() {
        const textarea = this.elements.chatInput;
        textarea.style.height = 'auto';
        const newHeight = Math.min(textarea.scrollHeight, 200);
        textarea.style.height = newHeight + 'px';
    }

    insertNewLine() {
        const textarea = this.elements.chatInput;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        
        textarea.value = textarea.value.substring(0, start) + '\n' + textarea.value.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + 1;
        
        this.autoResizeTextarea();
        textarea.focus();
    }

    setupGlobalEventListeners() {
        const originalSetItem = localStorage.setItem.bind(localStorage);
        const originalRemoveItem = localStorage.removeItem.bind(localStorage);
        
        localStorage.setItem = (key, value) => {
            originalSetItem(key, value);
            
            if (key.includes('inventory_')) {
                setTimeout(() => {
                    this.handleSystemChange(key);
                }, 100);
            }
        };
        
        localStorage.removeItem = (key) => {
            originalRemoveItem(key);
            
            if (key.includes('inventory_')) {
                setTimeout(() => {
                    this.handleSystemChange(key);
                }, 100);
            }
        };
        
        window.addEventListener('storage', (e) => {
            if (e.key && e.key.includes('inventory_')) {
                setTimeout(() => {
                    this.handleSystemChange(e.key);
                }, 100);
            }
        });
    }

    handleSystemChange(key) {
        const moduleMap = {
            'inventory_cursos': 'cursos',
            'inventory_estudiantes': 'estudiantes',
            'inventory_pagos': 'pagos',
            'inventory_calificaciones': 'calificaciones',
            'inventory_certificados': 'certificados',
            'inventory_plantillas_certificados': 'plantillasCertificados',
            'inventory_plantillas': 'plantillasCertificados',
            'inventory_asistencias_unidades': 'asistenciasUnidades',
            'inventory_inasistencias_estudiantes': 'asistenciasUnidades'
        };

        const module = moduleMap[key];
        if (module) {
            this.loadModuleData(module);
        }
    }

    getModuleDisplayName(module) {
        const names = {
            'cursos': 'Cursos',
            'estudiantes': 'Estudiantes',
            'pagos': 'Pagos',
            'calificaciones': 'Calificaciones',
            'certificados': 'Certificados',
            'plantillasCertificados': 'Plantillas',
            'asistenciasUnidades': 'Asistencias por Unidad'
        };
        return names[module] || module;
    }

    loadModuleData(moduleName) {
        try {
            let storageKey = `inventory_${moduleName}`;
            
            if (moduleName === 'asistenciasUnidades') {
                let encrypted = localStorage.getItem('inventory_asistencias_unidades');
                
                if (!encrypted) {
                    encrypted = localStorage.getItem('inventory_inasistencias_estudiantes');
                }
                
                if (encrypted) {
                    let decrypted;
                    if (typeof CryptoJS !== 'undefined') {
                        decrypted = this.decryptData(encrypted);
                    } else {
                        decrypted = encrypted;
                    }
                    
                    try {
                        const parsed = JSON.parse(decrypted);
                        this.systemData[moduleName] = Array.isArray(parsed) ? this.transformarViejasAsistencias(parsed) : [];
                    } catch (parseError) {
                        console.error('Error parseando asistencias:', parseError);
                        this.systemData[moduleName] = [];
                    }
                } else {
                    this.systemData[moduleName] = [];
                }
                return;
            }
            
            if (moduleName === 'plantillasCertificados') {
                if (!localStorage.getItem(storageKey)) {
                    storageKey = 'inventory_plantillas';
                }
            }
            
            const encrypted = localStorage.getItem(storageKey);
            if (encrypted) {
                let decrypted;
                if (typeof CryptoJS !== 'undefined') {
                    decrypted = this.decryptData(encrypted);
                } else {
                    decrypted = encrypted;
                }
                
                try {
                    const parsed = JSON.parse(decrypted);
                    this.systemData[moduleName] = Array.isArray(parsed) ? parsed : [];
                } catch (parseError) {
                    console.error(`Error parseando ${moduleName}:`, parseError);
                    this.systemData[moduleName] = [];
                }
            } else {
                this.systemData[moduleName] = [];
            }
        } catch (error) {
            console.error(`Error cargando ${moduleName}:`, error);
            this.systemData[moduleName] = [];
        }
    }

    transformarViejasAsistencias(viejasAsistencias) {
        if (!Array.isArray(viejasAsistencias)) return [];
        
        return viejasAsistencias.map(asistencia => {
            return {
                id: asistencia.id || Date.now() + Math.random(),
                cursoId: asistencia.cursoId,
                unidadId: asistencia.unidadId,
                estudianteId: asistencia.estudianteId,
                fecha: asistencia.fecha || new Date().toISOString().split('T')[0],
                asistio: asistencia.asistio !== undefined ? asistencia.asistio : true,
                justificacion: asistencia.justificacion || '',
                tipo: 'unidad'
            };
        });
    }

    async loadAllSystemData(forceRefresh = false) {
        const loadingMessage = this.isOpen ? 
            this.addMessage('🔄 Actualizando datos del sistema...', 'bot') : null;
        
        const modules = Object.keys(this.systemData);
        let loadedCount = 0;
        
        for (const module of modules) {
            try {
                this.loadModuleData(module);
                loadedCount++;
                
                if (loadingMessage && this.isOpen) {
                    const progress = Math.round((loadedCount / modules.length) * 100);
                    this.updateLoadingMessage(loadingMessage, 
                        `🔄 Actualizando datos (${progress}%)...`);
                }
                
                await new Promise(resolve => setTimeout(resolve, 50));
            } catch (error) {
                console.error(`Error cargando ${module}:`, error);
            }
        }
        
        this.updateDataHash();
        
        return loadedCount;
    }

    updateDataHash() {
        try {
            const dataString = JSON.stringify(this.systemData);
            this.lastDataHash = this.hashString(dataString);
        } catch (error) {
            console.error('Error actualizando hash de datos:', error);
        }
    }

    hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(16);
    }

    checkForUpdates() {
        try {
            const currentHash = this.hashString(JSON.stringify(this.systemData));
            if (currentHash !== this.lastDataHash) {
                this.loadAllSystemData();
                this.lastDataHash = currentHash;
            }
        } catch (error) {
            console.error('Error verificando actualizaciones:', error);
        }
    }

    startRealTimeMonitoring() {
        setInterval(() => {
            this.checkForUpdates();
        }, 15000);
        
        window.addEventListener('focus', () => {
            this.checkForUpdates();
        });
    }

    analyzeIntentWithNLP(userMessage) {
        const message = userMessage.toLowerCase().trim();
        
        const directCommand = this.checkDirectCommands(message);
        if (directCommand) {
            return directCommand;
        }
        
        const intents = this.getIntentsConfig();
        let bestIntent = { 
            type: 'unknown', 
            confidence: 0, 
            entities: {},
            rawMessage: message
        };
        
        intents.forEach(intent => {
            const confidence = this.calculateIntentConfidence(message, intent);
            
            if (confidence > bestIntent.confidence) {
                bestIntent = {
                    type: intent.type,
                    confidence: confidence,
                    entities: this.extractEntities(message, intent.entities),
                    rawMessage: message
                };
            }
        });
        
        if (bestIntent.confidence < 0.3) {
            bestIntent.type = 'general_query';
            bestIntent.confidence = 1.0;
        }
        
        return bestIntent;
    }

    checkDirectCommands(message) {
        const commands = {
            'help': { type: 'help', confidence: 1.0, entities: {} },
            'ayuda': { type: 'help', confidence: 1.0, entities: {} },
            'comandos': { type: 'help', confidence: 1.0, entities: {} },
            '/ayuda': { type: 'help', confidence: 1.0, entities: {} },
            '/help': { type: 'help', confidence: 1.0, entities: {} },
            'estadísticas': { type: 'estadisticas_generales', confidence: 1.0, entities: {} },
            'estadisticas': { type: 'estadisticas_generales', confidence: 1.0, entities: {} },
            'analizar rendimiento': { type: 'analizar_rendimiento', confidence: 1.0, entities: {} },
            'rendimiento': { type: 'analizar_rendimiento', confidence: 1.0, entities: {} },
            'limpiar': { type: 'clear_chat', confidence: 1.0, entities: {} },
            'certificados': { type: 'certificados_automaticos', confidence: 1.0, entities: {} },
            'curso(': { type: 'curso_detalle', confidence: 1.0, entities: {} }
        };
        
        const normalizedMessage = message.toLowerCase().trim();
        for (const [command, intent] of Object.entries(commands)) {
            if (normalizedMessage === command || normalizedMessage.includes(`/${command}`)) {
                return { ...intent, rawMessage: normalizedMessage };
            }
        }
        
        return null;
    }

    getIntentsConfig() {
        return [
            {
                type: 'curso_detalle',
                keywords: ['curso(', 'curso (', 'información del curso', 'detalles del curso'],
                patterns: [
                    /curso\(([^)]+)\)/i,
                    /curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /detalles\s+(?:de|del)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /información\s+(?:de|del)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso'],
                priority: 2
            },
            {
                type: 'estudiante_perfil_completo',
                keywords: ['perfil completo', 'información completa', 'todos los datos'],
                patterns: [
                    /perfil\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /ficha\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 1
            },
            {
                type: 'estudiante_busqueda',
                keywords: ['estudiante', 'alumno', 'buscar estudiante'],
                patterns: [
                    /(?:estudiante|alumno)\s+(?:llamad[oa]?\s+)?([a-záéíóúñ\s]{3,})/i,
                    /buscar\s+(?:estudiante|alumno)\s+([a-záéíóúñ\s]{3,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'estudiante_busqueda_multiple',
                keywords: ['estudiantes', 'alumnos', 'todos los estudiantes'],
                patterns: [
                    /estudiantes\s+(?:de|del)?\s*(?:curso\s+)?([a-záéíóúñ0-9\s]+)?/i,
                    /alumnos\s+(?:de|del)?\s*(?:curso\s+)?([a-záéíóúñ0-9\s]+)?/i
                ],
                entities: ['curso', 'estado'],
                priority: 2
            },
            {
                type: 'curso_estudiantes',
                keywords: ['estudiantes del curso', 'alumnos del curso', 'curso'],
                patterns: [
                    /curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /estudiantes\s+(?:de|del)?\s+curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso'],
                priority: 2
            },
            {
                type: 'pagos_estudiante',
                keywords: ['pagos de', 'historial de pagos'],
                patterns: [
                    /pagos\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /historial\s+(?:de\s+)?pagos\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'pagos_pendientes',
                keywords: ['pagos pendientes', 'deudas', 'quien debe'],
                patterns: [
                    /pagos?\s+pendientes/i,
                    /(?:quién|quiénes)\s+(?:debe|deben)/i,
                    /deudas?\s+(?:pendientes|por\s+pagar)?/i,
                    /deudas?\s+(?:de|del|por)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso'],
                priority: 2
            },
            {
                type: 'asistencias_estudiante',
                keywords: ['asistencias de', 'inasistencias de', 'asistencia de', 'asistio', 'inasistio'],
                patterns: [
                    /asistencias?\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /inasistencias?\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /asistencia\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /(?:asistió|asistio|no asistió|no asistio)\s+(?:el\s+)?([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'calificaciones_estudiante',
                keywords: ['calificaciones de', 'notas de'],
                patterns: [
                    /calificaciones?\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i,
                    /notas?\s+(?:de|del)?\s*([a-záéíóúñ\s]{5,})/i
                ],
                entities: ['nombre_completo'],
                priority: 2
            },
            {
                type: 'estadisticas_generales',
                keywords: ['estadísticas', 'resumen', 'total de'],
                patterns: [
                    /estadísticas?\s+(?:generales|del\s+sistema)?/i,
                    /resumen\s+(?:general|del\s+sistema)?/i
                ],
                entities: [],
                priority: 1
            },
            {
                type: 'analizar_rendimiento',
                keywords: ['analizar rendimiento', 'rendimiento de cursos', 'comparar cursos'],
                patterns: [
                    /analizar\s+rendimiento/i,
                    /rendimiento\s+de\s+cursos/i,
                    /comparar\s+cursos/i,
                    /curso\s+(?:con\s+)?(?:más\s+)?(?:beneficio|mejor|mayor)/i
                ],
                entities: [],
                priority: 1
            },
            {
                type: 'certificados_por_curso',
                keywords: ['certificado del curso', 'certificados por curso'],
                patterns: [
                    /certificado\s+(?:del|de)\s+curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /hazme\s+certificado\s+(?:del|de)\s+curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /certificados\s+(?:del|de|para)\s+curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso', 'plantilla'],
                priority: 1
            },
            {
                type: 'certificados_automaticos',
                keywords: ['certificado', 'certificados', 'generar certificado'],
                patterns: [
                    /(\d+)\s*certificados?\s+(?:con|de)?\s*(?:la\s+)?plantilla\s+([a-záéíóúñ0-9\s]+)/i,
                    /generar\s+(\d+)\s*certificados?/i,
                    /hazme\s+(\d+)\s*certificados?/i
                ],
                entities: ['cantidad', 'plantilla'],
                priority: 1
            },
            {
                type: 'asistencias_curso',
                keywords: ['asistencias del curso', 'inasistencias del curso', 'asistencia del curso', 'curso', 'unidad'],
                patterns: [
                    /asistencias?\s+(?:de|del)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /inasistencias?\s+(?:de|del)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /asistencia\s+(?:de|del)?\s*curso\s+([a-záéíóúñ0-9\s]+)/i,
                    /(?:control\s+de\s+)?asistencias?\s+(?:por\s+)?unidad\s+(?:del\s+)?curso\s+([a-záéíóúñ0-9\s]+)/i
                ],
                entities: ['curso'],
                priority: 2
            }
        ].sort((a, b) => b.priority - a.priority);
    }

    calculateIntentConfidence(message, intent) {
        let confidence = 0;
        
        intent.keywords.forEach(keyword => {
            if (message.includes(keyword)) {
                confidence += 0.4;
            }
        });
        
        intent.patterns.forEach(pattern => {
            if (pattern.test(message)) {
                confidence += 0.5;
            }
        });
        
        if (message.split(' ').length < 2 && confidence < 0.5) {
            confidence *= 0.5;
        }
        
        return Math.min(confidence, 1);
    }

    extractEntities(message, entityTypes) {
        const entities = {};
        
        entityTypes.forEach(entityType => {
            switch(entityType) {
                case 'nombre_completo':
                    const nombreMatches = [
                        ...message.matchAll(/(?:de|del|estudiante|alumno|llamado)\s+([a-záéíóúñ\s]{3,})/gi),
                        ...message.matchAll(/información\s+(?:de|del)?\s*([a-záéíóúñ\s]{3,})/gi)
                    ];
                    
                    if (nombreMatches.length > 0) {
                        let bestMatch = '';
                        nombreMatches.forEach(match => {
                            if (match[1].trim().length > bestMatch.length) {
                                bestMatch = match[1].trim();
                            }
                        });
                        entities.nombre = this.normalizeName(bestMatch);
                    }
                    break;
                    
                case 'curso':
                    let cursoMatch = message.match(/curso\(([^)]+)\)/i);
                    if (!cursoMatch) {
                        cursoMatch = message.match(/curso\s+([a-záéíóúñ0-9\s]{3,})/i);
                    }
                    if (!cursoMatch) {
                        cursoMatch = message.match(/de\s+curso\s+([a-záéíóúñ0-9\s]{3,})/i);
                    }
                    if (cursoMatch) {
                        entities.curso = cursoMatch[1].trim();
                    } else {
                        const palabras = message.split(' ');
                        if (palabras.length >= 2) {
                            const posiblesCursos = palabras.slice(-2).join(' ');
                            if (posiblesCursos.length > 3) {
                                entities.curso = posiblesCursos;
                            }
                        }
                    }
                    break;
                    
                case 'estado':
                    if (message.includes('activo')) {
                        entities.estado = 'activo';
                    } else if (message.includes('inactivo')) {
                        entities.estado = 'inactivo';
                    }
                    break;
                    
                case 'cantidad':
                    const cantidadMatch = message.match(/(\d+)\s*certificados?/i);
                    if (cantidadMatch) {
                        entities.cantidad = parseInt(cantidadMatch[1]);
                    }
                    break;
                    
                case 'plantilla':
                    const plantillaMatch1 = message.match(/plantilla\s+([a-záéíóúñ0-9\s]+)/i);
                    const plantillaMatch2 = message.match(/usando\s+plantilla\s+([a-záéíóúñ0-9\s]+)/i);
                    
                    if (plantillaMatch1) {
                        entities.plantilla = plantillaMatch1[1].trim();
                    } else if (plantillaMatch2) {
                        entities.plantilla = plantillaMatch2[1].trim();
                    }
                    break;
            }
        });
        
        return entities;
    }

    normalizeName(name) {
        return name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .filter(word => word.length > 0)
            .join(' ')
            .trim()
            .replace(/\s+/g, ' ');
    }

    async analyzeAndRespond(userMessage) {
        if (this.currentProcessing) {
            this.currentProcessing.cancel = true;
        }
        
        const processingId = Date.now();
        this.currentProcessing = { id: processingId, cancel: false };
        
        try {
            await this.loadAllSystemData();
            
            if (this.isEsperandoOpcionFinal) {
                return await this.procesarOpcionFinal(userMessage);
            }
            
            if (this.isEsperandoRespuestaCertificado && this.certificadosContexto) {
                return await this.procesarRespuestaCertificado(userMessage);
            }
            
            const intent = this.analyzeIntentWithNLP(userMessage);
            this.elements.typingText.textContent = this.getTypingMessage(intent.type);
            
            if (this.currentProcessing.id !== processingId || this.currentProcessing.cancel) {
                return { text: "Consulta cancelada.", data: null };
            }
            
            let response;
            
            switch(intent.type) {
                case 'curso_detalle':
                    response = await this.handleCursoDetalle(intent.entities, intent.rawMessage);
                    break;
                case 'estudiante_perfil_completo':
                    response = await this.handlePerfilCompleto(intent.entities, intent.rawMessage);
                    break;
                case 'estudiante_busqueda':
                    response = await this.handleBusquedaEstudiante(intent.entities, intent.rawMessage);
                    break;
                case 'estudiante_busqueda_multiple':
                    response = await this.handleBusquedaEstudiantesMultiple(intent.entities);
                    break;
                case 'curso_estudiantes':
                    response = await this.handleEstudiantesPorCurso(intent.entities);
                    break;
                case 'pagos_estudiante':
                    response = await this.handlePagosEstudiante(intent.entities);
                    break;
                case 'pagos_pendientes':
                    if (intent.entities && intent.entities.curso) {
                        response = await this.handleDeudasPorCurso(intent.entities.curso);
                    } else {
                        response = await this.handlePagosPendientes();
                    }
                    break;
                case 'asistencias_estudiante':
                    response = await this.handleAsistenciasEstudiante(intent.entities);
                    break;
                case 'calificaciones_estudiante':
                    response = await this.handleCalificacionesEstudiante(intent.entities);
                    break;
                case 'asistencias_curso':
                    response = await this.handleAsistenciasCurso(intent.entities);
                    break;
                case 'estadisticas_generales':
                    response = await this.handleEstadisticasGenerales();
                    break;
                case 'analizar_rendimiento':
                    response = await this.handleAnalizarRendimiento();
                    break;
                case 'certificados_automaticos':
                    response = await this.handleCertificadosAutomaticos(intent.entities, intent.rawMessage);
                    break;
                case 'certificados_por_curso':
                    response = await this.handleCertificadosPorCurso(intent.entities, intent.rawMessage);
                    break;
                case 'help':
                    response = this.handleHelpCommand();
                    break;
                case 'clear_chat':
                    response = this.handleClearChat();
                    break;
                default:
                    response = await this.handleGeneralQuery(userMessage);
            }
            
            if (this.currentProcessing.id !== processingId || this.currentProcessing.cancel) {
                return { text: "Consulta cancelada.", data: null };
            }
            
            return response;
            
        } catch (error) {
            console.error('Error procesando consulta:', error);
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = false;
            return {
                text: `⚠️ **Error procesando tu consulta**\n\nLo siento, ocurrió un error. Por favor, inténtalo de nuevo.\n\nDetalles: ${error.message}`,
                data: { type: 'error', error: error.message }
            };
        } finally {
            if (this.currentProcessing.id === processingId) {
                this.currentProcessing = null;
            }
        }
    }

    getTypingMessage(intentType) {
        const messages = {
            'curso_detalle': '📚 Analizando detalles del curso...',
            'estudiante_perfil_completo': '📋 Obteniendo perfil completo...',
            'estudiante_busqueda': '🔍 Buscando estudiante...',
            'estudiante_busqueda_multiple': '👥 Buscando estudiantes...',
            'curso_estudiantes': '📚 Consultando estudiantes del curso...',
            'pagos_estudiante': '💰 Revisando pagos...',
            'pagos_pendientes': '📊 Analizando pagos pendientes...',
            'asistencias_estudiante': '📅 Consultando asistencias por unidad...',
            'asistencias_curso': '📊 Analizando asistencias del curso...',
            'calificaciones_estudiante': '🎓 Revisando calificaciones...',
            'estadisticas_generales': '📈 Generando estadísticas...',
            'analizar_rendimiento': '📊 Analizando rendimiento de cursos...',
            'certificados_automaticos': '📄 Procesando certificados...',
            'certificados_por_curso': '📄 Generando certificados por curso...',
            'help': 'ℹ️ Preparando ayuda...',
            'general_query': '🤔 Analizando tu pregunta...',
            'unknown': '⚡ Procesando tu consulta...'
        };
        
        return messages[intentType] || messages['unknown'];
    }

    async handleCursoDetalle(entities, rawMessage) {
        if (!entities.curso) {
            const cursosDisponibles = this.systemData.cursos.slice(0, 5).map(c => c.nombre).join(', ');
            return {
                text: `📚 **¿De qué curso quieres ver información detallada?**\n\nUsa: **curso(nombre)**\n\nCursos disponibles:\n• ${cursosDisponibles.replace(/, /g, '\n• ')}\n\n💡 **Ejemplos:**\n• "curso(Programación)"\n• "curso Matemáticas Avanzadas"\n• "detalles del curso de Inglés"`,
                data: null
            };
        }
        
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(entities.curso.toLowerCase()) ||
            entities.curso.toLowerCase().includes(c.nombre.toLowerCase())
        );
        
        if (!curso) {
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(entities.curso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${entities.curso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${entities.curso}".`,
                data: null
            };
        }
        
        return await this.mostrarDetallesCurso(curso);
    }

    async mostrarDetallesCurso(curso) {
        try {
            const instructor = this.systemData.instructores.find(inst => 
                inst.cursoId === curso.id || inst.id === curso.instructorId
            );
            
            const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
            const pagosCurso = this.systemData.pagos.filter(p => 
                estudiantesCurso.some(est => est.id === p.estudianteId)
            );
            
            const pagosCompletados = pagosCurso.filter(p => p.estado === 'pagado');
            const pagosPendientes = pagosCurso.filter(p => p.estado !== 'pagado');
            const totalRecaudado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
            const totalPendiente = pagosPendientes.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
            const potencialTotal = totalRecaudado + totalPendiente;
            
            const calificacionesCurso = this.systemData.calificaciones.filter(c => 
                estudiantesCurso.some(est => est.id === c.estudianteId)
            );
            
            const asistenciasUnidadesCurso = this.getAsistenciasPorUnidadCurso(curso.id, estudiantesCurso);
            
            let promedioCalificaciones = 0;
            let tasaAprobacion = 0;
            
            if (calificacionesCurso.length > 0) {
                promedioCalificaciones = calificacionesCurso.reduce((sum, c) => 
                    sum + (parseFloat(c.nota) || 0), 0) / calificacionesCurso.length;
                const aprobados = calificacionesCurso.filter(c => (parseFloat(c.nota) || 0) >= 10).length;
                tasaAprobacion = (aprobados / calificacionesCurso.length) * 100;
            }
            
            const estadisticasAsistencia = this.calcularEstadisticasAsistenciaPorUnidad(
                asistenciasUnidadesCurso,
                curso.unidades || []
            );
            
            const analisisRendimiento = this.analizarRendimientoCurso(
                estudiantesCurso, 
                calificacionesCurso, 
                asistenciasUnidadesCurso,
                pagosCurso,
                estadisticasAsistencia
            );
            
            const unidadesCurso = curso.unidades || [];
            
            let respuesta = `📚 **INFORMACIÓN DETALLADA DEL CURSO**\n\n`;
            respuesta += `🏷️ **Nombre:** ${curso.nombre}\n`;
            respuesta += `⏱️ **Duración:** ${curso.duracion || 'No especificada'}\n`;
            respuesta += `🏷️ **Categoría:** ${curso.categoria || 'No especificada'}\n`;
            respuesta += `📊 **Tipo:** ${curso.tipo || 'regular'}\n`;
            respuesta += `💰 **Precio:** $${curso.precio || 0}\n`;
            
            if (curso.tipo === 'personalizado') {
                respuesta += `\n🎯 **INFORMACIÓN PERSONALIZADA:**\n`;
                if (curso.fechaInicio) respuesta += `• **Fecha inicio:** ${curso.fechaInicio}\n`;
                if (curso.fechaFin) respuesta += `• **Fecha fin:** ${curso.fechaFin}\n`;
                if (curso.cliente) respuesta += `• **Cliente:** ${curso.cliente}\n`;
                if (curso.tipoCliente) respuesta += `• **Tipo cliente:** ${curso.tipoCliente}\n`;
                if (curso.numeroParticipantes) respuesta += `• **Participantes:** ${curso.numeroParticipantes}\n`;
                if (curso.grupoDestinatario) respuesta += `• **Destinatarios:** ${curso.grupoDestinatario}\n`;
            }
            
            respuesta += `\n👨‍🏫 **INSTRUCTOR:**\n`;
            if (instructor) {
                respuesta += `• **Nombre:** ${instructor.nombre || 'No especificado'}\n`;
                respuesta += `• **Email:** ${instructor.email || 'No especificado'}\n`;
                respuesta += `• **Teléfono:** ${instructor.telefono || 'No especificado'}\n`;
                respuesta += `• **Especialidad:** ${instructor.especialidad || 'No especificada'}\n`;
                respuesta += `• **Estado:** ${instructor.estado || 'No especificado'}\n`;
            } else {
                respuesta += `• **Instructor:** ${curso.instructor || 'No asignado'}\n`;
            }
            
            respuesta += `\n📊 **ESTADÍSTICAS DEL CURSO:**\n`;
            respuesta += `• **Total estudiantes:** ${estudiantesCurso.length}\n`;
            respuesta += `• **Estudiantes activos:** ${estudiantesCurso.filter(e => e.activo).length}\n`;
            respuesta += `• **Calificaciones registradas:** ${calificacionesCurso.length}\n`;
            respuesta += `• **Unidades del curso:** ${unidadesCurso.length}\n`;
            
            respuesta += `\n💰 **ANÁLISIS FINANCIERO:**\n`;
            respuesta += `• **Total recaudado:** $${totalRecaudado.toFixed(2)}\n`;
            respuesta += `• **Total pendiente:** $${totalPendiente.toFixed(2)}\n`;
            respuesta += `• **Potencial total:** $${potencialTotal.toFixed(2)}\n`;
            respuesta += `• **Tasa de cobro:** ${((totalRecaudado / (totalRecaudado + totalPendiente || 1)) * 100).toFixed(1)}%\n`;
            
            respuesta += `\n📈 **RENDIMIENTO ACADÉMICO:**\n`;
            respuesta += `• **Promedio calificaciones:** ${promedioCalificaciones.toFixed(2)}/20\n`;
            respuesta += `• **Tasa de aprobación:** ${tasaAprobacion.toFixed(1)}%\n`;
            
            if (estadisticasAsistencia.unidadesConDatos > 0) {
                respuesta += `\n📅 **ASISTENCIA POR UNIDAD:**\n`;
                respuesta += `• **Unidades con registro:** ${estadisticasAsistencia.unidadesConDatos}/${unidadesCurso.length}\n`;
                respuesta += `• **Asistencia promedio:** ${estadisticasAsistencia.asistenciaPromedio}%\n`;
                respuesta += `• **Inasistencia promedio:** ${estadisticasAsistencia.inasistenciaPromedio}%\n`;
                
                if (estadisticasAsistencia.unidades.length > 0) {
                    respuesta += `\n📊 **DETALLE POR UNIDAD:**\n`;
                    estadisticasAsistencia.unidades.forEach((unidad, index) => {
                        if (index < 5) {
                            respuesta += `${index + 1}. **${unidad.nombre}**: ${unidad.asistencia}% asistencia\n`;
                        }
                    });
                    if (estadisticasAsistencia.unidades.length > 5) {
                        respuesta += `... y ${estadisticasAsistencia.unidades.length - 5} unidades más\n`;
                    }
                }
            }
            
            respuesta += `\n🎯 **ANÁLISIS DE RENDIMIENTO:**\n`;
            respuesta += `• ${analisisRendimiento.rendimientoGeneral}\n`;
            respuesta += `• ${analisisRendimiento.asistencia}\n`;
            respuesta += `• ${analisisRendimiento.financiero}\n`;
            
            if (unidadesCurso.length > 0) {
                respuesta += `\n📖 **UNIDADES DEL CURSO:**\n`;
                unidadesCurso.forEach((unidad, i) => {
                    respuesta += `${i+1}. **${unidad.nombre}**\n`;
                    respuesta += `   📝 ${unidad.descripcion || 'Sin descripción'}\n`;
                    respuesta += `   ⏱️ ${unidad.duracion || 'Sin duración'}\n`;
                    
                    const unidadStats = estadisticasAsistencia.unidades.find(u => u.id === unidad.id);
                    if (unidadStats) {
                        respuesta += `   📊 Asistencia: ${unidadStats.asistencia}%\n`;
                    }
                });
            }
            
            respuesta += `\n👥 **ESTUDIANTES DESTACADOS:**\n`;
            if (estudiantesCurso.length > 0) {
                const estudiantesDestacados = estudiantesCurso.map(est => {
                    const califEstudiante = calificacionesCurso.filter(c => c.estudianteId === est.id);
                    const promedioEst = califEstudiante.length > 0 ? 
                        (califEstudiante.reduce((sum, c) => sum + (parseFloat(c.nota) || 0), 0) / califEstudiante.length) : 0;
                    
                    const asistenciaEst = this.calcularAsistenciaEstudiante(est.id, curso.id);
                    
                    return {
                        estudiante: est,
                        promedio: promedioEst,
                        asistencia: asistenciaEst.asistenciaPorcentaje,
                        nombre: this.formatearNombreCompleto(est)
                    };
                }).filter(e => e.promedio > 0)
                  .sort((a, b) => b.promedio - a.promedio)
                  .slice(0, 3);
                
                if (estudiantesDestacados.length > 0) {
                    estudiantesDestacados.forEach((est, i) => {
                        respuesta += `${i+1}. **${est.nombre}** - Promedio: ${est.promedio.toFixed(2)}/20 - Asistencia: ${est.asistencia}%\n`;
                    });
                } else {
                    respuesta += `No hay calificaciones registradas aún.\n`;
                }
            } else {
                respuesta += `No hay estudiantes inscritos en este curso.\n`;
            }
            
            respuesta += `\n💡 **RECOMENDACIONES:**\n`;
            respuesta += `• ${analisisRendimiento.recomendaciones.join('\n• ')}`;
            
            return {
                text: respuesta,
                data: {
                    type: 'curso_detalle',
                    curso: curso,
                    instructor: instructor,
                    unidades: unidadesCurso,
                    estadisticas: {
                        estudiantes: estudiantesCurso.length,
                        activos: estudiantesCurso.filter(e => e.activo).length,
                        recaudado: totalRecaudado,
                        pendiente: totalPendiente,
                        potencial: potencialTotal,
                        promedioCalificaciones: promedioCalificaciones,
                        tasaAprobacion: tasaAprobacion,
                        estadisticasAsistencia: estadisticasAsistencia
                    },
                    analisis: analisisRendimiento
                }
            };
            
        } catch (error) {
            console.error('Error mostrando detalles del curso:', error);
            return {
                text: `⚠️ **Error obteniendo detalles del curso**\n\nNo pude obtener la información completa del curso.`,
                data: null
            };
        }
    }

    getAsistenciasPorUnidadCurso(cursoId, estudiantesCurso) {
        const asistencias = this.systemData.asistenciasUnidades || [];
        const asistenciasCurso = asistencias.filter(a => 
            a.cursoId === cursoId && 
            estudiantesCurso.some(e => e.id === a.estudianteId)
        );
        
        return asistenciasCurso;
    }

    calcularEstadisticasAsistenciaPorUnidad(asistenciasCurso, unidadesCurso) {
        const resultado = {
            unidades: [],
            asistenciaPromedio: 0,
            inasistenciaPromedio: 0,
            unidadesConDatos: 0,
            totalUnidades: unidadesCurso.length
        };
        
        if (unidadesCurso.length === 0 || asistenciasCurso.length === 0) {
            return resultado;
        }
        
        const asistenciasPorUnidad = {};
        
        unidadesCurso.forEach(unidad => {
            const asistenciasUnidad = asistenciasCurso.filter(a => a.unidadId === unidad.id);
            
            if (asistenciasUnidad.length > 0) {
                const asistio = asistenciasUnidad.filter(a => a.asistio === true).length;
                const total = asistenciasUnidad.length;
                const porcentajeAsistencia = (asistio / total) * 100;
                
                asistenciasPorUnidad[unidad.id] = {
                    id: unidad.id,
                    nombre: unidad.nombre,
                    asistio: asistio,
                    noAsistio: total - asistio,
                    total: total,
                    asistencia: porcentajeAsistencia.toFixed(1)
                };
            }
        });
        
        const unidadesConDatos = Object.keys(asistenciasPorUnidad).length;
        let sumaAsistencia = 0;
        let sumaInasistencia = 0;
        
        Object.values(asistenciasPorUnidad).forEach(unidad => {
            sumaAsistencia += parseFloat(unidad.asistencia);
            sumaInasistencia += (100 - parseFloat(unidad.asistencia));
            
            resultado.unidades.push({
                id: unidad.id,
                nombre: unidad.nombre,
                asistio: unidad.asistio,
                noAsistio: unidad.noAsistio,
                total: unidad.total,
                asistencia: unidad.asistencia
            });
        });
        
        if (unidadesConDatos > 0) {
            resultado.asistenciaPromedio = (sumaAsistencia / unidadesConDatos).toFixed(1);
            resultado.inasistenciaPromedio = (sumaInasistencia / unidadesConDatos).toFixed(1);
            resultado.unidadesConDatos = unidadesConDatos;
        }
        
        return resultado;
    }

    calcularAsistenciaEstudiante(estudianteId, cursoId) {
        const curso = this.systemData.cursos.find(c => c.id === cursoId);
        if (!curso) return { asistenciaPorcentaje: 0, totalUnidades: 0, asistio: 0 };
        
        const unidades = curso.unidades || [];
        const asistencias = this.systemData.asistenciasUnidades || [];
        
        const asistenciasEstudiante = asistencias.filter(a => 
            a.estudianteId === estudianteId && a.cursoId === cursoId
        );
        
        if (unidades.length === 0) {
            return { asistenciaPorcentaje: 0, totalUnidades: 0, asistio: 0 };
        }
        
        const asistio = asistenciasEstudiante.filter(a => a.asistio === true).length;
        const asistenciaPorcentaje = (asistio / unidades.length) * 100;
        
        return {
            asistenciaPorcentaje: asistenciaPorcentaje.toFixed(1),
            totalUnidades: unidades.length,
            asistio: asistio,
            noAsistio: unidades.length - asistio
        };
    }

    analizarRendimientoCurso(estudiantes, calificaciones, asistenciasUnidades, pagos, estadisticasAsistencia) {
        const analisis = {
            rendimientoGeneral: '',
            asistencia: '',
            financiero: '',
            recomendaciones: []
        };
        
        if (estudiantes.length === 0) {
            analisis.rendimientoGeneral = "No hay estudiantes inscritos en el curso.";
            analisis.recomendaciones.push("Inscribir más estudiantes al curso");
            return analisis;
        }
        
        const estudiantesActivos = estudiantes.filter(e => e.activo).length;
        const tasaActividad = (estudiantesActivos / estudiantes.length) * 100;
        
        let promedioCalificaciones = 0;
        if (calificaciones.length > 0) {
            promedioCalificaciones = calificaciones.reduce((sum, c) => 
                sum + (parseFloat(c.nota) || 0), 0) / calificaciones.length;
        }
        
        const pagosCompletados = pagos.filter(p => p.estado === 'pagado');
        const tasaCobro = (pagosCompletados.length / (pagos.length || 1)) * 100;
        
        if (promedioCalificaciones >= 16) {
            analisis.rendimientoGeneral = "✅ **Excelente rendimiento académico** - Los estudiantes están obteniendo calificaciones sobresalientes.";
        } else if (promedioCalificaciones >= 10) {
            analisis.rendimientoGeneral = "⚠️ **Rendimiento satisfactorio** - Los estudiantes están aprobando pero podrían mejorar.";
        } else {
            analisis.rendimientoGeneral = "❌ **Rendimiento bajo** - Necesita atención inmediata en el área académica.";
            analisis.recomendaciones.push("Implementar tutorías de refuerzo");
        }
        
        const asistenciaPromedio = parseFloat(estadisticasAsistencia.asistenciaPromedio) || 0;
        if (asistenciaPromedio > 0) {
            if (asistenciaPromedio >= 80) {
                analisis.asistencia = "✅ **Excelente asistencia por unidad** - Los estudiantes asisten regularmente a todas las unidades.";
            } else if (asistenciaPromedio >= 60) {
                analisis.asistencia = "⚠️ **Asistencia regular por unidad** - Se necesita mejorar la asistencia en algunas unidades.";
                analisis.recomendaciones.push("Reforzar seguimiento de asistencia por unidad");
            } else {
                analisis.asistencia = "❌ **Baja asistencia por unidad** - Problemas significativos de asistencia en múltiples unidades.";
                analisis.recomendaciones.push("Implementar sistema de seguimiento de asistencia por unidad");
            }
        } else {
            analisis.asistencia = "📝 **Sin datos de asistencia por unidad** - No hay registros de asistencia por unidad.";
            analisis.recomendaciones.push("Registrar asistencias por unidad del curso");
        }
        
        if (tasaCobro >= 90) {
            analisis.financiero = "✅ **Excelente situación financiera** - Altas tasas de cobro y buena gestión de pagos.";
        } else if (tasaCobro >= 70) {
            analisis.financiero = "⚠️ **Situación financiera regular** - Necesita mejorar el seguimiento de pagos pendientes.";
            analisis.recomendaciones.push("Implementar recordatorios automáticos de pagos");
        } else {
            analisis.financiero = "❌ **Problemas financieros** - Baja tasa de cobro que afecta la sostenibilidad del curso.";
            analisis.recomendaciones.push("Revisar políticas de pago y realizar seguimiento personalizado");
        }
        
        if (tasaActividad < 80) {
            analisis.recomendaciones.push("Aumentar actividades para mantener estudiantes activos");
        }
        
        if (calificaciones.length < estudiantes.length) {
            analisis.recomendaciones.push("Completar el registro de calificaciones de todos los estudiantes");
        }
        
        if (estadisticasAsistencia.unidadesConDatos < estadisticasAsistencia.totalUnidades) {
            analisis.recomendaciones.push("Completar registro de asistencia en todas las unidades del curso");
        }
        
        if (analisis.recomendaciones.length === 0) {
            analisis.recomendaciones.push("Mantener el buen trabajo y continuar monitoreando el progreso");
        }
        
        return analisis;
    }

    async handleAsistenciasCurso(entities) {
        if (!entities.curso) {
            const cursosDisponibles = this.systemData.cursos.slice(0, 5).map(c => c.nombre).join(', ');
            return {
                text: `📊 **¿De qué curso quieres ver las asistencias por unidad?**\n\nCursos disponibles:\n• ${cursosDisponibles.replace(/, /g, '\n• ')}\n\n💡 **Ejemplos:**\n• "asistencias del curso de **programación**"\n• "inasistencias del curso **matemáticas**"\n• "control de asistencias por unidad del curso **inglés**"`,
                data: null
            };
        }
        
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(entities.curso.toLowerCase())
        );
        
        if (!curso) {
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(entities.curso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${entities.curso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${entities.curso}".`,
                data: null
            };
        }
        
        return await this.mostrarAsistenciasCurso(curso);
    }

    async mostrarAsistenciasCurso(curso) {
        try {
            const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
            const unidades = curso.unidades || [];
            const asistenciasUnidades = this.systemData.asistenciasUnidades || [];
            
            if (estudiantesCurso.length === 0) {
                return {
                    text: `📚 **Curso: ${curso.nombre}**\n\n👥 **No hay estudiantes inscritos**\n\nNo hay asistencias para mostrar.`,
                    data: null
                };
            }
            
            if (unidades.length === 0) {
                return {
                    text: `📚 **Curso: ${curso.nombre}**\n\n📖 **No hay unidades definidas**\n\nPrimero debes definir las unidades del curso para registrar asistencias.`,
                    data: null
                };
            }
            
            const estadisticas = this.calcularEstadisticasAsistenciaPorUnidad(
                asistenciasUnidades.filter(a => a.cursoId === curso.id),
                unidades
            );
            
            const estudiantesConAsistencia = estudiantesCurso.map(est => {
                const asistencia = this.calcularAsistenciaEstudiante(est.id, curso.id);
                return {
                    estudiante: est,
                    asistencia: asistencia,
                    nombre: this.formatearNombreCompleto(est)
                };
            }).filter(e => e.asistencia.totalUnidades > 0)
              .sort((a, b) => a.asistencia.asistenciaPorcentaje - b.asistencia.asistenciaPorcentaje);
            
            let respuesta = `📊 **ASISTENCIAS POR UNIDAD - ${curso.nombre.toUpperCase()}**\n\n`;
            
            respuesta += `📈 **ESTADÍSTICAS GENERALES:**\n`;
            respuesta += `• **Total estudiantes:** ${estudiantesCurso.length}\n`;
            respuesta += `• **Total unidades:** ${unidades.length}\n`;
            respuesta += `• **Unidades con registro:** ${estadisticas.unidadesConDatos}/${unidades.length}\n`;
            respuesta += `• **Asistencia promedio:** ${estadisticas.asistenciaPromedio}%\n`;
            respuesta += `• **Inasistencia promedio:** ${estadisticas.inasistenciaPromedio}%\n\n`;
            
            if (estadisticas.unidades.length > 0) {
                respuesta += `📖 **ASISTENCIA POR UNIDAD:**\n`;
                
                estadisticas.unidades.forEach((unidad, i) => {
                    respuesta += `${i+1}. **${unidad.nombre}**\n`;
                    respuesta += `   ✅ Asistieron: ${unidad.asistio} estudiantes\n`;
                    respuesta += `   ❌ No asistieron: ${unidad.noAsistio} estudiantes\n`;
                    respuesta += `   📊 Porcentaje: ${unidad.asistencia}%\n`;
                });
            } else {
                respuesta += `📝 **SIN REGISTROS DE ASISTENCIA**\n\n`;
                respuesta += `No hay registros de asistencia por unidad para este curso.\n\n`;
                respuesta += `💡 **Para registrar asistencias:**\n`;
                respuesta += `1. Ve al módulo de "Asistencias por Unidad"\n`;
                respuesta += `2. Selecciona el curso y la unidad\n`;
                respuesta += `3. Marca la asistencia de cada estudiante\n`;
            }
            
            if (estudiantesConAsistencia.length > 0) {
                respuesta += `\n👥 **ESTUDIANTES CON BAJA ASISTENCIA:**\n`;
                
                estudiantesConAsistencia.slice(0, 5).forEach((est, i) => {
                    respuesta += `${i+1}. **${est.nombre}**\n`;
                    respuesta += `   📊 Asistencia: ${est.asistencia.asistenciaPorcentaje}%\n`;
                    respuesta += `   ✅ Asistió a: ${est.asistencia.asistio}/${est.asistencia.totalUnidades} unidades\n`;
                });
                
                if (estudiantesConAsistencia.length > 5) {
                    respuesta += `\n... y ${estudiantesConAsistencia.length - 5} estudiantes más\n`;
                }
            }
            
            return {
                text: respuesta,
                data: {
                    type: 'asistencias_curso',
                    curso: curso,
                    estadisticas: estadisticas,
                    estudiantesConAsistencia: estudiantesConAsistencia,
                    totalEstudiantes: estudiantesCurso.length
                }
            };
            
        } catch (error) {
            console.error('Error mostrando asistencias del curso:', error);
            return {
                text: `⚠️ **Error obteniendo asistencias del curso**\n\nNo pude obtener la información de asistencias.`,
                data: null
            };
        }
    }

    async handleCertificadosPorCurso(entities, rawMessage) {
        const lowerMessage = rawMessage.toLowerCase();
        
        let nombreCurso = entities.curso || null;
        if (!nombreCurso) {
            const cursoMatch = lowerMessage.match(/curso\s+([a-záéíóúñ0-9\s]+)(?:\s+usando|\s+con|$)/i);
            if (cursoMatch) {
                nombreCurso = cursoMatch[1].trim();
            }
        }
        
        let nombrePlantilla = entities.plantilla || null;
        if (!nombrePlantilla) {
            const plantillaMatch = lowerMessage.match(/usando\s+(?:la\s+)?plantilla\s+([a-záéíóúñ0-9\s]+)/i);
            if (plantillaMatch) {
                nombrePlantilla = plantillaMatch[1].trim();
            }
        }
        
        if (!nombreCurso) {
            return {
                text: `📚 **¿Para qué curso quieres generar certificados?**\n\nEspecifica el nombre del curso.\n\n💡 **Ejemplos:**\n• "hazme certificado del curso **Programación**"\n• "certificados para el curso **Matemáticas**"\n• "generar certificados por curso **Inglés**"`,
                data: null
            };
        }
        
        if (!nombrePlantilla) {
            const plantillas = this.getPlantillasDesdeStorage();
            if (plantillas.length === 0) {
                return {
                    text: `📄 **No hay plantillas disponibles**\n\nPrimero crea una plantilla en el editor de certificados.\n\nLuego usa: "hazme certificado del curso ${nombreCurso} usando la plantilla [nombre]"`,
                    data: null
                };
            }
            
            return {
                text: `📄 **Selecciona una plantilla para el curso ${nombreCurso}**\n\n**Plantillas disponibles:**\n${plantillas.slice(0, 5).map((p, i) => `${i+1}. **${p.nombre}**`).join('\n')}\n\n💡 **Usa:** "hazme certificado del curso ${nombreCurso} usando la plantilla **${plantillas[0].nombre}**"`,
                data: {
                    type: 'seleccionar_plantilla_curso',
                    curso: nombreCurso,
                    plantillas: plantillas
                }
            };
        }
        
        return await this.iniciarCertificadosPorCurso(nombreCurso, nombrePlantilla);
    }

    async iniciarCertificadosPorCurso(nombreCurso, nombrePlantilla) {
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(nombreCurso.toLowerCase()) ||
            nombreCurso.toLowerCase().includes(c.nombre.toLowerCase())
        );
        
        if (!curso) {
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(nombreCurso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${nombreCurso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                respuesta += `\n💡 **Prueba con:** "hazme certificado del curso ${cursosSimilares[0].nombre} usando la plantilla ${nombrePlantilla}"`;
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${nombreCurso}".`,
                data: null
            };
        }
        
        const plantillas = this.getPlantillasDesdeStorage();
        const plantilla = plantillas.find(p => 
            p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase())
        );
        
        if (!plantilla) {
            const plantillasSimilares = plantillas.filter(p => 
                p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase().substring(0, 3))
            );
            
            if (plantillasSimilares.length > 0) {
                let respuesta = `❌ **No encontré la plantilla "${nombrePlantilla}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir una de estas?**\n\n`;
                
                plantillasSimilares.slice(0, 3).forEach((p, i) => {
                    respuesta += `${i+1}. **${p.nombre}**\n`;
                });
                
                respuesta += `\n💡 **Prueba con:** "hazme certificado del curso ${curso.nombre} usando la plantilla **${plantillasSimilares[0].nombre}**"`;
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'plantillas_similares', 
                        plantillas: plantillasSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Plantilla no encontrada**\n\nNo encontré la plantilla "${nombrePlantilla}".`,
                data: null
            };
        }
        
        const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
        
        if (estudiantesCurso.length === 0) {
            return {
                text: `📚 **Curso: ${curso.nombre}**\n\n👥 **No hay estudiantes inscritos**\n\nNo se pueden generar certificados sin estudiantes.`,
                data: null
            };
        }
        
        const camposPlantilla = plantilla.campos || [];
        const camposSolicitar = camposPlantilla.filter(campo => 
            campo.tipo.toLowerCase() !== 'nombre' && 
            !campo.valorPredeterminado
        );
        
        this.certificadosContexto = {
            tipo: 'por_curso',
            plantilla: plantilla,
            curso: curso,
            estudiantes: estudiantesCurso,
            certificados: [],
            pasoActual: 0,
            camposPorCertificado: {},
            camposSolicitar: camposSolicitar,
            camposCompletados: [],
            pasoCampoActual: 0
        };
        
        return this.solicitarDatosCertificadosCurso();
    }

    async solicitarDatosCertificadosCurso() {
        const { plantilla, curso, estudiantes, camposSolicitar, pasoCampoActual, camposCompletados } = this.certificadosContexto;
        
        if (pasoCampoActual >= camposSolicitar.length) {
            let respuesta = `🎉 **DATOS COMPLETADOS PARA EL CURSO: ${curso.nombre.toUpperCase()}**\n\n`;
            respuesta += `**Plantilla:** ${plantilla.nombre}\n`;
            respuesta += `**Estudiantes:** ${estudiantes.length}\n`;
            respuesta += `**Curso:** ${curso.nombre}\n\n`;
            
            respuesta += `📋 **DATOS INGRESADOS:**\n`;
            camposCompletados.forEach((valor, index) => {
                const campo = camposSolicitar[index];
                respuesta += `• **${this.formatearNombreCampo(campo.tipo)}:** ${valor}\n`;
            });
            
            respuesta += `\n✅ **El campo "nombre" se rellenará automáticamente con el nombre de cada estudiante.**\n\n`;
            
            respuesta += `🔧 **¿Generar ${estudiantes.length} certificados ahora?** (sí/no)`;
            
            this.isEsperandoRespuestaCertificado = true;
            this.isEsperandoOpcionFinal = true;
            
            return {
                text: respuesta,
                data: {
                    type: 'confirmar_certificados_curso',
                    curso: curso,
                    plantilla: plantilla,
                    estudiantes: estudiantes,
                    camposCompletados: camposCompletados,
                    total: estudiantes.length
                }
            };
        }
        
        const campoActual = camposSolicitar[pasoCampoActual];
        
        let respuesta = `📄 **GENERAR CERTIFICADOS PARA CURSO: ${curso.nombre.toUpperCase()}**\n\n`;
        respuesta += `**Plantilla:** ${plantilla.nombre}\n`;
        respuesta += `**Estudiantes:** ${estudiantes.length}\n`;
        respuesta += `**Paso ${pasoCampoActual + 1} de ${camposSolicitar.length}**\n\n`;
        
        respuesta += `🔤 **INGRESA EL VALOR PARA EL SIGUIENTE CAMPO:**\n\n`;
        respuesta += `**Campo:** ${this.formatearNombreCampo(campoActual.tipo)}\n`;
        
        if (campoActual.tipo === 'curso') {
            respuesta += `💡 **Valor sugerido:** "${curso.nombre}"\n`;
        } else if (campoActual.tipo === 'fecha') {
            respuesta += `💡 **Valor sugerido:** "${new Date().toISOString().split('T')[0]}"\n`;
        } else if (campoActual.tipo === 'instructor') {
            const instructor = curso.instructorId ? 
                this.systemData.instructores.find(i => i.id === curso.instructorId) : null;
            if (instructor) {
                respuesta += `💡 **Valor sugerido:** "${instructor.nombre || 'Profesor'}"\n`;
            }
        }
        
        respuesta += `\n📝 **Este valor se aplicará a todos los ${estudiantes.length} certificados.**\n\n`;
        
        if (camposCompletados.length > 0) {
            respuesta += `📋 **Campos ya completados:**\n`;
            camposCompletados.forEach((valor, index) => {
                const campo = camposSolicitar[index];
                respuesta += `${index + 1}. **${this.formatearNombreCampo(campo.tipo)}:** ${valor}\n`;
            });
            respuesta += `\n`;
        }
        
        respuesta += `**Escribe el valor (o "cancelar" para detener):**`;
        
        this.isEsperandoRespuestaCertificado = true;
        this.isEsperandoOpcionFinal = false;
        
        return {
            text: respuesta,
            data: {
                type: 'solicitar_campo_certificados_curso',
                curso: curso,
                plantilla: plantilla,
                estudiantes: estudiantes,
                campoActual: campoActual,
                pasoActual: pasoCampoActual + 1,
                totalPasos: camposSolicitar.length,
                camposCompletados: camposCompletados
            }
        };
    }

    async procesarRespuestaCertificado(respuestaUsuario) {
        if (respuestaUsuario.toLowerCase().trim() === 'cancelar') {
            this.certificadosContexto = null;
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = false;
            return {
                text: `❌ **PROCESO CANCELADO**\n\nSe ha cancelado la generación de certificados.`,
                data: null
            };
        }

        if (this.certificadosContexto && this.certificadosContexto.tipo === 'por_curso') {
            return await this.procesarRespuestaCertificadosCurso(respuestaUsuario);
        }

        const plantilla = this.certificadosContexto.plantilla;
        const campos = plantilla.campos || [];
        const numeroCertificado = this.certificadosContexto.pasoActual;
        
        const lineas = respuestaUsuario.split('\n')
            .map(l => l.trim())
            .filter(l => l.length > 0);
        
        if (lineas.length < campos.length) {
            const faltan = campos.length - lineas.length;
            return {
                text: `⚠️ **FALTAN VALORES**\n\nRecibí ${lineas.length} valores, pero necesito ${campos.length}.\n\n❌ **Faltan ${faltan} valor(es)**\n\n💡 **Por favor, envía exactamente ${campos.length} líneas.**`,
                data: null
            };
        }
        
        if (lineas.length > campos.length) {
            const sobran = lineas.length - campos.length;
            return {
                text: `⚠️ **VALORES DE MÁS**\n\nRecibí ${lineas.length} valores, pero solo necesito ${campos.length}.\n\n❌ **Sobran ${sobran} valor(es)**\n\n💡 **Por favor, envía exactamente ${campos.length} líneas.**`,
                data: null
            };
        }

        const errores = [];
        const datosCertificado = {};
        
        campos.forEach((campo, i) => {
            const valor = lineas[i];
            datosCertificado[campo.tipo] = valor;
            
            if (!valor || valor.trim() === '') {
                errores.push(`• El campo "${this.formatearNombreCampo(campo.tipo)}" está vacío`);
            }
        });

        if (errores.length > 0) {
            return {
                text: `❌ **ERRORES DE VALIDACIÓN**\n\n${errores.join('\n')}\n\n💡 **Por favor, corrige los errores.**`,
                data: null
            };
        }

        this.certificadosContexto.certificados.push({
            numero: numeroCertificado,
            datos: datosCertificado,
            estudiante: datosCertificado.nombre || `Certificado ${numeroCertificado}`,
            plantillaId: plantilla.id || plantilla.nombre,
            plantillaNombre: plantilla.nombre
        });

        this.certificadosContexto.camposPorCertificado[numeroCertificado] = datosCertificado;

        let respuesta = `✅ **CERTIFICADO ${numeroCertificado} GUARDADO**\n\n`;
        respuesta += `Se han guardado los datos para:\n`;
        respuesta += `**Estudiante:** ${datosCertificado.nombre || 'No especificado'}\n`;
        if (datosCertificado.curso) respuesta += `**Curso:** ${datosCertificado.curso}\n\n`;

        if (numeroCertificado < this.certificadosContexto.cantidad) {
            respuesta += `⏭️ **CONTINUANDO CON EL SIGUIENTE CERTIFICADO**\n\n`;
            const siguienteRespuesta = await this.solicitarDatosCertificado(numeroCertificado + 1);
            return siguienteRespuesta;
        } else {
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = true;
            return await this.finalizarRellenadoMasivo();
        }
    }

    async procesarRespuestaCertificadosCurso(respuestaUsuario) {
        const { plantilla, curso, estudiantes, camposSolicitar, pasoCampoActual, camposCompletados } = this.certificadosContexto;
        
        if (respuestaUsuario.toLowerCase().trim() === 'cancelar') {
            this.certificadosContexto = null;
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = false;
            return {
                text: `❌ **PROCESO CANCELADO**\n\nSe ha cancelado la generación de certificados para el curso ${curso.nombre}.`,
                data: null
            };
        }
        
        if (this.isEsperandoOpcionFinal) {
            if (respuestaUsuario.toLowerCase().trim() === 'sí' || respuestaUsuario.toLowerCase().trim() === 'si') {
                return await this.generarCertificadosAutomaticosCurso();
            } else {
                this.certificadosContexto = null;
                this.isEsperandoRespuestaCertificado = false;
                this.isEsperandoOpcionFinal = false;
                return {
                    text: `❌ **PROCESO CANCELADO**\n\nNo se generaron certificados para el curso ${curso.nombre}.`,
                    data: null
                };
            }
        }
        
        const valor = respuestaUsuario.trim();
        
        if (!valor) {
            return {
                text: `⚠️ **VALOR REQUERIDO**\n\nPor favor, ingresa un valor para el campo.`,
                data: null
            };
        }
        
        const campoActual = camposSolicitar[pasoCampoActual];
        
        this.certificadosContexto.camposCompletados.push(valor);
        this.certificadosContexto.pasoCampoActual++;
        
        return this.solicitarDatosCertificadosCurso();
    }

    async generarCertificadosAutomaticosCurso() {
        const { plantilla, curso, estudiantes, camposSolicitar, camposCompletados } = this.certificadosContexto;
        
        const certificadosGenerados = [];
        
        estudiantes.forEach((estudiante, index) => {
            const datosCertificado = {
                nombre: this.formatearNombreCompleto(estudiante)
            };
            
            camposSolicitar.forEach((campo, i) => {
                datosCertificado[campo.tipo] = camposCompletados[i];
            });
            
            const camposPlantilla = plantilla.campos || [];
            camposPlantilla.forEach(campo => {
                if (campo.valorPredeterminado && !datosCertificado[campo.tipo]) {
                    datosCertificado[campo.tipo] = campo.valorPredeterminado;
                }
            });
            
            if (!datosCertificado.curso) {
                datosCertificado.curso = curso.nombre;
            }
            
            if (!datosCertificado.fecha) {
                datosCertificado.fecha = new Date().toISOString().split('T')[0];
            }
            
            const nuevoCertificado = {
                id: Date.now() + index + Math.floor(Math.random() * 1000),
                plantillaId: plantilla.id || plantilla.nombre,
                plantillaNombre: plantilla.nombre,
                datos: datosCertificado,
                fechaCreacion: new Date().toISOString(),
                estudiante: this.formatearNombreCompleto(estudiante),
                estudianteId: estudiante.id,
                cursoId: curso.id,
                cursoNombre: curso.nombre,
                numero: index + 1,
                estado: 'generado',
                fechaGeneracion: new Date().toISOString(),
                tipo: 'generado_por_curso'
            };
            
            certificadosGenerados.push(nuevoCertificado);
        });
        
        const certificadosExistentes = this.getCertificadosDesdeStorage();
        certificadosExistentes.push(...certificadosGenerados);
        this.saveCertificadosToStorage(certificadosExistentes);
        
        await this.loadAllSystemData();
        
        this.certificadosContexto = null;
        this.isEsperandoRespuestaCertificado = false;
        this.isEsperandoOpcionFinal = false;
        
        let respuesta = `🎉 **CERTIFICADOS GENERADOS EXITOSAMENTE**\n\n`;
        respuesta += `✅ **Se han generado ${certificadosGenerados.length} certificados para el curso ${curso.nombre}**\n\n`;
        respuesta += `📊 **RESUMEN:**\n`;
        respuesta += `• **Curso:** ${curso.nombre}\n`;
        respuesta += `• **Plantilla:** ${plantilla.nombre}\n`;
        respuesta += `• **Total estudiantes:** ${estudiantes.length}\n`;
        respuesta += `• **Certificados generados:** ${certificadosGenerados.length}\n\n`;
        
        respuesta += `📋 **DATOS UTILIZADOS:**\n`;
        camposSolicitar.forEach((campo, i) => {
            respuesta += `• **${this.formatearNombreCampo(campo.tipo)}:** ${camposCompletados[i]}\n`;
        });
        respuesta += `• **Nombre:** (se rellenó automáticamente)\n\n`;
        
        respuesta += `👥 **ESTUDIANTES PROCESADOS:**\n`;
        
        estudiantes.slice(0, 5).forEach((est, i) => {
            respuesta += `${i+1}. **${this.formatearNombreCompleto(est)}** - ✅\n`;
        });
        
        if (estudiantes.length > 5) {
            respuesta += `... y ${estudiantes.length - 5} estudiantes más\n`;
        }
        
        respuesta += `\n📁 **LOS CERTIFICADOS ESTÁN DISPONIBLES EN:**\n`;
        respuesta += `• Gestión de Certificados → Ver Certificados\n`;
        
        return {
            text: respuesta,
            data: {
                type: 'certificados_curso_generados',
                curso: curso,
                plantilla: plantilla,
                certificados: certificadosGenerados,
                total: certificadosGenerados.length
            }
        };
    }

    formatearNombreCampo(tipo) {
        const nombres = {
            'nombre': 'Nombre del Estudiante',
            'curso': 'Nombre del Curso',
            'fecha': 'Fecha',
            'instructor': 'Instructor',
            'horas': 'Horas del Curso',
            'duracion': 'Duración',
            'modalidad': 'Modalidad',
            'nota': 'Nota Final',
            'calificacion': 'Calificación',
            'codigo': 'Código',
            'referencia': 'Referencia',
            'lugar': 'Lugar',
            'horario': 'Horario',
            'descripcion': 'Descripción',
            'objetivo': 'Objetivo',
            'contenido': 'Contenido',
            'evaluacion': 'Evaluación',
            'certificado': 'Número de Certificado',
            'fecha_inicio': 'Fecha de Inicio',
            'fecha_fin': 'Fecha de Fin'
        };
        return nombres[tipo] || tipo.charAt(0).toUpperCase() + tipo.slice(1);
    }

    async handleCertificadosAutomaticos(entities, rawMessage) {
        const lowerMessage = rawMessage.toLowerCase();
        
        if (lowerMessage.includes('certificado del curso') || lowerMessage.includes('certificados por curso')) {
            return await this.handleCertificadosPorCurso(entities, rawMessage);
        }
        
        const cantidadMatch = lowerMessage.match(/(\d+)\s*certificados?/i);
        const cantidad = cantidadMatch ? parseInt(cantidadMatch[1]) : entities.cantidad || null;
        
        let nombrePlantilla = entities.plantilla || null;
        if (!nombrePlantilla) {
            nombrePlantilla = this.detectarNombrePlantilla(rawMessage);
        }
        
        if (nombrePlantilla && cantidad) {
            return await this.iniciarRellenadoMasivo(nombrePlantilla, cantidad);
        } else if (nombrePlantilla) {
            return await this.mostrarInfoPlantilla(nombrePlantilla);
        } else {
            return await this.mostrarMenuCertificados();
        }
    }

    detectarNombrePlantilla(mensaje) {
        const plantillas = this.getPlantillasDesdeStorage();
        for (const plantilla of plantillas) {
            if (mensaje.toLowerCase().includes(plantilla.nombre.toLowerCase())) {
                return plantilla.nombre;
            }
        }
        return null;
    }

    getPlantillasDesdeStorage() {
        try {
            let encrypted = localStorage.getItem('inventory_plantillas_certificados');
            if (!encrypted) {
                encrypted = localStorage.getItem('inventory_plantillas');
            }
            
            if (encrypted) {
                const decrypted = this.decryptData(encrypted);
                return JSON.parse(decrypted) || [];
            }
        } catch (error) {
            console.error('Error obteniendo plantillas:', error);
        }
        return [];
    }

    async mostrarMenuCertificados() {
        const plantillas = this.getPlantillasDesdeStorage();
        
        if (plantillas.length === 0) {
            return {
                text: `📄 **GESTIÓN DE CERTIFICADOS**\n\nNo hay plantillas disponibles.\n\n💡 **Primero necesitas:**\n1. Crear una plantilla en el editor\n2. Definir los campos\n3. Guardarla con un nombre\n\nLuego podrás decirme: "generar 3 certificados con la plantilla [nombre]"`,
                data: null
            };
        }

        let respuesta = `📄 **GESTIÓN DE CERTIFICADOS - PLANTILLAS DISPONIBLES**\n\n`;
        
        plantillas.slice(0, 5).forEach((plantilla, i) => {
            respuesta += `**${i+1}. ${plantilla.nombre}**\n`;
            respuesta += `   📝 **Campos:** ${plantilla.campos ? plantilla.campos.map(c => c.tipo).join(', ') : 'Sin campos'}\n\n`;
        });

        if (plantillas.length > 5) {
            respuesta += `... y ${plantillas.length - 5} plantillas más\n\n`;
        }

        respuesta += `🔧 **COMANDOS DISPONIBLES:**\n`;
        respuesta += `• "generar 3 certificados con la plantilla [nombre]"\n`;
        respuesta += `• "hazme certificado del curso [nombre] usando la plantilla [nombre]"\n`;
        respuesta += `• "mostrar campos de [plantilla]"\n\n`;

        respuesta += `💡 **EJEMPLOS:**\n`;
        respuesta += `• "hazme 5 certificados con la plantilla ${plantillas[0]?.nombre || 'Certificado'}"\n`;
        respuesta += `• "hazme certificado del curso Programación usando la plantilla ${plantillas[0]?.nombre || 'Certificado'}"\n`;

        return {
            text: respuesta,
            data: {
                type: 'menu_certificados',
                plantillas: plantillas
            }
        };
    }

    async mostrarInfoPlantilla(nombrePlantilla) {
        const plantillas = this.getPlantillasDesdeStorage();
        const plantilla = plantillas.find(p => 
            p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase())
        );

        if (!plantilla) {
            const sugerencias = plantillas.filter(p => 
                p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase().substring(0, 3))
            );
            
            let respuesta = `❌ **Plantilla no encontrada**\n\nNo encontré la plantilla "${nombrePlantilla}".\n\n`;
            
            if (sugerencias.length > 0) {
                respuesta += `**¿Quizás quisiste decir?**\n`;
                sugerencias.slice(0, 3).forEach(p => {
                    respuesta += `• **${p.nombre}**\n`;
                });
            }
            
            return {
                text: respuesta,
                data: null
            };
        }

        let respuesta = `📄 **INFORMACIÓN DE PLANTILLA**\n\n`;
        respuesta += `**${plantilla.nombre.toUpperCase()}**\n\n`;
        
        if (plantilla.campos && plantilla.campos.length > 0) {
            respuesta += `🔤 **CAMPOS DISPONIBLES:**\n`;
            plantilla.campos.forEach((campo, i) => {
                const nombreCampo = this.formatearNombreCampo(campo.tipo);
                respuesta += `**${i+1}. ${nombreCampo}**`;
                if (campo.valorPredeterminado) {
                    respuesta += ` (Valor predeterminado: "${campo.valorPredeterminado}")`;
                }
                respuesta += `\n`;
            });
        }

        respuesta += `\n🔧 **PARA USAR ESTA PLANTILLA:**\n`;
        respuesta += `• "generar 5 certificados con ${plantilla.nombre}"\n`;
        respuesta += `• "hazme certificado del curso [curso] usando ${plantilla.nombre}"\n`;

        return {
            text: respuesta,
            data: {
                type: 'info_plantilla',
                plantilla: plantilla,
                campos: plantilla.campos ? plantilla.campos.map(c => ({
                    tipo: c.tipo,
                    nombre: this.formatearNombreCampo(c.tipo),
                    valorPredeterminado: c.valorPredeterminado
                })) : []
            }
        };
    }

    async iniciarRellenadoMasivo(nombrePlantilla, cantidad) {
        const plantillas = this.getPlantillasDesdeStorage();
        const plantilla = plantillas.find(p => 
            p.nombre.toLowerCase().includes(nombrePlantilla.toLowerCase())
        );

        if (!plantilla) {
            return {
                text: `❌ **Plantilla no encontrada**\n\nNo puedo encontrar la plantilla "${nombrePlantilla}".`,
                data: null
            };
        }

        if (cantidad > 20) {
            return {
                text: `⚠️ **Límite excedido**\n\nSolo puedo generar hasta 20 certificados a la vez.\n\n💡 **Sugerencias:**\n• Genera lotes más pequeños\n• Divide en grupos de 10 certificados`,
                data: null
            };
        }

        this.certificadosContexto = {
            tipo: 'individual',
            plantilla: plantilla,
            cantidad: cantidad,
            certificados: [],
            pasoActual: 0,
            camposPorCertificado: {}
        };

        return this.solicitarDatosCertificado(1);
    }

    async solicitarDatosCertificado(numeroCertificado) {
        if (numeroCertificado > this.certificadosContexto.cantidad) {
            return this.finalizarRellenadoMasivo();
        }

        const plantilla = this.certificadosContexto.plantilla;
        const campos = plantilla.campos || [];
        const camposRequeridos = campos.filter(campo => !campo.valorPredeterminado);
        
        let respuesta = `📄 **CERTIFICADO ${numeroCertificado} DE ${this.certificadosContexto.cantidad}**\n\n`;
        respuesta += `**Plantilla:** ${plantilla.nombre}\n\n`;
        
        if (campos.length === 0) {
            respuesta += `⚠️ **Esta plantilla no tiene campos definidos.**\n\n`;
            respuesta += `Necesito que la plantilla tenga campos definidos.\n\n`;
            respuesta += `💡 **Acciones:**\n`;
            respuesta += `• Edita la plantilla para agregar campos\n`;
            respuesta += `• Usa otra plantilla\n`;
            respuesta += `• Cancela este proceso escribiendo "cancelar"`;
            
            return {
                text: respuesta,
                data: null
            };
        }
        
        respuesta += `🔤 **POR FAVOR, COMPLETA LOS CAMPOS:**\n\n`;

        camposRequeridos.forEach((campo, i) => {
            respuesta += `${i+1}. **${this.formatearNombreCampo(campo.tipo)}:**\n`;
        });

        if (campos.length > camposRequeridos.length) {
            respuesta += `\n💡 **Nota:** Algunos campos tienen valores predeterminados y no necesitan completarse.\n`;
        }

        respuesta += `\n📋 **INSTRUCCIONES:**\n`;
        respuesta += `• Escribe los valores **en el mismo orden**\n`;
        respuesta += `• **Un valor por línea**\n`;
        respuesta += `• Ejemplo para ${camposRequeridos.length} campos:\n`;
        respuesta += `  \`\`\`\n`;
        
        camposRequeridos.forEach((campo, i) => {
            if (campo.tipo === 'nombre') {
                respuesta += `  Juan Pérez\n`;
            } else if (campo.tipo === 'curso') {
                respuesta += `  Programación Avanzada\n`;
            } else if (campo.tipo === 'fecha') {
                respuesta += `  2024-01-15\n`;
            } else {
                respuesta += `  Valor del campo\n`;
            }
        });
        
        respuesta += `  \`\`\`\n\n`;
        respuesta += `**Escribe los ${camposRequeridos.length} valores ahora (o "cancelar" para detener):**`;

        this.certificadosContexto.pasoActual = numeroCertificado;
        this.isEsperandoRespuestaCertificado = true;
        this.isEsperandoOpcionFinal = false;

        return {
            text: respuesta,
            data: {
                type: 'solicitar_datos_certificado',
                numero: numeroCertificado,
                total: this.certificadosContexto.cantidad,
                campos: camposRequeridos.map(c => ({
                    tipo: c.tipo,
                    nombre: this.formatearNombreCampo(c.tipo)
                }))
            }
        };
    }

    async finalizarRellenadoMasivo() {
        const { plantilla, cantidad, certificados } = this.certificadosContexto;
        
        let respuesta = `🎉 **GENERACIÓN MASIVA COMPLETADA**\n\n`;
        respuesta += `✅ **Se han procesado ${certificados.length} certificados**\n\n`;
        
        respuesta += `🔧 **OPCIONES DISPONIBLES:**\n`;
        respuesta += `1. **Guardar todos los certificados**\n`;
        respuesta += `2. **Cancelar y descartar**\n\n`;
        
        respuesta += `**Escribe 1 o 2:**`;

        return {
            text: respuesta,
            data: {
                type: 'finalizar_certificados',
                total: certificados.length,
                certificados: certificados,
                plantilla: plantilla
            }
        };
    }

    async procesarOpcionFinal(opcion) {
        if (!this.certificadosContexto) {
            this.isEsperandoRespuestaCertificado = false;
            this.isEsperandoOpcionFinal = false;
            return {
                text: `⚠️ **No hay proceso de certificados activo**`,
                data: null
            };
        }
        
        if (this.certificadosContexto.tipo === 'por_curso') {
            return await this.procesarOpcionFinalCertificadosCurso(opcion);
        }
        
        const { plantilla, certificados } = this.certificadosContexto;
        const opcionLimpia = opcion.trim().toLowerCase();
        
        this.isEsperandoRespuestaCertificado = false;
        this.isEsperandoOpcionFinal = false;
        
        switch(opcionLimpia) {
            case '1':
            case 'guardar':
                return await this.guardarCertificadosMasivos();
            case '2':
            case 'cancelar':
                this.certificadosContexto = null;
                return {
                    text: `❌ **OPERACIÓN CANCELADA**\n\nSe han descartados los certificados.`,
                    data: null
                };
            default:
                this.isEsperandoOpcionFinal = true;
                return {
                    text: `⚠️ **OPCIÓN NO VÁLIDA**\n\nPor favor, selecciona:\n\n1. **Guardar todos los certificados**\n2. **Cancelar**\n\n**Escribe 1 o 2:**`,
                    data: null
                };
        }
    }

    async procesarOpcionFinalCertificadosCurso(opcion) {
        const { curso } = this.certificadosContexto;
        const opcionLimpia = opcion.trim().toLowerCase();
        
        this.isEsperandoRespuestaCertificado = false;
        this.isEsperandoOpcionFinal = false;
        
        if (opcionLimpia === 'sí' || opcionLimpia === 'si') {
            return await this.generarCertificadosAutomaticosCurso();
        } else {
            this.certificadosContexto = null;
            return {
                text: `❌ **PROCESO CANCELADO**\n\nNo se generaron certificados para el curso ${curso.nombre}.`,
                data: null
            };
        }
    }

    async guardarCertificadosMasivos() {
        const { plantilla, certificados } = this.certificadosContexto;
        const certificadosExistentes = this.getCertificadosDesdeStorage();
        
        let guardados = 0;
        const nuevosCertificados = [];
        
        certificados.forEach(cert => {
            const nuevoCertificado = {
                id: Date.now() + Math.floor(Math.random() * 1000),
                plantillaId: plantilla.id || plantilla.nombre,
                plantillaNombre: plantilla.nombre,
                datos: cert.datos,
                fechaCreacion: new Date().toISOString(),
                estudiante: cert.datos.nombre || `Certificado ${cert.numero}`,
                numero: cert.numero,
                estado: 'generado',
                fechaGeneracion: new Date().toISOString()
            };
            
            certificadosExistentes.push(nuevoCertificado);
            nuevosCertificados.push(nuevoCertificado);
            guardados++;
        });
        
        this.saveCertificadosToStorage(certificadosExistentes);
        this.certificadosContexto = null;
        await this.loadAllSystemData();
        
        return {
            text: `✅ **${guardados} CERTIFICADOS GUARDADOS**\n\nLos certificados han sido guardados exitosamente.\n\n📁 **Puedes encontrarlos en:**\n• Gestión de Certificados → Ver Certificados`,
            data: {
                type: 'certificados_guardados',
                total: guardados,
                certificados: nuevosCertificados
            }
        };
    }

    async handleAsistenciasEstudiante(entities) {
        if (!entities.nombre) {
            return {
                text: "📅 **¿De qué estudiante quieres ver las asistencias por unidad?**\n\nPor favor, dime su **nombre completo**.\n\nEjemplo: \"asistencias de **Ana López**\"",
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            return {
                text: `❌ **No encontré al estudiante "${entities.nombre}"**`,
                data: null
            };
        }
        
        const { estudiante } = estudiantesEncontrados[0];
        const curso = this.systemData.cursos.find(c => c.id === estudiante.cursoId);
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        if (!curso) {
            return {
                text: `📅 **ASISTENCIAS DE ${nombreCompleto.toUpperCase()}**\n\n❌ **El estudiante no está inscrito en ningún curso.**`,
                data: {
                    type: 'asistencias_estudiante',
                    estudiante: estudiante,
                    error: 'No inscrito en curso'
                }
            };
        }
        
        const asistencias = await this.obtenerAsistenciasEstudiantePorUnidad(estudiante.id, curso.id);
        
        let respuesta = `📅 **ASISTENCIAS POR UNIDAD - ${nombreCompleto.toUpperCase()}**\n\n`;
        respuesta += `📚 **Curso:** ${curso.nombre}\n\n`;
        
        if (asistencias.unidades.length === 0) {
            respuesta += `📝 **No hay registros de asistencia por unidad**\n\n`;
            respuesta += `El estudiante no tiene registros de asistencia en las unidades del curso.\n\n`;
            
            if (curso.unidades && curso.unidades.length > 0) {
                respuesta += `📖 **Unidades del curso:**\n`;
                curso.unidades.forEach((unidad, i) => {
                    respuesta += `${i+1}. **${unidad.nombre}**\n`;
                });
                respuesta += `\n💡 **Para registrar asistencias:**\n`;
                respuesta += `• Ve al módulo de "Asistencias por Unidad"\n`;
                respuesta += `• Selecciona el curso y la unidad\n`;
                respuesta += `• Marca la asistencia del estudiante\n`;
            }
        } else {
            respuesta += `📊 **RESUMEN DE ASISTENCIA:**\n`;
            respuesta += `• **Total unidades:** ${asistencias.totalUnidades}\n`;
            respuesta += `• **Unidades asistidas:** ${asistencias.asistio}\n`;
            respuesta += `• **Unidades no asistidas:** ${asistencias.noAsistio}\n`;
            respuesta += `• **Porcentaje de asistencia:** ${asistencias.porcentajeAsistencia}%\n\n`;
            
            respuesta += `📖 **DETALLE POR UNIDAD:**\n`;
            
            asistencias.unidades.forEach((unidad, i) => {
                const estado = unidad.asistio ? '✅ Asistió' : '❌ No asistió';
                respuesta += `${i+1}. **${unidad.nombreUnidad}** - ${estado}\n`;
                if (unidad.fecha) {
                    respuesta += `   📅 Fecha: ${unidad.fecha}\n`;
                }
                if (unidad.justificacion && !unidad.asistio) {
                    respuesta += `   📝 Justificación: ${unidad.justificacion}\n`;
                }
            });
            
            respuesta += `\n📈 **ANÁLISIS:**\n`;
            if (parseFloat(asistencias.porcentajeAsistencia) >= 80) {
                respuesta += `✅ **Excelente asistencia** - El estudiante asiste regularmente a las unidades.\n`;
            } else if (parseFloat(asistencias.porcentajeAsistencia) >= 60) {
                respuesta += `⚠️ **Asistencia regular** - Se recomienda monitorear la asistencia.\n`;
            } else {
                respuesta += `❌ **Baja asistencia** - Necesita atención inmediata.\n`;
                respuesta += `💡 **Recomendaciones:**\n`;
                respuesta += `• Contactar al estudiante\n`;
                respuesta += `• Revisar justificaciones\n`;
                respuesta += `• Implementar seguimiento personalizado\n`;
            }
        }
        
        return {
            text: respuesta,
            data: {
                type: 'asistencias_estudiante_unidades',
                estudiante: estudiante,
                curso: curso,
                asistencias: asistencias,
                resumen: {
                    porcentajeAsistencia: asistencias.porcentajeAsistencia,
                    asistio: asistencias.asistio,
                    noAsistio: asistencias.noAsistio,
                    totalUnidades: asistencias.totalUnidades
                }
            }
        };
    }

    async obtenerAsistenciasEstudiantePorUnidad(estudianteId, cursoId) {
        const curso = this.systemData.cursos.find(c => c.id === cursoId);
        if (!curso) {
            return { unidades: [], totalUnidades: 0, asistio: 0, noAsistio: 0, porcentajeAsistencia: '0' };
        }
        
        const unidades = curso.unidades || [];
        const asistencias = this.systemData.asistenciasUnidades || [];
        
        const resultado = {
            unidades: [],
            totalUnidades: unidades.length,
            asistio: 0,
            noAsistio: 0,
            porcentajeAsistencia: '0'
        };
        
        if (unidades.length === 0) {
            return resultado;
        }
        
        unidades.forEach(unidad => {
            const asistencia = asistencias.find(a => 
                a.estudianteId === estudianteId && 
                a.cursoId === cursoId && 
                a.unidadId === unidad.id
            );
            
            if (asistencia) {
                resultado.unidades.push({
                    id: unidad.id,
                    nombreUnidad: unidad.nombre,
                    asistio: asistencia.asistio !== undefined ? asistencia.asistio : true,
                    fecha: asistencia.fecha || null,
                    justificacion: asistencia.justificacion || null
                });
                
                if (asistencia.asistio) {
                    resultado.asistio++;
                } else {
                    resultado.noAsistio++;
                }
            } else {
                resultado.unidades.push({
                    id: unidad.id,
                    nombreUnidad: unidad.nombre,
                    asistio: false,
                    fecha: null,
                    justificacion: null
                });
                resultado.noAsistio++;
            }
        });
        
        if (resultado.totalUnidades > 0) {
            resultado.porcentajeAsistencia = ((resultado.asistio / resultado.totalUnidades) * 100).toFixed(1);
        }
        
        return resultado;
    }

    async handleDeudasPorCurso(nombreCurso) {
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(nombreCurso.toLowerCase())
        );
        
        if (!curso) {
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(nombreCurso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${nombreCurso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${nombreCurso}".`,
                data: null
            };
        }
        
        const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
        
        if (estudiantesCurso.length === 0) {
            return {
                text: `📚 **Curso: ${curso.nombre}**\n\n👥 **No hay estudiantes inscritos**\n\nNo hay deudas para mostrar.`,
                data: null
            };
        }
        
        const pagosPendientes = this.systemData.pagos.filter(p => p.estado !== 'pagado');
        const estudiantesConDeuda = [];
        let deudaTotal = 0;
        
        estudiantesCurso.forEach(estudiante => {
            const pagosEstudiante = pagosPendientes.filter(p => p.estudianteId === estudiante.id);
            if (pagosEstudiante.length > 0) {
                const totalDeuda = pagosEstudiante.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
                estudiantesConDeuda.push({
                    estudiante: estudiante,
                    totalDeuda: totalDeuda,
                    pagos: pagosEstudiante.length
                });
                deudaTotal += totalDeuda;
            }
        });
        
        if (estudiantesConDeuda.length === 0) {
            return {
                text: `💰 **DEUDAS DEL CURSO: ${curso.nombre.toUpperCase()}**\n\n✅ **No hay deudas pendientes**\n\nTodos los estudiantes de este curso están al día en sus pagos.`,
                data: null
            };
        }
        
        let respuesta = `💰 **DEUDAS DEL CURSO: ${curso.nombre.toUpperCase()}**\n\n`;
        respuesta += `📊 **RESUMEN:**\n`;
        respuesta += `• **Estudiantes con deuda:** ${estudiantesConDeuda.length}/${estudiantesCurso.length}\n`;
        respuesta += `• **Deuda total:** $${deudaTotal.toFixed(2)}\n`;
        respuesta += `• **Deuda promedio:** $${(deudaTotal / estudiantesConDeuda.length).toFixed(2)}\n\n`;
        
        respuesta += `👥 **ESTUDIANTES CON DEUDA:**\n`;
        
        estudiantesConDeuda.forEach((e, i) => {
            const nombreCompleto = this.formatearNombreCompleto(e.estudiante);
            respuesta += `${i+1}. **${nombreCompleto}**\n`;
            respuesta += `   💰 Deuda: $${e.totalDeuda.toFixed(2)}\n`;
            respuesta += `   📝 Pagos pendientes: ${e.pagos}\n`;
        });
        
        return {
            text: respuesta,
            data: {
                type: 'deudas_curso',
                curso: curso,
                estudiantesConDeuda: estudiantesConDeuda,
                deudaTotal: deudaTotal,
                totalEstudiantes: estudiantesCurso.length
            }
        };
    }

    async handlePagosPendientes() {
        const pagosPendientes = this.systemData.pagos.filter(p => p.estado !== 'pagado');
        
        if (pagosPendientes.length === 0) {
            return {
                text: "✅ **NO HAY PAGOS PENDIENTES**\n\n¡Todos los pagos están al día!",
                data: null
            };
        }
        
        const estudiantesConDeuda = {};
        let deudaTotal = 0;
        let totalPagosPendientes = 0;
        
        pagosPendientes.forEach(pago => {
            const estudiante = this.systemData.estudiantes.find(e => e.id === pago.estudianteId);
            if (estudiante) {
                if (!estudiantesConDeuda[estudiante.id]) {
                    estudiantesConDeuda[estudiante.id] = {
                        estudiante: estudiante,
                        totalDeuda: 0,
                        pagos: [],
                        curso: null
                    };
                    
                    const cursoEstudiante = this.systemData.cursos.find(c => c.id === estudiante.cursoId);
                    if (cursoEstudiante) {
                        estudiantesConDeuda[estudiante.id].curso = cursoEstudiante.nombre;
                    }
                }
                const monto = parseFloat(pago.monto) || 0;
                estudiantesConDeuda[estudiante.id].totalDeuda += monto;
                estudiantesConDeuda[estudiante.id].pagos.push(pago);
                deudaTotal += monto;
                totalPagosPendientes++;
            }
        });
        
        const estudiantesLista = Object.values(estudiantesConDeuda);
        estudiantesLista.sort((a, b) => b.totalDeuda - a.totalDeuda);
        
        const deudaPorCurso = {};
        estudiantesLista.forEach(e => {
            const cursoNombre = e.curso || 'Sin curso';
            if (!deudaPorCurso[cursoNombre]) {
                deudaPorCurso[cursoNombre] = {
                    totalDeuda: 0,
                    estudiantes: 0
                };
            }
            deudaPorCurso[cursoNombre].totalDeuda += e.totalDeuda;
            deudaPorCurso[cursoNombre].estudiantes++;
        });
        
        let respuesta = `⚠️ **PAGOS PENDIENTES**\n\n`;
        respuesta += `📊 **RESUMEN**\n`;
        respuesta += `• **Pagos pendientes:** ${totalPagosPendientes}\n`;
        respuesta += `• **Estudiantes con deuda:** ${estudiantesLista.length}\n`;
        respuesta += `• **Deuda total:** $${deudaTotal.toFixed(2)}\n\n`;
        
        respuesta += `👥 **TOP 5 ESTUDIANTES CON MAYOR DEUDA**\n`;
        
        estudiantesLista.slice(0, 5).forEach((e, i) => {
            const nombreCompleto = this.formatearNombreCompleto(e.estudiante);
            respuesta += `${i+1}. **${nombreCompleto}**\n`;
            respuesta += `   💰 $${e.totalDeuda.toFixed(2)}\n`;
            if (e.curso) {
                respuesta += `   📚 ${e.curso}\n`;
            }
        });
        
        if (estudiantesLista.length > 5) {
            respuesta += `\n... y ${estudiantesLista.length - 5} estudiantes más\n`;
        }
        
        respuesta += `\n💡 **PARA DEUDAS POR CURSO ESPECÍFICO:**\n`;
        respuesta += `• "deudas del curso [nombre del curso]"`;
        
        return {
            text: respuesta,
            data: {
                type: 'pagos_pendientes',
                totalPendientes: totalPagosPendientes,
                estudiantesConDeuda: estudiantesLista,
                deudaTotal: deudaTotal,
                deudaPorCurso: deudaPorCurso
            }
        };
    }

    async handlePerfilCompleto(entities, rawMessage) {
        if (!entities.nombre) {
            return {
                text: "👤 **¿De qué estudiante quieres ver el perfil completo?**\n\nPor favor, dime su **nombre completo**.\n\nEjemplo: \"perfil completo de **María González**\"",
                data: null
            };
        }
        
        const perfil = await this.getPerfilCompletoEstudiante(entities.nombre);
        
        if (!perfil) {
            const sugerencias = this.buscarEstudiantesSimilaridad(entities.nombre, this.systemData.estudiantes);
            
            if (sugerencias.length > 0) {
                let respuesta = `❌ **No encontré \"${entities.nombre}\"**\n\n`;
                respuesta += `**¿Quizás quisiste decir?**\n\n`;
                
                sugerencias.slice(0, 3).forEach((est, i) => {
                    const nombreCompleto = this.formatearNombreCompleto(est);
                    respuesta += `${i+1}. **${nombreCompleto}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'sugerencias_busqueda', 
                        sugerencias: sugerencias 
                    }
                };
            }
            
            return {
                text: `❌ **Estudiante no encontrado**\n\nNo encontré "${entities.nombre}".`,
                data: null
            };
        }
        
        return {
            text: this.formatearPerfilCompleto(perfil),
            data: {
                type: 'perfil_completo',
                perfil: perfil
            }
        };
    }

    async getPerfilCompletoEstudiante(nombreEstudiante) {
        const { estudiantes, cursos, pagos, calificaciones } = this.systemData;
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(nombreEstudiante, estudiantes);
        
        if (estudiantesEncontrados.length === 0) {
            return null;
        }
        
        let estudiante;
        if (estudiantesEncontrados.length > 1) {
            estudiantesEncontrados.sort((a, b) => b.score - a.score);
            estudiante = estudiantesEncontrados[0].estudiante;
        } else {
            estudiante = estudiantesEncontrados[0].estudiante;
        }
        
        const curso = cursos.find(c => c.id === estudiante.cursoId);
        const pagosEstudiante = pagos.filter(p => p.estudianteId === estudiante.id);
        const notas = calificaciones.filter(c => c.estudianteId === estudiante.id);
        
        let asistenciasUnidades = { unidades: [], porcentajeAsistencia: '0' };
        if (curso) {
            asistenciasUnidades = await this.obtenerAsistenciasEstudiantePorUnidad(estudiante.id, curso.id);
        }
        
        const pagosCompletados = pagosEstudiante.filter(p => p.estado === 'pagado');
        const pagosPendientes = pagosEstudiante.filter(p => p.estado !== 'pagado');
        const montoPagado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const montoPendiente = pagosPendientes.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        
        const promedioNotas = notas.length > 0 ? 
            (notas.reduce((sum, n) => sum + parseFloat(n.nota || 0), 0) / notas.length).toFixed(2) : '0.00';
        
        return {
            infoBasica: estudiante,
            curso: curso,
            pagos: pagosEstudiante,
            asistenciasUnidades: asistenciasUnidades,
            calificaciones: notas,
            resumen: {
                totalPagos: pagosEstudiante.length,
                pagosCompletados: pagosCompletados.length,
                pagosPendientes: pagosPendientes.length,
                montoPagado: montoPagado,
                montoPendiente: montoPendiente,
                promedioNotas: promedioNotas,
                totalCalificaciones: notas.length,
                porcentajeAsistencia: asistenciasUnidades.porcentajeAsistencia,
                unidadesAsistidas: asistenciasUnidades.asistio,
                totalUnidades: asistenciasUnidades.totalUnidades
            }
        };
    }

    buscarEstudiantesPorNombreYApellido(nombreCompleto, listaEstudiantes) {
        const busqueda = nombreCompleto.toLowerCase().trim();
        const palabrasBuscadas = busqueda.split(' ').filter(p => p.length > 2);
        
        if (palabrasBuscadas.length === 0) {
            return [];
        }
        
        const resultados = [];
        
        listaEstudiantes.forEach(estudiante => {
            let score = 0;
            
            const nombre = (estudiante.nombre || '').toLowerCase();
            const apellido = (estudiante.apellido || '').toLowerCase();
            const nombreCompletoEst = `${nombre} ${apellido}`.trim();
            const cedula = (estudiante.cedula || '').toLowerCase();
            
            if (nombreCompletoEst === busqueda) {
                score = 100;
            }
            else if (nombreCompletoEst.includes(busqueda) || busqueda.includes(nombreCompletoEst)) {
                score = 80;
            }
            else if (nombre.includes(busqueda) || apellido.includes(busqueda)) {
                score = 70;
            }
            else if (cedula && cedula.includes(busqueda)) {
                score = 90;
            }
            else if (palabrasBuscadas.length > 0) {
                let coincidencias = 0;
                
                palabrasBuscadas.forEach(palabra => {
                    if (nombreCompletoEst.includes(palabra)) {
                        coincidencias++;
                        score += 20;
                    } else if (nombre.includes(palabra) || apellido.includes(palabra)) {
                        coincidencias++;
                        score += 15;
                    }
                });
                
                if (coincidencias === palabrasBuscadas.length) {
                    score += 30;
                }
            }
            
            if (score > 30) {
                resultados.push({
                    estudiante: estudiante,
                    score: score,
                    nombreCompleto: this.formatearNombreCompleto(estudiante)
                });
            }
        });
        
        return resultados.sort((a, b) => b.score - a.score);
    }

    buscarEstudiantesSimilaridad(nombre, listaEstudiantes) {
        const busqueda = nombre.toLowerCase();
        const resultados = [];
        
        listaEstudiantes.forEach(estudiante => {
            const nombreEst = (estudiante.nombre || '').toLowerCase();
            const apellidoEst = (estudiante.apellido || '').toLowerCase();
            const nombreCompletoEst = `${nombreEst} ${apellidoEst}`.trim();
            
            let similitud = 0;
            
            const palabrasBuscadas = busqueda.split(' ');
            const palabrasEstudiante = nombreCompletoEst.split(' ');
            
            palabrasBuscadas.forEach(palabraBus => {
                if (palabraBus.length < 3) return;
                
                palabrasEstudiante.forEach(palabraEst => {
                    if (palabraEst.includes(palabraBus) || palabraBus.includes(palabraEst)) {
                        similitud += 20;
                    }
                });
            });
            
            if (similitud > 10) {
                resultados.push(estudiante);
            }
        });
        
        return resultados.slice(0, 5);
    }

    formatearNombreCompleto(estudiante) {
        const nombre = estudiante.nombre || '';
        const apellido = estudiante.apellido || '';
        return `${nombre} ${apellido}`.trim();
    }

    formatearPerfilCompleto(perfil) {
        const estudiante = perfil.infoBasica;
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        let respuesta = `📋 **PERFIL COMPLETO - ${nombreCompleto.toUpperCase()}**\n\n`;
        
        respuesta += `👤 **INFORMACIÓN PERSONAL**\n`;
        respuesta += `• **Nombre:** ${nombreCompleto}\n`;
        if (estudiante.cedula) respuesta += `• **Cédula:** ${estudiante.cedula}\n`;
        if (estudiante.email) respuesta += `• **Email:** ${estudiante.email}\n`;
        if (perfil.curso) respuesta += `• **Curso:** ${perfil.curso.nombre}\n`;
        respuesta += `• **Estado:** ${estudiante.activo ? '✅ Activo' : '❌ Inactivo'}\n\n`;
        
        respuesta += `💰 **RESUMEN FINANCIERO**\n`;
        respuesta += `• **Total pagos:** ${perfil.resumen.totalPagos}\n`;
        respuesta += `• **Pagos completados:** ${perfil.resumen.pagosCompletados}\n`;
        respuesta += `• **Pagos pendientes:** ${perfil.resumen.pagosPendientes}\n`;
        respuesta += `• **Monto pagado:** $${perfil.resumen.montoPagado.toFixed(2)}\n`;
        respuesta += `• **Monto pendiente:** $${perfil.resumen.montoPendiente.toFixed(2)}\n\n`;
        
        respuesta += `📊 **RENDIMIENTO ACADÉMICO**\n`;
        respuesta += `• **Calificaciones:** ${perfil.resumen.totalCalificaciones}\n`;
        respuesta += `• **Promedio:** ${perfil.resumen.promedioNotas}/20\n`;
        respuesta += `• **Asistencia por unidad:** ${perfil.resumen.porcentajeAsistencia}%\n`;
        respuesta += `• **Unidades asistidas:** ${perfil.resumen.unidadesAsistidas}/${perfil.resumen.totalUnidades}\n\n`;
        
        if (perfil.asistenciasUnidades.unidades.length > 0) {
            respuesta += `📅 **ASISTENCIA POR UNIDAD:**\n`;
            perfil.asistenciasUnidades.unidades.forEach((unidad, i) => {
                if (i < 5) {
                    const estado = unidad.asistio ? '✅' : '❌';
                    respuesta += `${i+1}. ${estado} **${unidad.nombreUnidad}**\n`;
                }
            });
            if (perfil.asistenciasUnidades.unidades.length > 5) {
                respuesta += `... y ${perfil.asistenciasUnidades.unidades.length - 5} unidades más\n`;
            }
            respuesta += `\n`;
        }
        
        return respuesta;
    }

    async handleBusquedaEstudiante(entities, rawMessage) {
        if (!entities.nombre) {
            return {
                text: `👤 **¿Qué estudiante estás buscando?**\n\nPor favor, dime su **nombre completo**.\n\n💡 **Ejemplos:**\n• "estudiante **María González**"\n• "información de **Carlos Rodríguez**"`,
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            const sugerencias = this.buscarEstudiantesSimilaridad(entities.nombre, this.systemData.estudiantes);
            
            if (sugerencias.length > 0) {
                let respuesta = `❌ **No encontré \"${entities.nombre}\"**\n\n`;
                respuesta += `**¿Quizás quisiste decir?**\n\n`;
                
                sugerencias.slice(0, 3).forEach((est, i) => {
                    const nombreCompleto = this.formatearNombreCompleto(est);
                    respuesta += `${i+1}. **${nombreCompleto}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'sugerencias_busqueda', 
                        sugerencias: sugerencias 
                    }
                };
            }
            
            return {
                text: `❌ **Estudiante no encontrado**\n\nNo encontré "${entities.nombre}".`,
                data: null
            };
        }
        
        if (estudiantesEncontrados.length === 1) {
            const { estudiante } = estudiantesEncontrados[0];
            const curso = this.systemData.cursos.find(c => c.id === estudiante.cursoId);
            const nombreCompleto = this.formatearNombreCompleto(estudiante);
            
            return {
                text: `✅ **Estudiante encontrado**\n\n👤 **${nombreCompleto}**\n📧 ${estudiante.email || 'Sin email'}\n📚 Curso: ${curso ? curso.nombre : 'No asignado'}\n📊 Estado: ${estudiante.activo ? 'Activo ✅' : 'Inactivo ❌'}\n\n💡 **Para más información:**\n• "perfil completo de ${nombreCompleto}"\n• "asistencias de ${nombreCompleto}"`,
                data: {
                    type: 'estudiante_info',
                    estudiante: estudiante,
                    curso: curso
                }
            };
        } else {
            let respuesta = `🔍 **Encontré ${estudiantesEncontrados.length} estudiantes similares:**\n\n`;
            
            estudiantesEncontrados.forEach((result, i) => {
                const { estudiante } = result;
                const nombreCompleto = this.formatearNombreCompleto(estudiante);
                const curso = this.systemData.cursos.find(c => c.id === estudiante.cursoId);
                
                respuesta += `${i+1}. **${nombreCompleto}**\n`;
                respuesta += `   📚 ${curso ? curso.nombre : 'Sin curso'} | ${estudiante.activo ? '✅' : '❌'}\n`;
            });
            
            return {
                text: respuesta,
                data: {
                    type: 'multiple_estudiantes',
                    estudiantes: estudiantesEncontrados.map(r => r.estudiante)
                }
            };
        }
    }

    async handleBusquedaEstudiantesMultiple(entities) {
        let estudiantes = this.systemData.estudiantes;
        
        if (entities.estado) {
            estudiantes = estudiantes.filter(e => 
                entities.estado === 'activo' ? e.activo : !e.activo
            );
        }
        
        if (entities.curso) {
            const cursoMatch = this.systemData.cursos.find(c => 
                c.nombre.toLowerCase().includes(entities.curso.toLowerCase())
            );
            
            if (cursoMatch) {
                estudiantes = estudiantes.filter(e => e.cursoId === cursoMatch.id);
            }
        }
        
        if (estudiantes.length === 0) {
            return {
                text: "👥 **No se encontraron estudiantes**\n\n💡 **Intenta con:**\n• \"estudiantes activos\"\n• \"estudiantes del curso de programación\"",
                data: null
            };
        }
        
        const estudiantesActivos = estudiantes.filter(e => e.activo).length;
        
        let respuesta = `👥 **LISTA DE ESTUDIANTES**\n\n`;
        respuesta += `📊 **Estadísticas:**\n`;
        respuesta += `• **Total:** ${estudiantes.length}\n`;
        respuesta += `• **Activos:** ${estudiantesActivos}\n\n`;
        
        if (entities.curso) {
            respuesta += `📚 **Curso:** ${entities.curso}\n\n`;
        }
        
        respuesta += `**Primeros ${Math.min(10, estudiantes.length)} estudiantes:**\n`;
        
        estudiantes.slice(0, 10).forEach((est, i) => {
            const nombreCompleto = this.formatearNombreCompleto(est);
            respuesta += `${i+1}. ${nombreCompleto} - ${est.activo ? '✅' : '❌'}\n`;
        });
        
        if (estudiantes.length > 10) {
            respuesta += `\n... y ${estudiantes.length - 10} estudiantes más\n`;
        }
        
        return {
            text: respuesta,
            data: {
                type: 'lista_estudiantes',
                estudiantes: estudiantes,
                total: estudiantes.length,
                activos: estudiantesActivos
            }
        };
    }

    async handleEstudiantesPorCurso(entities) {
        if (!entities.curso) {
            const cursosDisponibles = this.systemData.cursos.slice(0, 5).map(c => c.nombre).join(', ');
            return {
                text: `📚 **¿De qué curso quieres ver los estudiantes?**\n\nCursos disponibles:\n• ${cursosDisponibles.replace(/, /g, '\n• ')}\n\n💡 **Ejemplos:**\n• "estudiantes del curso de **programación**"\n• "alumnos de **matemáticas**"`,
                data: null
            };
        }
        
        const curso = this.systemData.cursos.find(c => 
            c.nombre.toLowerCase().includes(entities.curso.toLowerCase())
        );
        
        if (!curso) {
            const cursosSimilares = this.systemData.cursos.filter(c => 
                c.nombre.toLowerCase().includes(entities.curso.toLowerCase().substring(0, 3))
            );
            
            if (cursosSimilares.length > 0) {
                let respuesta = `❌ **No encontré el curso "${entities.curso}"**\n\n`;
                respuesta += `**¿Quizás quisiste decir uno de estos?**\n\n`;
                
                cursosSimilares.slice(0, 3).forEach((c, i) => {
                    respuesta += `${i+1}. **${c.nombre}**\n`;
                });
                
                return {
                    text: respuesta,
                    data: { 
                        type: 'cursos_similares', 
                        cursos: cursosSimilares 
                    }
                };
            }
            
            return {
                text: `❌ **Curso no encontrado**\n\nNo encontré el curso "${entities.curso}".`,
                data: null
            };
        }
        
        const estudiantesCurso = this.systemData.estudiantes.filter(est => est.cursoId === curso.id);
        
        if (estudiantesCurso.length === 0) {
            return {
                text: `📚 **Curso: ${curso.nombre}**\n\n👥 **No hay estudiantes inscritos**`,
                data: null
            };
        }
        
        const estudiantesActivos = estudiantesCurso.filter(est => est.activo).length;
        
        let respuesta = `📚 **CURSO: ${curso.nombre.toUpperCase()}**\n\n`;
        respuesta += `👥 **ESTADÍSTICAS:**\n`;
        respuesta += `• **Total estudiantes:** ${estudiantesCurso.length}\n`;
        respuesta += `• **Activos:** ${estudiantesActivos}\n`;
        respuesta += `• **Inactivos:** ${estudiantesCurso.length - estudiantesActivos}\n\n`;
        
        respuesta += `**LISTA DE ESTUDIANTES:**\n`;
        
        estudiantesCurso.forEach((est, i) => {
            const nombreCompleto = this.formatearNombreCompleto(est);
            respuesta += `${i+1}. ${nombreCompleto} - ${est.activo ? '✅ Activo' : '❌ Inactivo'}\n`;
        });
        
        return {
            text: respuesta,
            data: {
                type: 'lista_estudiantes_curso',
                curso: curso,
                estudiantes: estudiantesCurso,
                total: estudiantesCurso.length,
                activos: estudiantesActivos
            }
        };
    }

    async handlePagosEstudiante(entities) {
        if (!entities.nombre) {
            return {
                text: "💰 **¿De qué estudiante quieres ver los pagos?**\n\nPor favor, dime su **nombre completo**.\n\nEjemplo: \"pagos de **Juan Pérez**\"",
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            return {
                text: `❌ **No encontré al estudiante "${entities.nombre}"**`,
                data: null
            };
        }
        
        const { estudiante } = estudiantesEncontrados[0];
        const pagosEstudiante = this.systemData.pagos.filter(p => p.estudianteId === estudiante.id);
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        if (pagosEstudiante.length === 0) {
            return {
                text: `💰 **PAGOS DE ${nombreCompleto.toUpperCase()}**\n\n📊 **No hay pagos registrados**`,
                data: {
                    type: 'pagos_estudiante',
                    estudiante: estudiante,
                    pagos: []
                }
            };
        }
        
        const pagosCompletados = pagosEstudiante.filter(p => p.estado === 'pagado');
        const pagosPendientes = pagosEstudiante.filter(p => p.estado !== 'pagado');
        
        const montoTotal = pagosEstudiante.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const montoPagado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const montoPendiente = pagosPendientes.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        
        let respuesta = `💰 **PAGOS DE ${nombreCompleto.toUpperCase()}**\n\n`;
        respuesta += `📊 **RESUMEN:**\n`;
        respuesta += `• **Total pagos:** ${pagosEstudiante.length}\n`;
        respuesta += `• **Completados:** ${pagosCompletados.length}\n`;
        respuesta += `• **Pendientes:** ${pagosPendientes.length}\n`;
        respuesta += `• **Monto total:** $${montoTotal.toFixed(2)}\n`;
        respuesta += `• **Monto pagado:** $${montoPagado.toFixed(2)}\n`;
        respuesta += `• **Monto pendiente:** $${montoPendiente.toFixed(2)}\n`;
        
        return {
            text: respuesta,
            data: {
                type: 'pagos_estudiante',
                estudiante: estudiante,
                pagos: pagosEstudiante,
                resumen: {
                    total: pagosEstudiante.length,
                    completados: pagosCompletados.length,
                    pendientes: pagosPendientes.length,
                    montoTotal: montoTotal,
                    montoPagado: montoPagado,
                    montoPendiente: montoPendiente
                }
            }
        };
    }

    async handleCalificacionesEstudiante(entities) {
        if (!entities.nombre) {
            return {
                text: "🎓 **¿De qué estudiante quieres ver las calificaciones?**\n\nPor favor, dime su **nombre completo**.\n\nEjemplo: \"calificaciones de **Luis Gómez**\"",
                data: null
            };
        }
        
        const estudiantesEncontrados = this.buscarEstudiantesPorNombreYApellido(
            entities.nombre, 
            this.systemData.estudiantes
        );
        
        if (estudiantesEncontrados.length === 0) {
            return {
                text: `❌ **No encontré al estudiante "${entities.nombre}"**`,
                data: null
            };
        }
        
        const { estudiante } = estudiantesEncontrados[0];
        const calificaciones = this.systemData.calificaciones.filter(c => c.estudianteId === estudiante.id);
        const nombreCompleto = this.formatearNombreCompleto(estudiante);
        
        if (calificaciones.length === 0) {
            return {
                text: `🎓 **CALIFICACIONES DE ${nombreCompleto.toUpperCase()}**\n\n📊 **No hay calificaciones registradas**`,
                data: {
                    type: 'calificaciones_estudiante',
                    estudiante: estudiante,
                    calificaciones: []
                }
            };
        }
        
        const promedio = calificaciones.reduce((sum, c) => sum + (parseFloat(c.nota) || 0), 0) / calificaciones.length;
        const calificacionesAprobatorias = calificaciones.filter(c => (parseFloat(c.nota) || 0) >= 10).length;
        
        let respuesta = `🎓 **CALIFICACIONES DE ${nombreCompleto.toUpperCase()}**\n\n`;
        respuesta += `📊 **RESUMEN:**\n`;
        respuesta += `• **Total calificaciones:** ${calificaciones.length}\n`;
        respuesta += `• **Promedio general:** ${promedio.toFixed(2)}/20\n`;
        respuesta += `• **Aprobatorias:** ${calificacionesAprobatorias}\n`;
        respuesta += `• **Reprobatorias:** ${calificaciones.length - calificacionesAprobatorias}\n`;
        
        if (promedio >= 16) {
            respuesta += `\n🏆 **EXCELENTE RENDIMIENTO**\n`;
        } else if (promedio < 10) {
            respuesta += `\n⚠️ **RENDIMIENTO BAJO**\n`;
        }
        
        return {
            text: respuesta,
            data: {
                type: 'calificaciones_estudiante',
                estudiante: estudiante,
                calificaciones: calificaciones,
                estadisticas: {
                    promedio: promedio,
                    total: calificaciones.length,
                    aprobatorias: calificacionesAprobatorias
                }
            }
        };
    }

    async handleEstadisticasGenerales() {
        const { estudiantes, cursos, pagos, calificaciones } = this.systemData;
        
        const estudiantesActivos = estudiantes.filter(e => e.activo).length;
        const pagosCompletados = pagos.filter(p => p.estado === 'pagado');
        const pagosPendientes = pagos.filter(p => p.estado !== 'pagado');
        
        const totalRecaudado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        const totalPendiente = pagosPendientes.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
        
        const promedioGeneral = calificaciones.length > 0 ? 
            (calificaciones.reduce((sum, c) => sum + (parseFloat(c.nota) || 0), 0) / calificaciones.length).toFixed(2) : '0.00';
        
        const cursosActivos = cursos.filter(c => c.activo !== false).length;
        
        let totalUnidades = 0;
        let unidadesConRegistro = 0;
        let totalAsistencias = 0;
        let totalRegistrosAsistencia = 0;
        
        cursos.forEach(curso => {
            if (curso.unidades) {
                totalUnidades += curso.unidades.length;
                const asistenciasCurso = this.systemData.asistenciasUnidades.filter(a => a.cursoId === curso.id);
                if (asistenciasCurso.length > 0) {
                    unidadesConRegistro++;
                    totalRegistrosAsistencia += asistenciasCurso.length;
                    totalAsistencias += asistenciasCurso.filter(a => a.asistio).length;
                }
            }
        });
        
        const porcentajeAsistenciaTotal = totalRegistrosAsistencia > 0 ? 
            ((totalAsistencias / totalRegistrosAsistencia) * 100).toFixed(1) : '0';
        
        let respuesta = `📊 **ESTADÍSTICAS GENERALES**\n\n`;
        
        respuesta += `👥 **ESTUDIANTES**\n`;
        respuesta += `• **Total:** ${estudiantes.length}\n`;
        respuesta += `• **Activos:** ${estudiantesActivos}\n`;
        respuesta += `• **Tasa de actividad:** ${((estudiantesActivos / estudiantes.length) * 100).toFixed(1)}%\n\n`;
        
        respuesta += `📚 **CURSOS**\n`;
        respuesta += `• **Total:** ${cursos.length}\n`;
        respuesta += `• **Activos:** ${cursosActivos}\n`;
        respuesta += `• **Total unidades:** ${totalUnidades}\n`;
        respuesta += `• **Unidades con registro:** ${unidadesConRegistro}\n\n`;
        
        respuesta += `📅 **ASISTENCIAS POR UNIDAD**\n`;
        respuesta += `• **Registros totales:** ${totalRegistrosAsistencia}\n`;
        respuesta += `• **Asistencias totales:** ${totalAsistencias}\n`;
        respuesta += `• **Porcentaje asistencia:** ${porcentajeAsistenciaTotal}%\n\n`;
        
        respuesta += `💰 **FINANZAS**\n`;
        respuesta += `• **Pagos registrados:** ${pagos.length}\n`;
        respuesta += `• **Pagos completados:** ${pagosCompletados.length}\n`;
        respuesta += `• **Pagos pendientes:** ${pagosPendientes.length}\n`;
        respuesta += `• **Total recaudado:** $${totalRecaudado.toFixed(2)}\n`;
        respuesta += `• **Total pendiente:** $${totalPendiente.toFixed(2)}\n\n`;
        
        respuesta += `🎓 **RENDIMIENTO**\n`;
        respuesta += `• **Calificaciones registradas:** ${calificaciones.length}\n`;
        respuesta += `• **Promedio general:** ${promedioGeneral}/20\n`;
        
        return {
            text: respuesta,
            data: {
                type: 'estadisticas_generales',
                estudiantes: {
                    total: estudiantes.length,
                    activos: estudiantesActivos
                },
                cursos: {
                    total: cursos.length,
                    activos: cursosActivos,
                    totalUnidades: totalUnidades,
                    unidadesConRegistro: unidadesConRegistro
                },
                asistencias: {
                    totalRegistros: totalRegistrosAsistencia,
                    totalAsistencias: totalAsistencias,
                    porcentaje: porcentajeAsistenciaTotal
                },
                finanzas: {
                    totalPagos: pagos.length,
                    completados: pagosCompletados.length,
                    pendientes: pagosPendientes.length,
                    recaudado: totalRecaudado,
                    pendiente: totalPendiente
                },
                rendimiento: {
                    calificaciones: calificaciones.length,
                    promedio: promedioGeneral
                }
            }
        };
    }

    async handleAnalizarRendimiento() {
        const cursos = this.systemData.cursos;
        
        if (cursos.length === 0) {
            return {
                text: "📊 **No hay cursos para analizar**",
                data: null
            };
        }

        const analisisCursos = [];
        
        for (const curso of cursos) {
            const estudiantesCurso = this.systemData.estudiantes.filter(e => e.cursoId === curso.id);
            const pagosCurso = this.systemData.pagos.filter(p => 
                estudiantesCurso.some(e => e.id === p.estudianteId)
            );
            
            const pagosCompletados = pagosCurso.filter(p => p.estado === 'pagado');
            const totalRecaudado = pagosCompletados.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
            const totalPendiente = pagosCurso.filter(p => p.estado !== 'pagado')
                .reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
            
            const calificacionesCurso = this.systemData.calificaciones.filter(c => 
                estudiantesCurso.some(e => e.id === c.estudianteId)
            );
            
            const promedioCalificaciones = calificacionesCurso.length > 0 ?
                (calificacionesCurso.reduce((sum, c) => sum + (parseFloat(c.nota) || 0), 0) / calificacionesCurso.length).toFixed(2) : 'N/A';
            
            const asistenciasUnidades = this.getAsistenciasPorUnidadCurso(curso.id, estudiantesCurso);
            const estadisticasAsistencia = this.calcularEstadisticasAsistenciaPorUnidad(
                asistenciasUnidades,
                curso.unidades || []
            );
            
            // Nuevas métricas
            const estudiantesActivos = estudiantesCurso.filter(e => e.activo).length;
            const tasaRetencion = estudiantesCurso.length > 0 ? (estudiantesActivos / estudiantesCurso.length) * 100 : 0;
            
            const calificacionesAprobadas = calificacionesCurso.filter(c => parseFloat(c.nota) >= 10).length;
            const tasaAprobacion = calificacionesCurso.length > 0 ? (calificacionesAprobadas / calificacionesCurso.length) * 100 : 0;
            
            analisisCursos.push({
                nombre: curso.nombre,
                estudiantes: estudiantesCurso.length,
                estudiantesActivos: estudiantesActivos,
                tasaRetencion: tasaRetencion.toFixed(1),
                recaudado: totalRecaudado,
                pendiente: totalPendiente,
                totalFinanciero: totalRecaudado + totalPendiente,
                promedioNotas: promedioCalificaciones,
                tasaAprobacion: tasaAprobacion.toFixed(1),
                asistencia: estadisticasAsistencia.asistenciaPromedio,
                unidadesConRegistro: estadisticasAsistencia.unidadesConDatos,
                totalUnidades: (curso.unidades || []).length,
                rentabilidad: estudiantesCurso.length > 0 ? (totalRecaudado / estudiantesCurso.length).toFixed(2) : 0
            });
        }
        
        // Ordenar por diferentes criterios
        const mejorBeneficio = [...analisisCursos].sort((a, b) => b.recaudado - a.recaudado)[0];
        const mayorDeuda = [...analisisCursos].sort((a, b) => b.pendiente - a.pendiente)[0];
        const mejorPromedio = [...analisisCursos]
            .filter(c => c.promedioNotas !== 'N/A')
            .sort((a, b) => parseFloat(b.promedioNotas) - parseFloat(a.promedioNotas))[0];
        const mejorAsistencia = [...analisisCursos]
            .filter(c => c.asistencia > 0)
            .sort((a, b) => b.asistencia - a.asistencia)[0];
        const masEstudiantes = [...analisisCursos].sort((a, b) => b.estudiantes - a.estudiantes)[0];
        const mejorRetencion = [...analisisCursos].sort((a, b) => b.tasaRetencion - a.tasaRetencion)[0];
        const mejorRentabilidad = [...analisisCursos].sort((a, b) => b.rentabilidad - a.rentabilidad)[0];
        const mejorAprobacion = [...analisisCursos].sort((a, b) => b.tasaAprobacion - a.tasaAprobacion)[0];
        
        let respuesta = `📊 **ANÁLISIS DE RENDIMIENTO DE CURSOS**\n\n`;
        
        respuesta += `🏆 **DESTACADOS:**\n`;
        if (mejorBeneficio) {
            respuesta += `• **💰 Mayor beneficio monetario:** ${mejorBeneficio.nombre} - $${mejorBeneficio.recaudado.toFixed(2)}\n`;
        }
        if (mayorDeuda && mayorDeuda.pendiente > 0) {
            respuesta += `• **⚠️ Mayor deuda pendiente:** ${mayorDeuda.nombre} - $${mayorDeuda.pendiente.toFixed(2)}\n`;
        }
        if (mejorPromedio) {
            respuesta += `• **🎓 Mejor promedio académico:** ${mejorPromedio.nombre} - ${mejorPromedio.promedioNotas}/20 (${mejorPromedio.tasaAprobacion}% aprobación)\n`;
        }
        if (mejorAsistencia) {
            respuesta += `• **📅 Mejor asistencia:** ${mejorAsistencia.nombre} - ${mejorAsistencia.asistencia}%\n`;
        }
        if (masEstudiantes) {
            respuesta += `• **👥 Más estudiantes:** ${masEstudiantes.nombre} - ${masEstudiantes.estudiantes} estudiantes\n`;
        }
        if (mejorRetencion) {
            respuesta += `• **🔄 Mejor retención:** ${mejorRetencion.nombre} - ${mejorRetencion.tasaRetencion}% activos\n`;
        }
        if (mejorRentabilidad) {
            respuesta += `• **💎 Mayor rentabilidad por estudiante:** ${mejorRentabilidad.nombre} - $${mejorRentabilidad.rentabilidad}/estudiante\n`;
        }
        if (mejorAprobacion) {
            respuesta += `• **📈 Mayor tasa de aprobación:** ${mejorAprobacion.nombre} - ${mejorAprobacion.tasaAprobacion}%\n`;
        }
        
        respuesta += `\n📈 **TABLA COMPARATIVA DE CURSOS:**\n\n`;
        respuesta += `<div class="comparison-table-container">\n`;
        respuesta += `<table class="comparison-table">\n`;
        respuesta += `<thead>\n`;
        respuesta += `<tr>\n`;
        respuesta += `<th>Curso</th>\n`;
        respuesta += `<th>Est.</th>\n`;
        respuesta += `<th>Activos</th>\n`;
        respuesta += `<th>Retención</th>\n`;
        respuesta += `<th>Recaudado</th>\n`;
        respuesta += `<th>Pendiente</th>\n`;
        respuesta += `<th>Rentab./Est.</th>\n`;
        respuesta += `<th>Promedio</th>\n`;
        respuesta += `<th>Aprobación</th>\n`;
        respuesta += `<th>Asistencia</th>\n`;
        respuesta += `</tr>\n`;
        respuesta += `</thead>\n`;
        respuesta += `<tbody>\n`;
        
        analisisCursos.sort((a, b) => b.recaudado - a.recaudado).forEach(curso => {
            const nombreCorto = curso.nombre.length > 12 ? curso.nombre.substring(0, 10) + '…' : curso.nombre;
            
            // Determinar clase para color según rendimiento
            const promedioClass = parseFloat(curso.promedioNotas) >= 16 ? 'excelente' : 
                                 (parseFloat(curso.promedioNotas) >= 10 ? 'bueno' : 'regular');
            const asistenciaClass = curso.asistencia >= 80 ? 'excelente' : 
                                   (curso.asistencia >= 60 ? 'bueno' : 'regular');
            const rentabilidadClass = curso.rentabilidad > 1000 ? 'excelente' : 
                                      (curso.rentabilidad > 500 ? 'bueno' : 'regular');
            
            respuesta += `<tr>\n`;
            respuesta += `<td class="curso-nombre" title="${curso.nombre}"><strong>${nombreCorto}</strong></td>\n`;
            respuesta += `<td class="text-center">${curso.estudiantes}</td>\n`;
            respuesta += `<td class="text-center">${curso.estudiantesActivos}</td>\n`;
            respuesta += `<td class="text-center">${curso.tasaRetencion}%</td>\n`;
            respuesta += `<td class="moneda">$${curso.recaudado.toFixed(0)}</td>\n`;
            respuesta += `<td class="moneda">$${curso.pendiente.toFixed(0)}</td>\n`;
            respuesta += `<td class="moneda ${rentabilidadClass}">$${curso.rentabilidad}</td>\n`;
            respuesta += `<td class="text-center ${promedioClass}">${curso.promedioNotas}</td>\n`;
            respuesta += `<td class="text-center">${curso.tasaAprobacion}%</td>\n`;
            respuesta += `<td class="text-center ${asistenciaClass}">${curso.asistencia}%</td>\n`;
            respuesta += `</tr>\n`;
        });
        
        respuesta += `</tbody>\n`;
        respuesta += `</table>\n`;
        respuesta += `</div>\n\n`;
        
        respuesta += `<div class="leyenda-colores">\n`;
        respuesta += `<span class="excelente">● Excelente</span>\n`;
        respuesta += `<span class="bueno">● Bueno</span>\n`;
        respuesta += `<span class="regular">● Regular</span>\n`;
        respuesta += `</div>\n\n`;
        
        respuesta += `📊 **ESTADÍSTICAS GLOBALES:**\n`;
        const totalRecaudadoGlobal = analisisCursos.reduce((sum, c) => sum + c.recaudado, 0);
        const totalPendienteGlobal = analisisCursos.reduce((sum, c) => sum + c.pendiente, 0);
        const totalEstudiantesGlobal = analisisCursos.reduce((sum, c) => sum + c.estudiantes, 0);
        const totalActivosGlobal = analisisCursos.reduce((sum, c) => sum + c.estudiantesActivos, 0);
        const promedioGlobal = analisisCursos.filter(c => c.promedioNotas !== 'N/A')
            .reduce((sum, c, _, array) => sum + parseFloat(c.promedioNotas), 0) / 
            analisisCursos.filter(c => c.promedioNotas !== 'N/A').length || 0;
        
        respuesta += `• **Total recaudado:** $${totalRecaudadoGlobal.toFixed(2)}\n`;
        respuesta += `• **Total pendiente:** $${totalPendienteGlobal.toFixed(2)}\n`;
        respuesta += `• **Total estudiantes:** ${totalEstudiantesGlobal}\n`;
        respuesta += `• **Estudiantes activos:** ${totalActivosGlobal} (${((totalActivosGlobal / totalEstudiantesGlobal) * 100).toFixed(1)}%)\n`;
        respuesta += `• **Promedio general:** ${promedioGlobal.toFixed(2)}/20\n\n`;
        
        respuesta += `💡 **RECOMENDACIONES GENERALES:**\n`;
        
        if (mayorDeuda && mayorDeuda.pendiente > 0) {
            respuesta += `• 🔴 Reforzar cobranza en **${mayorDeuda.nombre}** ($${mayorDeuda.pendiente.toFixed(2)} pendiente)\n`;
        }
        if (mejorPromedio && parseFloat(mejorPromedio.promedioNotas) < 10) {
            respuesta += `• 🟡 Revisar metodología de enseñanza en cursos con bajo promedio\n`;
        }
        if (mejorAsistencia && mejorAsistencia.asistencia < 60) {
            respuesta += `• 🟡 Implementar estrategias para mejorar asistencia en cursos con bajo porcentaje\n`;
        }
        
        const cursosBajaRetencion = analisisCursos.filter(c => c.tasaRetencion < 70);
        if (cursosBajaRetencion.length > 0) {
            respuesta += `• 🟠 Mejorar retención en ${cursosBajaRetencion.length} cursos con menos del 70% de estudiantes activos\n`;
        }
        
        const cursosBajaRentabilidad = analisisCursos.filter(c => c.rentabilidad < 500);
        if (cursosBajaRentabilidad.length > 0) {
            respuesta += `• 🟢 Optimizar rentabilidad en cursos con bajo ingreso por estudiante\n`;
        }
        
        respuesta += `\n🔧 **ACCIONES SUGERIDAS:**\n`;
        respuesta += `• Para más detalles de un curso específico: "curso(Nombre del Curso)"\n`;
        respuesta += `• Para deudas por curso: "deudas del curso [nombre]"\n`;
        respuesta += `• Para asistencias detalladas: "asistencias del curso [nombre]"\n`;
        
        return {
            text: respuesta,
            data: {
                type: 'analisis_rendimiento',
                cursos: analisisCursos,
                destacados: {
                    mejorBeneficio,
                    mayorDeuda,
                    mejorPromedio,
                    mejorAsistencia,
                    masEstudiantes,
                    mejorRetencion,
                    mejorRentabilidad,
                    mejorAprobacion
                },
                globales: {
                    totalRecaudado: totalRecaudadoGlobal,
                    totalPendiente: totalPendienteGlobal,
                    totalEstudiantes: totalEstudiantesGlobal,
                    totalActivos: totalActivosGlobal,
                    promedioGlobal: promedioGlobal
                }
            }
        };
    }

    handleHelpCommand() {
        const comandos = [
            "**👥 ESTUDIANTES**",
            "• `perfil completo de [nombre]` - Información detallada",
            "• `estudiante [nombre]` - Buscar estudiante",
            "• `estudiantes activos` - Lista de estudiantes activos",
            "• `estudiantes del curso [nombre]` - Estudiantes por curso",
            "",
            "**💰 PAGOS**",
            "• `pagos de [nombre]` - Historial de pagos",
            "• `deudas del curso [nombre]` - Deudas por curso específico",
            "",
            "**📚 CURSOS**",
            "• `detalles del curso de [nombre]` - Información detallada del curso",
            "• `curso [nombre]` - Estudiantes del curso",
            "",
            "**🎓 ACADÉMICO**",
            "• `calificaciones de [nombre]` - Notas del estudiante",
            "• `asistencias de [nombre]` - Asistencia por unidad del estudiante",
            "• `asistencias del curso [nombre]` - Asistencias por unidad del curso",
            "",
            "**📄 CERTIFICADOS**",
            "• `certificados` - Menú de certificados",
            "• `generar 5 certificados con plantilla [nombre]` - Generar en lote",
            "• `hazme certificado del curso [nombre] usando la plantilla [nombre]` - Certificados por curso",
            "",
            "**📊 REPORTES**",
            "• `estadísticas` - Resumen del sistema",
            "• `analizar rendimiento` - Análisis detallado de cursos (beneficio, deudas, promedios, rentabilidad, retención, etc.)",
            "",
            "**⚙️ SISTEMA**",
            "• `limpiar chat` - Borrar conversación",
            "• `ayuda` - Mostrar esta ayuda"
        ];
        
        return {
            text: `🤖 **AYUDA - COMANDOS DISPONIBLES**\n\n${comandos.join('\n')}\n\n💡 **Puedes usar lenguaje natural.**`,
            data: { type: 'help', comandos: comandos }
        };
    }

    handleClearChat() {
        setTimeout(() => {
            this.clearConversation();
        }, 100);
        
        return {
            text: "🧹 **Limpiando la conversación...**",
            data: null
        };
    }

    async handleGeneralQuery(userMessage) {
        const lowerMessage = userMessage.toLowerCase().trim();
        
        const responses = {
            'hola': '👋 ¡Hola! Soy **Zeq**. ¿En qué puedo ayudarte?',
            'gracias': '😊 ¡De nada!',
            'qué puedes hacer': '📌 **Puedo ayudarte con:**\n👥 Estudiantes\n💰 Pagos\n📚 Cursos\n🎓 Académico\n📄 Certificados\n📊 Reportes',
            'quién eres': '🤖 Soy **Zeq**, versión 4.2.',
            'versión': '🤖 **Zeq Assistant - Versión 4.2**'
        };
        
        for (const [key, response] of Object.entries(responses)) {
            if (lowerMessage === key || lowerMessage.includes(key)) {
                return { text: response, data: null };
            }
        }
        
        const palabrasClave = ['estudiante', 'pago', 'curso', 'calificación', 'asistencia', 'certificado', 'unidad'];
        const tienePalabraClave = palabrasClave.some(palabra => lowerMessage.includes(palabra));
        
        if (tienePalabraClave) {
            return {
                text: `🤔 **Por favor, sé más específico:**\n\n💡 **Ejemplos:**\n• "curso(Programación)"\n• "perfil completo de **Nombre**"\n• "pagos pendientes"\n• "asistencias del curso **matemáticas**"\n• "analizar rendimiento"\n\n🔍 **O usa:**\n• "ayuda" - ver comandos`,
                data: null
            };
        }
        
        return {
            text: `🤔 **¿En qué puedo ayudarte?**\n\n💡 **Ejemplos:**\n• "curso(Programación)"\n• "perfil completo de Juan Pérez"\n• "pagos pendientes"\n• "estadísticas"\n• "analizar rendimiento"\n• "ayuda"`,
            data: null
        };
    }

    handleQuickAction(action) {
        if (action === 'ayuda') {
            const response = this.handleHelpCommand();
            this.addMessage(response.text, 'bot', response.data);
        }
    }

    showWelcomeMessage() {
        const welcomeMessage = `🤖 **¡HOLA! SOY ZEQ - VERSIÓN 4.2**

✨ **Puedo ayudarte con:**
✅ **Estudiantes** - Perfiles completos
✅ **Cursos** - Información detallada
✅ **Pagos** - Historial y deudas
✅ **Certificados** - Generación automática
✅ **Reportes** - Estadísticas y análisis

💡 **Ejemplos:**
• "curso(Programación)"
• "perfil completo de María González"
• "pagos pendientes"
• "asistencias del curso matemáticas"
• "analizar rendimiento"
• "generar 5 certificados"

¿En qué puedo ayudarte?`;
        
        this.addMessage(welcomeMessage, 'bot', { type: 'welcome' });
        this.hasShownWelcome = true;
    }

    addMessage(text, sender, data = null) {
        try {
            const { chatMessages } = this.elements;
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}`;
            
            const time = new Date().toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
            });
            
            let messageContent = this.formatMessage(text);
            
            if (data) {
                messageContent += this.formatData(data);
            }
            
            messageDiv.innerHTML = `
                <div class="message-content">
                    <div class="message-text">${messageContent}</div>
                    <div class="message-time">${time}</div>
                </div>
            `;
            
            chatMessages.appendChild(messageDiv);
            this.scrollToBottom();
            
            this.conversationHistory.push({
                text,
                sender,
                timestamp: new Date().toISOString(),
                data: data
            });
            
            this.saveConversationHistory();
            
            return messageDiv;
        } catch (error) {
            console.error('Error agregando mensaje:', error);
            return null;
        }
    }

    updateLoadingMessage(messageElement, newText) {
        try {
            const messageText = messageElement.querySelector('.message-text');
            if (messageText) {
                messageText.innerHTML = this.formatMessage(newText);
            }
        } catch (error) {
            console.error('Error actualizando mensaje:', error);
        }
    }

    formatMessage(text) {
        try {
            // Detectar si el texto contiene una tabla HTML (marcador especial)
            if (text.includes('<table class="comparison-table">')) {
                // Para tablas, no escapar HTML pero limpiar scripts peligrosos
                return this.sanitizeHtml(text);
            }
            
            // Para mensajes normales, escapar HTML pero aplicar formato markdown básico
            let formatted = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
            
            // Aplicar formato markdown
            formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            
            // Los saltos de línea se convierten en <br> pero respetando los existentes
            formatted = formatted.replace(/\n/g, '<br>');
            
            formatted = formatted.replace(/`([^`]+)`/g, '<code>$1</code>');
            
            // Detectar y formatear listas simples
            formatted = formatted.replace(/^•\s/gm, '• ');
            
            return formatted;
        } catch (error) {
            console.error('Error formateando mensaje:', error);
            return text.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
        }
    }

    // Nuevo método para sanitizar HTML (permitir solo etiquetas seguras)
    sanitizeHtml(html) {
        // Eliminar etiquetas potencialmente peligrosas
        let sanitized = html
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/on\w+="[^"]*"/g, '')
            .replace(/javascript:/gi, '')
            .replace(/data:/gi, '');
        
        return sanitized;
    }

    formatData(data) {
        if (!data) return '';
        
        try {
            let html = '<div class="message-data">';
            
            switch(data.type) {
                case 'curso_detalle':
                    const curso = data.curso;
                    const estadisticas = data.estadisticas;
                    html += `
                        <div class="data-card">
                            <h4>📊 Estadísticas del Curso</h4>
                            <div class="stats-grid">
                                <div class="stat-item">
                                    <div class="stat-value">${estadisticas.estudiantes}</div>
                                    <div class="stat-label">Estudiantes</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">$${estadisticas.recaudado.toFixed(0)}</div>
                                    <div class="stat-label">Recaudado</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">${estadisticas.promedioCalificaciones.toFixed(1)}</div>
                                    <div class="stat-label">Promedio</div>
                                </div>
                            </div>
                        </div>
                    `;
                    break;
                    
                case 'perfil_completo':
                    const perfil = data.perfil;
                    html += `
                        <div class="data-card">
                            <h4>📊 Resumen del Perfil</h4>
                            <div class="stats-grid">
                                <div class="stat-item">
                                    <div class="stat-value">${perfil.resumen.pagosCompletados}</div>
                                    <div class="stat-label">Pagos</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">${perfil.resumen.unidadesAsistidas}/${perfil.resumen.totalUnidades}</div>
                                    <div class="stat-label">Asistencia</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">${perfil.resumen.promedioNotas}</div>
                                    <div class="stat-label">Promedio</div>
                                </div>
                            </div>
                        </div>
                    `;
                    break;
                    
                case 'multiple_estudiantes':
                    html += `
                        <div class="data-card">
                            <h4>👥 Estudiantes Encontrados</h4>
                            <div class="student-list">
                                ${data.estudiantes.slice(0, 5).map((est, i) => `
                                    <div class="student-item">
                                        <div class="student-info">
                                            <div class="student-name">${this.formatearNombreCompleto(est)}</div>
                                            <div class="student-details">ID: ${est.id || 'N/A'}</div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                    break;
                    
                case 'estadisticas_generales':
                    html += `
                        <div class="data-card">
                            <h4>📈 Métricas Clave</h4>
                            <div class="stats-grid">
                                <div class="stat-item">
                                    <div class="stat-value">${data.estudiantes.total}</div>
                                    <div class="stat-label">Estudiantes</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">${data.cursos.total}</div>
                                    <div class="stat-label">Cursos</div>
                                </div>
                                <div class="stat-item">
                                    <div class="stat-value">$${data.finanzas.recaudado.toFixed(0)}</div>
                                    <div class="stat-label">Recaudado</div>
                                </div>
                            </div>
                        </div>
                    `;
                    break;
                    
                case 'menu_certificados':
                    if (data.plantillas && data.plantillas.length > 0) {
                        html += `
                            <div class="data-card">
                                <h4>📄 Plantillas Disponibles</h4>
                                <div class="student-list">
                                    ${data.plantillas.slice(0, 5).map((plantilla, i) => `
                                        <div class="student-item">
                                            <div class="student-info">
                                                <div class="student-name">${plantilla.nombre}</div>
                                                <div class="student-details">${plantilla.campos ? plantilla.campos.length : 0} campos</div>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                        </div>
                        `;
                    }
                    break;
                    
                case 'asistencias_curso':
                    if (data.estadisticas && data.estadisticas.unidades.length > 0) {
                        html += `
                            <div class="data-card">
                                <h4>📊 Asistencia por Unidad</h4>
                                <div class="stats-grid">
                                    <div class="stat-item">
                                        <div class="stat-value">${data.estadisticas.asistenciaPromedio}%</div>
                                        <div class="stat-label">Asistencia</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="stat-value">${data.estadisticas.unidadesConDatos}</div>
                                        <div class="stat-label">Unidades</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="stat-value">${data.totalEstudiantes}</div>
                                        <div class="stat-label">Estudiantes</div>
                                    </div>
                                </div>
                            </div>
                        `;
                    }
                    break;
                    
                case 'analisis_rendimiento':
                    if (data.destacados) {
                        html += `
                            <div class="data-card">
                                <h4>🏆 Destacados</h4>
                                <div class="stats-grid">
                                    <div class="stat-item">
                                        <div class="stat-value">$${data.destacados.mejorBeneficio?.recaudado.toFixed(0) || 0}</div>
                                        <div class="stat-label">Mejor Beneficio</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="stat-value">${data.destacados.mejorPromedio?.promedioNotas || 'N/A'}</div>
                                        <div class="stat-label">Mejor Promedio</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="stat-value">${data.destacados.masEstudiantes?.estudiantes || 0}</div>
                                        <div class="stat-label">Más Estudiantes</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="stat-value">${data.destacados.mejorRetencion?.tasaRetencion || 0}%</div>
                                        <div class="stat-label">Mejor Retención</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="stat-value">$${data.destacados.mejorRentabilidad?.rentabilidad || 0}</div>
                                        <div class="stat-label">Rentabilidad/Est.</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="stat-value">${data.destacados.mejorAprobacion?.tasaAprobacion || 0}%</div>
                                        <div class="stat-label">Mejor Aprobación</div>
                                    </div>
                                </div>
                            </div>
                        `;
                        
                        if (data.globales) {
                            html += `
                                <div class="data-card">
                                    <h4>📊 Globales</h4>
                                    <div class="stats-grid">
                                        <div class="stat-item">
                                            <div class="stat-value">$${data.globales.totalRecaudado.toFixed(0)}</div>
                                            <div class="stat-label">Total Recaudado</div>
                                        </div>
                                        <div class="stat-item">
                                            <div class="stat-value">$${data.globales.totalPendiente.toFixed(0)}</div>
                                            <div class="stat-label">Total Pendiente</div>
                                        </div>
                                        <div class="stat-item">
                                            <div class="stat-value">${data.globales.totalEstudiantes}</div>
                                            <div class="stat-label">Total Estudiantes</div>
                                        </div>
                                        <div class="stat-item">
                                            <div class="stat-value">${data.globales.totalActivos}</div>
                                            <div class="stat-label">Activos</div>
                                        </div>
                                        <div class="stat-item">
                                            <div class="stat-value">${data.globales.promedioGlobal.toFixed(1)}</div>
                                            <div class="stat-label">Promedio Global</div>
                                        </div>
                                    </div>
                                </div>
                            `;
                        }
                    }
                    break;
            }
            
            html += '</div>';
            return html;
        } catch (error) {
            return '';
        }
    }

    setupDragAndDrop() {
        const { chatbotButton, chatbotHeader } = this.elements;
        
        let startX, startY, initialX, initialY;
        
        chatbotButton.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            
            this.isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            
            const rect = chatbotButton.getBoundingClientRect();
            initialX = rect.left;
            initialY = rect.top;
            
            chatbotButton.classList.add('dragging');
            e.preventDefault();
        });
        
        chatbotHeader.addEventListener('mousedown', (e) => {
            if (e.target.closest('.header-btn') || e.target.closest('.chatbot-close')) {
                return;
            }
            
            this.isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            
            const rect = this.elements.chatbotModal.getBoundingClientRect();
            initialX = rect.left;
            initialY = rect.top;
            e.preventDefault();
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!this.isDragging) return;
            
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            
            if (this.isOpen) {
                const newX = initialX + dx;
                const newY = initialY + dy;
                
                const maxX = window.innerWidth - this.elements.chatbotModal.offsetWidth;
                const maxY = window.innerHeight - 60;
                
                const clampedX = Math.max(0, Math.min(newX, maxX));
                const clampedY = Math.max(0, Math.min(newY, maxY));
                
                this.elements.chatbotModal.style.right = 'auto';
                this.elements.chatbotModal.style.bottom = 'auto';
                this.elements.chatbotModal.style.left = clampedX + 'px';
                this.elements.chatbotModal.style.top = clampedY + 'px';
            } else {
                const newX = initialX + dx;
                const newY = initialY + dy;
                
                const maxX = window.innerWidth - chatbotButton.offsetWidth;
                const maxY = window.innerHeight - chatbotButton.offsetHeight;
                
                const clampedX = Math.max(0, Math.min(newX, maxX));
                const clampedY = Math.max(0, Math.min(newY, maxY));
                
                this.updatePosition(clampedX, clampedY);
            }
        });
        
        document.addEventListener('mouseup', () => {
            if (this.isDragging) {
                this.isDragging = false;
                chatbotButton.classList.remove('dragging');
                this.savePosition();
            }
        });
    }

    updatePosition(x, y) {
        this.elements.chatbotContainer.style.left = x + 'px';
        this.elements.chatbotContainer.style.bottom = 'auto';
        this.elements.chatbotContainer.style.top = y + 'px';
        this.elements.chatbotContainer.style.right = 'auto';
    }

    savePosition() {
        try {
            const rect = this.elements.chatbotContainer.getBoundingClientRect();
            const position = {
                x: rect.left,
                y: rect.top,
                timestamp: Date.now()
            };
            localStorage.setItem('zeq_assistant_position', JSON.stringify(position));
        } catch (error) {
            console.error('Error guardando posición:', error);
        }
    }

    loadPosition() {
        try {
            const saved = localStorage.getItem('zeq_assistant_position');
            if (saved) {
                const position = JSON.parse(saved);
                
                const windowWidth = window.innerWidth;
                const windowHeight = window.innerHeight;
                
                if (position.x >= 0 && position.x <= windowWidth - 100 && 
                    position.y >= 0 && position.y <= windowHeight - 100) {
                    this.updatePosition(position.x, position.y);
                    return;
                }
            }
        } catch (error) {
            console.error('Error cargando posición:', error);
        }
        
        this.setDefaultPosition();
    }

    setDefaultPosition() {
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        
        const x = windowWidth - 100;
        const y = windowHeight - 100;
        
        this.updatePosition(x, y);
    }

    toggleChatbot() {
        if (this.isOpen) {
            this.closeChatbot();
        } else {
            this.openChatbot();
        }
    }

    openChatbot() {
        try {
            this.isOpen = true;
            this.elements.chatbotModal.classList.add('active');
            this.elements.chatbotButton.innerHTML = '<i class="fas fa-times"></i>';
            this.elements.chatbotButton.title = 'Cerrar Zeq';
            this.elements.chatInput.focus();
            this.scrollToBottom();
            
            if (!this.hasShownWelcome && this.conversationHistory.length === 0) {
                setTimeout(() => {
                    this.showWelcomeMessage();
                }, 300);
            }
        } catch (error) {
            console.error('Error abriendo chatbot:', error);
        }
    }

    closeChatbot() {
        try {
            this.isOpen = false;
            this.elements.chatbotModal.classList.remove('active');
            this.elements.chatbotButton.innerHTML = '<i class="fas fa-robot"></i>';
            this.elements.chatbotButton.title = 'Abrir Zeq Assistant';
            this.hideTypingIndicator();
        } catch (error) {
            console.error('Error cerrando chatbot:', error);
        }
    }

    showTypingIndicator() {
        try {
            this.elements.typingIndicator.classList.add('active');
            this.scrollToBottom();
        } catch (error) {
            console.error('Error mostrando indicador de escritura:', error);
        }
    }

    hideTypingIndicator() {
        try {
            this.elements.typingIndicator.classList.remove('active');
        } catch (error) {
            console.error('Error ocultando indicador de escritura:', error);
        }
    }

    scrollToBottom() {
        try {
            const { chatMessages } = this.elements;
            setTimeout(() => {
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 100);
        } catch (error) {
            console.error('Error desplazando al fondo:', error);
        }
    }

    async sendMessage() {
        try {
            const { chatInput, sendButton } = this.elements;
            const message = chatInput.value.trim();
            
            if (!message) return;
            
            if (this.currentProcessing) {
                this.currentProcessing.cancel = true;
                this.currentProcessing = null;
            }
            
            const originalValue = chatInput.value;
            chatInput.value = '';
            chatInput.disabled = true;
            sendButton.disabled = true;
            
            chatInput.style.height = 'auto';
            
            this.addMessage(originalValue, 'user');
            this.showTypingIndicator();
            
            const esRespuestaCertificado = this.isEsperandoRespuestaCertificado || this.isEsperandoOpcionFinal;
            
            if (esRespuestaCertificado) {
                const response = await this.analyzeAndRespond(originalValue);
                this.hideTypingIndicator();
                this.addMessage(response.text, 'bot', response.data);
            } else {
                const timeoutPromise = new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Timeout')), 30000)
                );
                
                try {
                    const response = await Promise.race([
                        this.analyzeAndRespond(originalValue),
                        timeoutPromise
                    ]);
                    
                    this.hideTypingIndicator();
                    this.addMessage(response.text, 'bot', response.data);
                    
                } catch (error) {
                    console.error('Error procesando mensaje:', error);
                    this.hideTypingIndicator();
                    
                    const errorMessage = error.message === 'Timeout' ?
                        `⏱️ **Tiempo de espera agotado**\n\nInténtalo de nuevo.` :
                        `❌ **Error**\n\n${error.message}`;
                    
                    this.addMessage(errorMessage, 'bot', { type: 'error' });
                }
            }
            
            chatInput.disabled = false;
            sendButton.disabled = false;
            chatInput.focus();
            
        } catch (error) {
            console.error('Error en sendMessage:', error);
            this.elements.chatInput.disabled = false;
            this.elements.sendButton.disabled = false;
            this.hideTypingIndicator();
        }
    }

    clearConversation() {
        // Preguntar confirmación
        if (confirm('¿Estás seguro de que quieres limpiar toda la conversación?')) {
            try {
                // Limpiar el contenedor de mensajes
                this.elements.chatMessages.innerHTML = '';
                
                // Vaciar el historial
                this.conversationHistory = [];
                
                // Guardar el historial vacío
                this.saveConversationHistory();
                
                // Restablecer el flag para que se muestre el mensaje de bienvenida al abrir
                this.hasShownWelcome = false;
                
                // Mostrar mensaje de confirmación
                this.showToast('Conversación limpiada', 'success', 3000);
                
                // Mostrar mensaje de bienvenida inmediatamente
                setTimeout(() => {
                    this.showWelcomeMessage();
                }, 300);
                
            } catch (error) {
                console.error('Error limpiando conversación:', error);
                this.showToast('Error al limpiar', 'error', 3000);
            }
        }
    }

    saveConversationHistory() {
        try {
            if (this.conversationHistory.length > 100) {
                this.conversationHistory = this.conversationHistory.slice(-100);
            }
            
            localStorage.setItem('zeq_conversation_history', JSON.stringify(this.conversationHistory));
        } catch (error) {
            console.error('Error guardando historial:', error);
        }
    }

    loadConversationHistory() {
        try {
            const saved = localStorage.getItem('zeq_conversation_history');
            if (saved) {
                this.conversationHistory = JSON.parse(saved) || [];
                
                const recentMessages = this.conversationHistory.slice(-20);
                recentMessages.forEach(msg => {
                    if (msg.sender === 'user' || msg.sender === 'bot') {
                        this.addMessage(msg.text, 'bot', msg.data);
                    }
                });
                
                if (this.conversationHistory.length > 0) {
                    this.hasShownWelcome = true;
                }
            }
        } catch (error) {
            console.error('Error cargando historial:', error);
            this.conversationHistory = [];
        }
    }

    decryptData(encryptedData) {
        try {
            if (typeof CryptoJS === 'undefined') {
                try {
                    return atob(encryptedData);
                } catch {
                    return encryptedData;
                }
            }
            
            const bytes = CryptoJS.AES.decrypt(encryptedData, "inventory-system-secure-key-2024");
            const decrypted = bytes.toString(CryptoJS.enc.Utf8);
            
            if (!decrypted) {
                return encryptedData;
            }
            
            return decrypted;
        } catch (error) {
            return encryptedData || '[]';
        }
    }

    encryptData(data) {
        if (typeof CryptoJS !== 'undefined') {
            return CryptoJS.AES.encrypt(data, "inventory-system-secure-key-2024").toString();
        }
        return data;
    }

    handleResize() {
        if (!this.isOpen) {
            const rect = this.elements.chatbotContainer.getBoundingClientRect();
            const windowWidth = window.innerWidth;
            const windowHeight = window.innerHeight;
            
            if (rect.left < 0 || rect.top < 0 || 
                rect.left > windowWidth - 50 || rect.top > windowHeight - 50) {
                this.setDefaultPosition();
            }
        }
    }

    getCertificadosDesdeStorage() {
        try {
            const encrypted = localStorage.getItem('inventory_certificados');
            if (encrypted) {
                const decrypted = this.decryptData(encrypted);
                return JSON.parse(decrypted) || [];
            }
        } catch (error) {
            console.error('Error obteniendo certificados:', error);
        }
        return [];
    }

    saveCertificadosToStorage(certificados) {
        try {
            localStorage.setItem('inventory_certificados', 
                this.encryptData(JSON.stringify(certificados)));
        } catch (error) {
            console.error('Error guardando certificados:', error);
        }
    }

    showToast(message, type = 'info', duration = 3000) {
        try {
            if (this.toastTimeout) {
                clearTimeout(this.toastTimeout);
                this.toastTimeout = null;
            }
            
            let toastContainer = document.getElementById('zeqToastContainer');
            if (!toastContainer) {
                toastContainer = document.createElement('div');
                toastContainer.id = 'zeqToastContainer';
                toastContainer.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 1000000;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                `;
                document.body.appendChild(toastContainer);
            }
            
            const toastId = 'toast-' + Date.now();
            const colors = {
                success: '#4CAF50',
                error: '#f44336',
                warning: '#ff9800',
                info: '#2196F3'
            };
            
            const toast = document.createElement('div');
            toast.id = toastId;
            toast.style.cssText = `
                background: ${colors[type] || colors.info};
                color: white;
                padding: 12px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                animation: slideInRight 0.3s ease;
                max-width: 350px;
                font-size: 14px;
                line-height: 1.4;
                display: flex;
                align-items: center;
                gap: 10px;
            `;
            
            const icons = {
                success: '✅',
                error: '❌',
                warning: '⚠️',
                info: 'ℹ️'
            };
            
            toast.innerHTML = `
                <span style="font-size: 16px;">${icons[type] || '💬'}</span>
                <span>${message}</span>
            `;
            
            toastContainer.appendChild(toast);
            
            this.toastTimeout = setTimeout(() => {
                const toastEl = document.getElementById(toastId);
                if (toastEl) {
                    toastEl.style.animation = 'slideOutRight 0.3s ease';
                    setTimeout(() => {
                        if (toastEl.parentNode) {
                            toastEl.parentNode.removeChild(toastEl);
                        }
                        this.toastTimeout = null;
                    }, 300);
                }
            }, duration);
            
            if (!document.getElementById('zeqToastAnimations')) {
                const style = document.createElement('style');
                style.id = 'zeqToastAnimations';
                style.textContent = `
                    @keyframes slideInRight {
                        from {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(0);
                            opacity: 1;
                        }
                    }
                    
                    @keyframes slideOutRight {
                        from {
                            transform: translateX(0);
                            opacity: 1;
                        }
                        to {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                    }
                `;
                document.head.appendChild(style);
            }
            
        } catch (error) {
            console.error('Error mostrando toast:', error);
        }
    }
}

function initializeZeq() {
    try {
        if (window.zeqAssistant) {
            return window.zeqAssistant;
        }
        
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                window.zeqAssistant = new ZeqAssistant();
            });
        } else {
            window.zeqAssistant = new ZeqAssistant();
        }
        
        window.ZeqAPI = {
            toggle: () => window.zeqAssistant?.toggleChatbot(),
            open: () => window.zeqAssistant?.openChatbot(),
            close: () => window.zeqAssistant?.closeChatbot(),
            sendMessage: (msg) => {
                if (window.zeqAssistant && msg) {
                    window.zeqAssistant.elements.chatInput.value = msg;
                    window.zeqAssistant.sendMessage();
                }
            },
            generarCertificadosCurso: (curso, plantilla) => {
                if (window.zeqAssistant) {
                    window.zeqAssistant.handleCertificadosPorCurso(
                        { curso, plantilla },
                        `hazme certificado del curso ${curso} usando la plantilla ${plantilla}`
                    );
                }
            },
            analizarRendimiento: () => {
                if (window.zeqAssistant) {
                    window.zeqAssistant.openChatbot();
                    setTimeout(() => {
                        window.zeqAssistant.elements.chatInput.value = "analizar rendimiento";
                        window.zeqAssistant.sendMessage();
                    }, 500);
                }
            }
        };
        
        return window.zeqAssistant;
    } catch (error) {
        console.error('Error inicializando Zeq Assistant:', error);
        return null;
    }
}

if (!window.ZEQ_DISABLE_AUTO_INIT) {
    initializeZeq();
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ZeqAssistant, initializeZeq };
}
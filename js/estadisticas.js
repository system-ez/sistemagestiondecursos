
// Registrar el plugin de datalabels
Chart.register(ChartDataLabels);
// Funciones para Estadísticas
function loadMetrics() {
    const cursos = getCursos();
    const estudiantes = getEstudiantes();
    const instructores = getInstructores();
    const pagos = getPagos();
    
    // Actualizar tarjetas de métricas
    document.getElementById('totalCursos').textContent = cursos.length;
    document.getElementById('totalEstudiantes').textContent = estudiantes.length;
    document.getElementById('totalProfesores').textContent = instructores.length;
    
    // Calcular ingresos totales (solo pagos completados)
    const ingresosTotales = pagos
        .filter(pago => pago.estado === 'pagado')
        .reduce((total, pago) => total + pago.monto, 0);
    
    document.getElementById('totalIngresos').textContent = `$${ingresosTotales.toFixed(2)}`;
}

// Función para detectar el tamaño de pantalla y ajustar configuraciones
function getResponsiveConfig() {
    const width = window.innerWidth;
    return {
        legendPosition: width < 768 ? 'bottom' : 'top',
        legendFontSize: width < 576 ? 10 : (width < 768 ? 11 : 12),
        datalabelFontSize: width < 576 ? 10 : (width < 768 ? 11 : 13),
        boxSize: width < 576 ? 12 : 15,
        showPercentage: width > 400,
        padding: width < 576 ? 15 : (width < 768 ? 20 : 30)
    };
}

// Función para renderizar la gráfica de distribución de estudiantes por curso
function renderDistribucionCursosChart() {
    const cursos = getCursos();
    const estudiantes = getEstudiantes();
    const responsive = getResponsiveConfig();
    
    const ctx = document.getElementById('distribucionCursosChart').getContext('2d');
    
    // Filtrar cursos que tienen al menos 1 estudiante
    const cursosConEstudiantes = [];
    const estudiantesPorCurso = [];
    
    cursos.forEach(curso => {
        const cantidad = estudiantes.filter(estudiante => estudiante.cursoId === curso.id).length;
        if (cantidad > 0) {
            // Acortar nombres largos para móviles
            let nombreCurso = curso.nombre;
            if (window.innerWidth < 576 && nombreCurso.length > 15) {
                nombreCurso = nombreCurso.substring(0, 12) + '...';
            }
            cursosConEstudiantes.push(nombreCurso);
            estudiantesPorCurso.push(cantidad);
        }
    });
    
    // Si no hay cursos con estudiantes, mostrar un mensaje
    if (cursosConEstudiantes.length === 0) {
        cursosConEstudiantes.push('Sin estudiantes');
        estudiantesPorCurso.push(1);
    }
    
    const colores = generarColoresOscuros(cursosConEstudiantes.length);
    
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: cursosConEstudiantes,
            datasets: [{
                data: estudiantesPorCurso,
                backgroundColor: colores,
                borderColor: colores.map(color => color),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            aspectRatio: window.innerWidth < 768 ? 1.2 : 1.5,
            layout: {
                padding: {
                    bottom: responsive.padding,
                    top: responsive.padding / 2
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    align: 'center',
                    labels: {
                        boxWidth: responsive.boxSize,
                        boxHeight: responsive.boxSize,
                        padding: responsive.padding / 2,
                        font: {
                            size: responsive.legendFontSize,
                            weight: 'bold'
                        },
                        color: '#333',
                        usePointStyle: false,
                        generateLabels: function(chart) {
                            const data = chart.data;
                            if (data.labels.length && data.datasets.length) {
                                return data.labels.map(function(label, i) {
                                    const meta = chart.getDatasetMeta(0);
                                    const style = meta.controller.getDataset().backgroundColor[i];
                                    const value = data.datasets[0].data[i];
                                    
                                    // Para móviles, mostrar solo el valor si es necesario
                                    let text = label;
                                    if (responsive.showPercentage) {
                                        text = `${label}: ${value}`;
                                    } else {
                                        text = label;
                                    }
                                    
                                    return {
                                        text: text,
                                        fillStyle: style,
                                        strokeStyle: style,
                                        lineWidth: 1,
                                        hidden: false,
                                        index: i
                                    };
                                });
                            }
                            return [];
                        }
                    }
                },
                datalabels: {
                    display: true,
                    color: '#fff',
                    font: {
                        weight: 'bold',
                        size: responsive.datalabelFontSize
                    },
                    formatter: (value) => {
                        return value > 0 ? value : '';
                    },
                    align: 'center',
                    anchor: 'center',
                    offset: 0,
                    backgroundColor: 'rgba(0,0,0,0.3)',
                    padding: {
                        top: 2,
                        bottom: 2,
                        left: 4,
                        right: 4
                    },
                    borderRadius: 3
                }
            }
        }
    });
}

// Función para renderizar la gráfica de estados de estudiantes
function renderEstadosEstudiantesChart() {
    const estudiantes = getEstudiantes();
    const responsive = getResponsiveConfig();
    
    const ctx = document.getElementById('estadosEstudiantesChart').getContext('2d');
    
    // Contar estudiantes activos e inactivos
    const activos = estudiantes.filter(est => est.activo).length;
    const inactivos = estudiantes.length - activos;
    const total = estudiantes.length;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Activos', 'Inactivos'],
            datasets: [{
                data: [activos, inactivos],
                backgroundColor: ['#2e59b3', '#c0392b'],
                borderColor: ['#2e59b3', '#c0392b'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            aspectRatio: window.innerWidth < 768 ? 1.2 : 1.5,
            layout: {
                padding: {
                    bottom: responsive.padding,
                    top: responsive.padding / 2
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    align: 'center',
                    labels: {
                        boxWidth: responsive.boxSize,
                        boxHeight: responsive.boxSize,
                        padding: responsive.padding / 2,
                        font: {
                            size: responsive.legendFontSize,
                            weight: 'bold'
                        },
                        color: '#333',
                        usePointStyle: false,
                        generateLabels: function(chart) {
                            const data = chart.data;
                            if (data.labels.length && data.datasets.length) {
                                return data.labels.map(function(label, i) {
                                    const meta = chart.getDatasetMeta(0);
                                    const style = meta.controller.getDataset().backgroundColor[i];
                                    const value = data.datasets[0].data[i];
                                    
                                    let text = label;
                                    if (responsive.showPercentage && total > 0) {
                                        const percentage = Math.round((value / total) * 100);
                                        text = `${label}: ${value} (${percentage}%)`;
                                    } else {
                                        text = `${label}: ${value}`;
                                    }
                                    
                                    return {
                                        text: text,
                                        fillStyle: style,
                                        strokeStyle: style,
                                        lineWidth: 1,
                                        hidden: false,
                                        index: i
                                    };
                                });
                            }
                            return [];
                        }
                    }
                },
                datalabels: {
                    display: true,
                    color: '#fff',
                    font: {
                        weight: 'bold',
                        size: responsive.datalabelFontSize
                    },
                    formatter: (value) => {
                        if (value === 0) return '';
                        if (responsive.showPercentage && total > 0) {
                            const percentage = Math.round((value / total) * 100);
                            return `${value} (${percentage}%)`;
                        }
                        return value.toString();
                    },
                    align: 'center',
                    anchor: 'center',
                    backgroundColor: 'rgba(0,0,0,0.3)',
                    padding: {
                        top: 2,
                        bottom: 2,
                        left: 4,
                        right: 4
                    },
                    borderRadius: 3
                }
            }
        }
    });
}

// Función para renderizar la gráfica de ingresos mensuales
function renderIngresosMensualesChart() {
    const pagos = getPagos();
    const responsive = getResponsiveConfig();
    
    const ctx = document.getElementById('ingresosMensualesChart').getContext('2d');
    
    // Obtener todos los años únicos de los pagos
    const years = [...new Set(pagos
        .filter(p => p.estado === 'pagado')
        .map(p => new Date(p.fechaPago).getFullYear())
    )].sort();
    
    // Obtener todos los meses posibles (abreviados para móviles)
    const monthNames = window.innerWidth < 576 
        ? ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
        : (window.innerWidth < 768 
            ? ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
            : ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']);
    
    // Preparar datos para la gráfica
    const datasets = [];
    const colors = ['#2e59b3', '#138d75', '#2c7b8c', '#b9770e', '#b03a2e', '#5d6d7e'];
    
    years.forEach((year, index) => { 
        const monthlyData = new Array(12).fill(0);
        
        pagos
            .filter(p => p.estado === 'pagado' && new Date(p.fechaPago).getFullYear() === year)
            .forEach(pago => {
                const month = new Date(pago.fechaPago).getMonth();
                monthlyData[month] += pago.monto;
            });
        
        datasets.push({
            label: year.toString(),
            data: monthlyData,
            backgroundColor: colors[index % colors.length],
            borderColor: colors[index % colors.length],
            borderWidth: 1,
            barPercentage: window.innerWidth < 576 ? 0.7 : 0.9,
            categoryPercentage: window.innerWidth < 576 ? 0.8 : 0.9
        });
    });
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthNames,
            datasets: datasets
        },
        options: {
            maintainAspectRatio: true,
            responsive: true,
            aspectRatio: window.innerWidth < 576 ? 1 : (window.innerWidth < 768 ? 1.3 : 1.8),
            layout: {
                padding: {
                    bottom: responsive.padding,
                    top: responsive.padding / 2,
                    left: window.innerWidth < 576 ? 5 : 10,
                    right: window.innerWidth < 576 ? 5 : 10
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            if (window.innerWidth < 576) {
                                return value >= 1000 ? '$' + (value/1000) + 'k' : '$' + value;
                            }
                            return '$' + value;
                        },
                        font: {
                            size: window.innerWidth < 576 ? 8 : (window.innerWidth < 768 ? 9 : 11)
                        },
                        maxTicksLimit: window.innerWidth < 576 ? 5 : 8
                    },
                    title: {
                        display: window.innerWidth > 576,
                        text: 'Monto ($)',
                        color: '#333',
                        font: {
                            size: window.innerWidth < 768 ? 10 : 12
                        }
                    },
                    grid: {
                        color: '#ddd'
                    }
                },
                x: {
                    ticks: {
                        maxRotation: window.innerWidth < 576 ? 45 : 0,
                        minRotation: window.innerWidth < 576 ? 45 : 0,
                        font: {
                            size: window.innerWidth < 576 ? 8 : (window.innerWidth < 768 ? 9 : 11)
                        }
                    },
                    title: {
                        display: window.innerWidth > 576,
                        text: 'Meses',
                        color: '#333',
                        font: {
                            size: window.innerWidth < 768 ? 10 : 12
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    position: responsive.legendPosition,
                    align: 'center',
                    labels: {
                        boxWidth: responsive.boxSize,
                        boxHeight: responsive.boxSize,
                        padding: responsive.padding / 2,
                        font: {
                            size: responsive.legendFontSize,
                            weight: 'bold'
                        },
                        color: '#333',
                        usePointStyle: false
                    }
                },
                tooltip: {
                    enabled: window.innerWidth > 400,
                    callbacks: {
                        label: function(context) {
                            const datasetLabel = context.dataset.label || '';
                            const value = context.raw || 0;
                            return `${datasetLabel}: $${value}`;
                        }
                    }
                },
                datalabels: {
                    display: window.innerWidth > 400,
                    color: '#000',
                    font: {
                        weight: 'bold',
                        size: window.innerWidth < 576 ? 8 : (window.innerWidth < 768 ? 9 : 10)
                    },
                    formatter: (value) => {
                        if (value === 0) return '';
                        if (window.innerWidth < 576) {
                            return value >= 1000 ? '$' + (value/1000) + 'k' : '$' + value;
                        }
                        return '$' + value;
                    },
                    align: window.innerWidth < 576 ? 'top' : 'top',
                    anchor: 'end',
                    offset: window.innerWidth < 576 ? 2 : 5,
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    padding: {
                        top: 1,
                        bottom: 1,
                        left: 2,
                        right: 2
                    },
                    borderRadius: 2
                }
            }
        }
    });
}

// Función para renderizar la gráfica de estado de pagos
function renderEstadoPagosChart() {
    const pagos = getPagos();
    const responsive = getResponsiveConfig();
    
    const ctx = document.getElementById('estadoPagosChart').getContext('2d');
    
    // Contar pagos por estado
    const pagados = pagos.filter(p => p.estado === 'pagado').length;
    const pendientes = pagos.filter(p => p.estado === 'pendiente').length;
    const total = pagados + pendientes;
    
    // Solo mostrar si hay datos
    const datos = [];
    const etiquetas = [];
    const colores = [];
    
    if (pagados > 0) {
        etiquetas.push(window.innerWidth < 576 ? 'Pag' : 'Pagados');
        datos.push(pagados);
        colores.push('#138d75');
    }
    
    if (pendientes > 0) {
        etiquetas.push(window.innerWidth < 576 ? 'Pend' : 'Pendientes');
        datos.push(pendientes);
        colores.push('#b9770e');
    }
    
    // Si no hay datos, mostrar un valor por defecto
    if (datos.length === 0) {
        etiquetas.push('Sin datos');
        datos.push(1);
        colores.push('#95a5a6');
    }
    
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: etiquetas,
            datasets: [{
                data: datos,
                backgroundColor: colores,
                borderColor: colores,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            aspectRatio: window.innerWidth < 768 ? 1.2 : 1.5,
            layout: {
                padding: {
                    bottom: responsive.padding,
                    top: responsive.padding / 2
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    align: 'center',
                    labels: {
                        boxWidth: responsive.boxSize,
                        boxHeight: responsive.boxSize,
                        padding: responsive.padding / 2,
                        font: {
                            size: responsive.legendFontSize,
                            weight: 'bold'
                        },
                        color: '#333',
                        usePointStyle: false,
                        generateLabels: function(chart) {
                            const data = chart.data;
                            if (data.labels.length && data.datasets.length) {
                                return data.labels.map(function(label, i) {
                                    const meta = chart.getDatasetMeta(0);
                                    const style = meta.controller.getDataset().backgroundColor[i];
                                    const value = data.datasets[0].data[i];
                                    
                                    if (label === 'Sin datos') {
                                        return {
                                            text: 'Sin pagos',
                                            fillStyle: style,
                                            strokeStyle: style,
                                            lineWidth: 1,
                                            hidden: false,
                                            index: i
                                        };
                                    }
                                    
                                    let text = label;
                                    if (responsive.showPercentage && total > 0) {
                                        const percentage = Math.round((value / total) * 100);
                                        text = window.innerWidth < 576 
                                            ? `${label}: ${percentage}%`
                                            : `${label}: ${value} (${percentage}%)`;
                                    } else {
                                        text = `${label}: ${value}`;
                                    }
                                    
                                    return {
                                        text: text,
                                        fillStyle: style,
                                        strokeStyle: style,
                                        lineWidth: 1,
                                        hidden: false,
                                        index: i
                                    };
                                });
                            }
                            return [];
                        }
                    }
                },
                datalabels: {
                    display: true,
                    color: '#fff',
                    font: {
                        weight: 'bold',
                        size: responsive.datalabelFontSize
                    },
                    formatter: (value, context) => {
                        if (etiquetas[context.dataIndex] === 'Sin datos') return '';
                        if (responsive.showPercentage && total > 0) {
                            const percentage = Math.round((value / total) * 100);
                            return window.innerWidth < 576 ? `${percentage}%` : `${value} (${percentage}%)`;
                        }
                        return value.toString();
                    },
                    align: 'center',
                    anchor: 'center',
                    backgroundColor: 'rgba(0,0,0,0.3)',
                    padding: {
                        top: 2,
                        bottom: 2,
                        left: 4,
                        right: 4
                    },
                    borderRadius: 3
                }
            }
        }
    });
}

// Función para renderizar la gráfica de estado de profesores
function renderEstadoProfesoresChart() {
    const instructores = getInstructores();
    const responsive = getResponsiveConfig();
    
    const ctx = document.getElementById('estadoProfesoresChart').getContext('2d');
    
    // Contar profesores por estado
    const activos = instructores.filter(i => i.estado === 'activo').length;
    const vacaciones = instructores.filter(i => i.estado === 'vacaciones').length;
    const total = activos + vacaciones;
    
    // Solo mostrar si hay datos
    const datos = [];
    const etiquetas = [];
    const colores = [];
    
    if (activos > 0) {
        etiquetas.push(window.innerWidth < 576 ? 'Act' : 'Activos');
        datos.push(activos);
        colores.push('#138d75');
    }
    
    if (vacaciones > 0) {
        etiquetas.push(window.innerWidth < 576 ? 'Vac' : 'Vacaciones');
        datos.push(vacaciones);
        colores.push('#b9770e');
    }
    
    // Si no hay datos, mostrar un valor por defecto
    if (datos.length === 0) {
        etiquetas.push('Sin instr');
        datos.push(1);
        colores.push('#95a5a6');
    }
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: etiquetas,
            datasets: [{
                data: datos,
                backgroundColor: colores,
                borderColor: colores,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            aspectRatio: window.innerWidth < 768 ? 1.2 : 1.5,
            layout: {
                padding: {
                    bottom: responsive.padding,
                    top: responsive.padding / 2
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    align: 'center',
                    labels: {
                        boxWidth: responsive.boxSize,
                        boxHeight: responsive.boxSize,
                        padding: responsive.padding / 2,
                        font: {
                            size: responsive.legendFontSize,
                            weight: 'bold'
                        },
                        color: '#333',
                        usePointStyle: false,
                        generateLabels: function(chart) {
                            const data = chart.data;
                            if (data.labels.length && data.datasets.length) {
                                return data.labels.map(function(label, i) {
                                    const meta = chart.getDatasetMeta(0);
                                    const style = meta.controller.getDataset().backgroundColor[i];
                                    const value = data.datasets[0].data[i];
                                    
                                    if (label === 'Sin instr') {
                                        return {
                                            text: 'Sin instructores',
                                            fillStyle: style,
                                            strokeStyle: style,
                                            lineWidth: 1,
                                            hidden: false,
                                            index: i
                                        };
                                    }
                                    
                                    let text = label;
                                    if (responsive.showPercentage && total > 0) {
                                        const percentage = Math.round((value / total) * 100);
                                        text = window.innerWidth < 576 
                                            ? `${label}: ${percentage}%`
                                            : `${label}: ${value} (${percentage}%)`;
                                    } else {
                                        text = `${label}: ${value}`;
                                    }
                                    
                                    return {
                                        text: text,
                                        fillStyle: style,
                                        strokeStyle: style,
                                        lineWidth: 1,
                                        hidden: false,
                                        index: i
                                    };
                                });
                            }
                            return [];
                        }
                    }
                },
                tooltip: {
                    enabled: window.innerWidth > 400,
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                },
                datalabels: {
                    display: true,
                    color: '#fff',
                    font: {
                        weight: 'bold',
                        size: responsive.datalabelFontSize
                    },
                    formatter: (value, context) => {
                        if (etiquetas[context.dataIndex] === 'Sin instr') return '';
                        if (responsive.showPercentage && total > 0) {
                            const percentage = Math.round((value / total) * 100);
                            return window.innerWidth < 576 ? `${percentage}%` : `${value} (${percentage}%)`;
                        }
                        return value.toString();
                    },
                    align: 'center',
                    anchor: 'center',
                    backgroundColor: 'rgba(0,0,0,0.3)',
                    padding: {
                        top: 2,
                        bottom: 2,
                        left: 4,
                        right: 4
                    },
                    borderRadius: 3
                }
            }
        }
    });
}

// Función para renderizar la gráfica de inasistencias mensuales
function renderInasistenciasMensualesChart() {
    const inasistencias = getInasistencias();
    const responsive = getResponsiveConfig();
    
    const ctx = document.getElementById('inasistenciasMensualesChart').getContext('2d');
    
    // Obtener todos los años únicos de las inasistencias
    const years = [...new Set(inasistencias
        .map(i => new Date(i.fecha).getFullYear())
    )].sort();
    
    // Si no hay inasistencias, mostrar un mensaje
    if (years.length === 0) {
        years.push(new Date().getFullYear());
    }
    
    // Obtener todos los meses posibles (abreviados para móviles)
    const monthNames = window.innerWidth < 576 
        ? ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
        : (window.innerWidth < 768 
            ? ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
            : ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']);
    
    // Preparar datos para la gráfica
    const datasets = [];
    const colors = ['#2e59b3', '#138d75', '#2c7b8c', '#b9770e', '#b03a2e', '#5d6d7e'];
    
    years.forEach((year, index) => { 
        const monthlyData = new Array(12).fill(0);
        
        inasistencias
            .filter(i => new Date(i.fecha).getFullYear() === year)
            .forEach(inasistencia => {
                const month = new Date(inasistencia.fecha).getMonth();
                monthlyData[month]++;
            });
        
        datasets.push({
            label: year.toString(),
            data: monthlyData,
            backgroundColor: colors[index % colors.length],
            borderColor: colors[index % colors.length],
            borderWidth: 1,
            barPercentage: window.innerWidth < 576 ? 0.7 : 0.9,
            categoryPercentage: window.innerWidth < 576 ? 0.8 : 0.9
        });
    });
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthNames,
            datasets: datasets
        },
        options: {
            maintainAspectRatio: true,
            responsive: true,
            aspectRatio: window.innerWidth < 576 ? 1 : (window.innerWidth < 768 ? 1.3 : 1.8),
            layout: {
                padding: {
                    bottom: responsive.padding,
                    top: responsive.padding / 2,
                    left: window.innerWidth < 576 ? 5 : 10,
                    right: window.innerWidth < 576 ? 5 : 10
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: window.innerWidth < 576 ? 1 : null,
                        font: {
                            size: window.innerWidth < 576 ? 8 : (window.innerWidth < 768 ? 9 : 11)
                        },
                        maxTicksLimit: window.innerWidth < 576 ? 5 : 8
                    },
                    title: {
                        display: window.innerWidth > 576,
                        text: 'N° de Inasistencias',
                        color: '#333',
                        font: {
                            size: window.innerWidth < 768 ? 10 : 12
                        }
                    },
                    grid: {
                        color: '#ddd'
                    }
                },
                x: {
                    ticks: {
                        maxRotation: window.innerWidth < 576 ? 45 : 0,
                        minRotation: window.innerWidth < 576 ? 45 : 0,
                        font: {
                            size: window.innerWidth < 576 ? 8 : (window.innerWidth < 768 ? 9 : 11)
                        }
                    },
                    title: {
                        display: window.innerWidth > 576,
                        text: 'Meses',
                        color: '#333',
                        font: {
                            size: window.innerWidth < 768 ? 10 : 12
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    position: responsive.legendPosition,
                    align: 'center',
                    labels: {
                        boxWidth: responsive.boxSize,
                        boxHeight: responsive.boxSize,
                        padding: responsive.padding / 2,
                        font: {
                            size: responsive.legendFontSize,
                            weight: 'bold'
                        },
                        color: '#333',
                        usePointStyle: false
                    }
                },
                datalabels: {
                    display: window.innerWidth > 400,
                    color: '#000',
                    font: {
                        weight: 'bold',
                        size: window.innerWidth < 576 ? 8 : (window.innerWidth < 768 ? 9 : 10)
                    },
                    formatter: (value) => {
                        return value > 0 ? value : '';
                    },
                    align: window.innerWidth < 576 ? 'top' : 'top',
                    anchor: 'end',
                    offset: window.innerWidth < 576 ? 2 : 5,
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    padding: {
                        top: 1,
                        bottom: 1,
                        left: 2,
                        right: 2
                    },
                    borderRadius: 2
                }
            }
        }
    });
}

// Función auxiliar para generar colores más oscuros
function generarColoresOscuros(cantidad) {
    const coloresBase = [
        '#2e59b3', '#138d75', '#2c7b8c', '#b9770e', '#b03a2e', '#5d6d7e',
        '#6f42c1', '#1e5f5c', '#a5690e', '#7b4d3b', '#1b4f6b', '#7d3c1b'
    ];
    
    const colores = [];
    for (let i = 0; i < cantidad; i++) {
        colores.push(coloresBase[i % coloresBase.length]);
    }
    return colores;
}

// Función para re-renderizar todas las gráficas cuando cambia el tamaño de la ventana
function initResponsiveCharts() {
    // Renderizar todas las gráficas
    renderDistribucionCursosChart();
    renderEstadosEstudiantesChart();
    renderIngresosMensualesChart();
    renderEstadoPagosChart();
    renderEstadoProfesoresChart();
    renderInasistenciasMensualesChart();
    
    // Agregar event listener para redimensionamiento
    let resizeTimeout;
    window.addEventListener('resize', function() {
        // Debounce para evitar múltiples renderizados
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(function() {
            // Destruir gráficas existentes (opcional, Chart.js maneja el redimensionamiento automáticamente)
            // Pero podemos forzar un re-renderizado para mejor adaptación
            initResponsiveCharts();
        }, 250);
    });
}

// Llamar a la función cuando el documento esté listo
document.addEventListener('DOMContentLoaded', function() {
    initResponsiveCharts();
});
// Configuración y estado de la aplicación - CORREGIDO
const appConfig = {
    tasaEstacion: 0.02,
    tasaEstacionPremium: 0.01,
    apiBase: 'https://www.albion-online-data.com/api/v2/stats/prices/',
    renderBase: 'https://render.albiononline.com/v1/item/',
    itemsJsonPath: '../DATA/items.json'
};

let estadoApp = {
    itemSeleccionado: null,
    preciosMercado: {},
    baseDeDatos: null,
    todosLosItems: []
};

document.addEventListener('DOMContentLoaded', function() {
    inicializarAplicacion();
});

async function inicializarAplicacion() {
    await cargarBaseDeDatos();
    inicializarBuscadoresCombo();
    inicializarEventos();
    
    if (window.location.pathname.includes('items.html')) {
        cargarInterfazItems();
    }
}

async function cargarBaseDeDatos() {
    try {
        const respuesta = await fetch(appConfig.itemsJsonPath);
        if (!respuesta.ok) throw new Error('No se pudo cargar items.json');
        
        estadoApp.baseDeDatos = await respuesta.json();
        console.log('Base de datos cargada:', estadoApp.baseDeDatos);
        
        estadoApp.todosLosItems = [
            ...(estadoApp.baseDeDatos.itemsCrafteo || []),
            ...(estadoApp.baseDeDatos.materialesRefinacion || [])
        ];
    } catch (error) {
        console.error('Error cargando la base de datos:', error);
        estadoApp.baseDeDatos = { itemsCrafteo: [], materialesRefinacion: [] };
        estadoApp.todosLosItems = [];
    }
}

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', function() {
    inicializarAplicacion();
});

async function inicializarAplicacion() {
    await cargarBaseDeDatos();
    inicializarBuscadoresCombo();
    inicializarEventos();
    
    if (window.location.pathname.includes('items.html')) {
        cargarInterfazItems();
    }
}

// Función para cargar la base de datos desde el JSON
async function cargarBaseDeDatos() {
    try {
        const respuesta = await fetch(appConfig.itemsJsonPath);
        if (!respuesta.ok) {
            throw new Error('No se pudo cargar items.json');
        }
        estadoApp.baseDeDatos = await respuesta.json();
        console.log('Base de datos cargada:', estadoApp.baseDeDatos);
        
        // Combinar todos los items para la página de consulta
        estadoApp.todosLosItems = [
            ...(estadoApp.baseDeDatos.itemsCrafteo || []),
            ...(estadoApp.baseDeDatos.materialesRefinacion || [])
        ];
    } catch (error) {
        console.error('Error cargando la base de datos:', error);
        estadoApp.baseDeDatos = {
            itemsCrafteo: [],
            materialesRefinacion: []
        };
        estadoApp.todosLosItems = [];
    }
}

// Sistema de buscadores combo unificados
function inicializarBuscadoresCombo() {
    const buscadorItem = document.getElementById('buscador-item');
    const buscadorMaterial = document.getElementById('buscador-material');
    const buscadorItems = document.getElementById('buscador-items');

    // Buscador de crafteo
    if (buscadorItem) {
        const opcionesContainer = document.getElementById('opciones-item');
        
        buscadorItem.addEventListener('focus', () => {
            mostrarTodasLasOpciones('itemsCrafteo', opcionesContainer, (item) => {
                seleccionarItem(item);
                buscadorItem.value = item.nombre;
                opcionesContainer.classList.add('hidden');
            });
        });

        buscadorItem.addEventListener('input', (e) => {
            const termino = e.target.value;
            if (termino.length >= 1) {
                mostrarOpciones(termino, 'itemsCrafteo', opcionesContainer, (item) => {
                    seleccionarItem(item);
                    buscadorItem.value = item.nombre;
                    opcionesContainer.classList.add('hidden');
                });
            } else {
                opcionesContainer.classList.add('hidden');
            }
        });

        document.addEventListener('click', (e) => {
            if (!buscadorItem.contains(e.target) && !opcionesContainer.contains(e.target)) {
                opcionesContainer.classList.add('hidden');
            }
        });
    }

    // Buscador de refinación
    if (buscadorMaterial) {
        const opcionesContainer = document.getElementById('opciones-material');
        
        buscadorMaterial.addEventListener('focus', () => {
            mostrarTodasLasOpciones('materialesRefinacion', opcionesContainer, (item) => {
                seleccionarMaterial(item);
                buscadorMaterial.value = item.nombre;
                opcionesContainer.classList.add('hidden');
            });
        });

        buscadorMaterial.addEventListener('input', (e) => {
            const termino = e.target.value;
            if (termino.length >= 1) {
                mostrarOpciones(termino, 'materialesRefinacion', opcionesContainer, (item) => {
                    seleccionarMaterial(item);
                    buscadorMaterial.value = item.nombre;
                    opcionesContainer.classList.add('hidden');
                });
            } else {
                opcionesContainer.classList.add('hidden');
            }
        });

        document.addEventListener('click', (e) => {
            if (!buscadorMaterial.contains(e.target) && !opcionesContainer.contains(e.target)) {
                opcionesContainer.classList.add('hidden');
            }
        });
    }

    if (buscadorItems) {
        buscadorItems.addEventListener('input', filtrarItems);
    }
}

function mostrarOpciones(termino, tipoItems, contenedor, callbackSeleccion) {
    if (!estadoApp.baseDeDatos || !estadoApp.baseDeDatos[tipoItems]) return;

    const terminoLower = termino.toLowerCase();
    const resultados = estadoApp.baseDeDatos[tipoItems].filter(item => 
        item.nombre.toLowerCase().includes(terminoLower) || 
        item.id.toLowerCase().includes(terminoLower)
    ).slice(0, 10);

    mostrarResultadosEnContenedor(resultados, contenedor, callbackSeleccion);
}

function mostrarTodasLasOpciones(tipoItems, contenedor, callbackSeleccion) {
    if (!estadoApp.baseDeDatos || !estadoApp.baseDeDatos[tipoItems]) return;

    const resultados = estadoApp.baseDeDatos[tipoItems].slice(0, 15);
    mostrarResultadosEnContenedor(resultados, contenedor, callbackSeleccion);
}

function mostrarResultadosEnContenedor(resultados, contenedor, callbackSeleccion) {
    contenedor.innerHTML = '';
    
    if (resultados.length === 0) {
        contenedor.classList.add('hidden');
        return;
    }

    resultados.forEach(item => {
        const elemento = document.createElement('div');
        elemento.className = 'opcion-item';
        
        let detalles = `${item.categoria} - T${item.tier}`;
        if (item.encantamiento > 0) {
            detalles += `.${item.encantamiento}`;
        }
        
        elemento.innerHTML = `
            <img src="${appConfig.renderBase}${item.id}.png" alt="${item.nombre}" onerror="this.style.display='none'">
            <div class="info">
                <div class="nombre">${item.nombre}</div>
                <div class="detalles">${detalles}</div>
            </div>
        `;
        elemento.addEventListener('click', () => callbackSeleccion(item));
        contenedor.appendChild(elemento);
    });

    contenedor.classList.remove('hidden');
}

function inicializarEventos() {
    const controles = [
        'ciudad', 'premium', 'devolucion', 'usar-foco',
        'ciudad-refinacion', 'premium-refinacion', 'especializacion'
    ];

    controles.forEach(controlId => {
        const elemento = document.getElementById(controlId);
        if (elemento) {
            elemento.addEventListener('change', recalcularTodo);
            elemento.addEventListener('input', recalcularTodo);
        }
    });

    const sliderDevolucion = document.getElementById('devolucion');
    if (sliderDevolucion) {
        sliderDevolucion.addEventListener('input', function() {
            document.getElementById('devolucion-value').textContent = this.value + '%';
            recalcularTodo();
        });
    }

    const btnLimpiarFiltros = document.getElementById('limpiar-filtros');
    if (btnLimpiarFiltros) {
        btnLimpiarFiltros.addEventListener('click', limpiarFiltros);
    }
}

// Funciones para la página de items
function cargarInterfazItems() {
    if (!estadoApp.todosLosItems.length) return;

    inicializarFiltros();
    renderizarItems(estadoApp.todosLosItems);
}

function inicializarFiltros() {
    const categorias = [...new Set(estadoApp.todosLosItems.map(item => item.categoria))];
    const filtroCategorias = document.getElementById('filtro-categorias');
    
    if (filtroCategorias) {
        categorias.forEach(categoria => {
            const option = document.createElement('label');
            option.className = 'filter-option';
            option.innerHTML = `
                <input type="checkbox" value="${categoria}">
                <span>${categoria}</span>
            `;
            filtroCategorias.appendChild(option);
        });

        filtroCategorias.querySelectorAll('input').forEach(checkbox => {
            checkbox.addEventListener('change', filtrarItems);
        });
    }

    const tiers = [...new Set(estadoApp.todosLosItems.map(item => item.tier))].sort();
    const filtroTiers = document.getElementById('filtro-tiers');
    
    if (filtroTiers) {
        tiers.forEach(tier => {
            const option = document.createElement('label');
            option.className = 'filter-option';
            option.innerHTML = `
                <input type="checkbox" value="${tier}">
                <span>Tier ${tier}</span>
            `;
            filtroTiers.appendChild(option);
        });

        filtroTiers.querySelectorAll('input').forEach(checkbox => {
            checkbox.addEventListener('change', filtrarItems);
        });
    }

    const tipos = [...new Set(estadoApp.todosLosItems.map(item => item.tipo))];
    const filtroTipos = document.getElementById('filtro-tipos');
    
    if (filtroTipos) {
        tipos.forEach(tipo => {
            const option = document.createElement('label');
            option.className = 'filter-option';
            option.innerHTML = `
                <input type="checkbox" value="${tipo}">
                <span>${tipo}</span>
            `;
            filtroTipos.appendChild(option);
        });

        filtroTipos.querySelectorAll('input').forEach(checkbox => {
            checkbox.addEventListener('change', filtrarItems);
        });
    }
}

function filtrarItems() {
    const terminoBusqueda = document.getElementById('buscador-items')?.value.toLowerCase() || '';
    
    const categoriasActivas = Array.from(document.querySelectorAll('#filtro-categorias input:checked')).map(cb => cb.value);
    const tiersActivos = Array.from(document.querySelectorAll('#filtro-tiers input:checked')).map(cb => parseInt(cb.value));
    const tiposActivos = Array.from(document.querySelectorAll('#filtro-tipos input:checked')).map(cb => cb.value);
    
    let itemsFiltrados = estadoApp.todosLosItems.filter(item => {
        const coincideBusqueda = item.nombre.toLowerCase().includes(terminoBusqueda) || 
                               item.id.toLowerCase().includes(terminoBusqueda);
        const coincideCategoria = categoriasActivas.length === 0 || categoriasActivas.includes(item.categoria);
        const coincideTier = tiersActivos.length === 0 || tiersActivos.includes(item.tier);
        const coincideTipo = tiposActivos.length === 0 || tiposActivos.includes(item.tipo);
        
        return coincideBusqueda && coincideCategoria && coincideTier && coincideTipo;
    });
    
    renderizarItems(itemsFiltrados);
}

function limpiarFiltros() {
    document.querySelectorAll('#filtro-categorias input, #filtro-tiers input, #filtro-tipos input').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    const buscador = document.getElementById('buscador-items');
    if (buscador) buscador.value = '';
    
    renderizarItems(estadoApp.todosLosItems);
}

function renderizarItems(items) {
    const grid = document.getElementById('grid-items');
    const contador = document.getElementById('contador-items');
    const sinResultados = document.getElementById('sin-resultados');
    
    if (!grid || !contador || !sinResultados) return;
    
    contador.textContent = items.length;
    
    if (items.length === 0) {
        grid.innerHTML = '';
        sinResultados.classList.remove('hidden');
        return;
    }
    
    sinResultados.classList.add('hidden');
    grid.innerHTML = '';
    
    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'item-card';
        
        let badges = `<div class="category-badge">${item.categoria}</div>`;
        badges += `<div class="tier-badge">T${item.tier}</div>`;
        if (item.encantamiento > 0) {
            badges += `<div class="encantamiento-badge">.${item.encantamiento}</div>`;
        }
        
        card.innerHTML = `
            <img src="${appConfig.renderBase}${item.id}.png" alt="${item.nombre}" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTAiIGZpbGw9IiNmZmNkZTAiLz4KPHN2ZyB4PSIxMiIgeT0iMTIiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZjllYmIiIHN0cm9rZS13aWR0aD0iMiI+CjxwYXRoIGQ9Ik0xNCAxMUw4IDE3TTggMTFMMTQgMTciLz4KPC9zdmc+Cjwvc3ZnPgo='">
            <h3>${item.nombre}</h3>
            ${badges}
            <div class="item-id">${item.id}</div>
        `;
        
        card.addEventListener('click', () => copiarID(item.id));
        grid.appendChild(card);
    });
}

function copiarID(id) {
    navigator.clipboard.writeText(id).then(() => {
        mostrarNotificacion('¡ID copiado al portapapeles!');
    }).catch(err => {
        console.error('Error al copiar: ', err);
        const textArea = document.createElement('textarea');
        textArea.value = id;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        mostrarNotificacion('¡ID copiado al portapapeles!');
    });
}

function mostrarNotificacion(mensaje) {
    const notification = document.getElementById('copy-notification');
    if (notification) {
        notification.textContent = mensaje;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 2000);
    }
}

// Funciones principales de crafteo y refinación
async function seleccionarItem(item) {
    estadoApp.itemSeleccionado = item;
    
    document.getElementById('item-imagen').src = `${appConfig.renderBase}${item.id}.png`;
    document.getElementById('item-nombre').textContent = item.nombre;
    
    let categoriaTexto = `${item.categoria} - T${item.tier}`;
    if (item.encantamiento > 0) {
        categoriaTexto += `.${item.encantamiento}`;
    }
    document.getElementById('item-categoria').textContent = categoriaTexto;
    
    document.getElementById('resultados').classList.remove('hidden');
    
    await cargarPreciosItem(item);
    await cargarPreciosMateriales(item.materiales);
    recalcularTodo();
}

async function seleccionarMaterial(material) {
    estadoApp.itemSeleccionado = material;
    
    document.getElementById('material-imagen').src = `${appConfig.renderBase}${material.id}.png`;
    document.getElementById('material-nombre').textContent = material.nombre;
    document.getElementById('material-tier').textContent = `Tier ${material.tier} - ${material.tipo}`;
    
    document.getElementById('resultados-refinacion').classList.remove('hidden');
    
    await cargarPreciosRefinacion(material);
    recalcularRefinacion();
}

async function cargarPreciosItem(item) {
    try {
        const respuesta = await fetch(`${appConfig.apiBase}${item.id}?locations=Caerleon,Lymhurst,Bridgewatch,Fort%20Sterling,Martlock,Thetford`);
        const datos = await respuesta.json();
        
        if (datos && datos.length > 0) {
            estadoApp.preciosMercado[item.id] = datos;
            actualizarPreciosMercado(item.id);
        } else {
            // Si no hay datos, establecer precio por defecto
            estadoApp.preciosMercado[item.id] = [{ sell_price_min: 1000, buy_price_max: 800 }];
            actualizarPreciosMercado(item.id);
        }
    } catch (error) {
        console.error('Error cargando precios del item:', error);
        estadoApp.preciosMercado[item.id] = [{ sell_price_min: 1000, buy_price_max: 800 }];
        actualizarPreciosMercado(item.id);
    }
}

async function cargarPreciosMateriales(materiales) {
    const idsMateriales = materiales.map(m => m.id).join(',');
    
    try {
        const respuesta = await fetch(`${appConfig.apiBase}${idsMateriales}?locations=Caerleon,Lymhurst,Bridgewatch,Fort%20Sterling,Martlock,Thetford`);
        const datos = await respuesta.json();
        
        if (datos && datos.length > 0) {
            datos.forEach(precio => {
                estadoApp.preciosMercado[precio.item_id] = estadoApp.preciosMercado[precio.item_id] || [];
                estadoApp.preciosMercado[precio.item_id].push(precio);
            });
        } else {
            // Establecer precios por defecto para materiales sin datos
            materiales.forEach(material => {
                if (!estadoApp.preciosMercado[material.id]) {
                    estadoApp.preciosMercado[material.id] = [{ sell_price_min: 100, buy_price_max: 80 }];
                }
            });
        }
    } catch (error) {
        console.error('Error cargando precios de materiales:', error);
        // Establecer precios por defecto en caso de error
        materiales.forEach(material => {
            if (!estadoApp.preciosMercado[material.id]) {
                estadoApp.preciosMercado[material.id] = [{ sell_price_min: 100, buy_price_max: 80 }];
            }
        });
    }
}

async function cargarPreciosRefinacion(material) {
    try {
        const [precioSalida, precioEntrada] = await Promise.all([
            fetch(`${appConfig.apiBase}${material.id}?locations=Caerleon,Lymhurst,Bridgewatch,Fort%20Sterling,Martlock,Thetford`).then(r => r.json()),
            fetch(`${appConfig.apiBase}${material.entrada.id}?locations=Caerleon,Lymhurst,Bridgewatch,Fort%20Sterling,Martlock,Thetford`).then(r => r.json())
        ]);

        if (precioSalida && precioSalida.length > 0) {
            estadoApp.preciosMercado[material.id] = precioSalida;
        } else {
            estadoApp.preciosMercado[material.id] = [{ sell_price_min: 300, buy_price_max: 250 }];
        }
        
        if (precioEntrada && precioEntrada.length > 0) {
            estadoApp.preciosMercado[material.entrada.id] = precioEntrada;
        } else {
            estadoApp.preciosMercado[material.entrada.id] = [{ sell_price_min: 100, buy_price_max: 80 }];
        }
        
        // Actualizar precios en la interfaz
        actualizarPreciosRefinacionMercado(material);
        
    } catch (error) {
        console.error('Error cargando precios de refinación:', error);
        estadoApp.preciosMercado[material.id] = [{ sell_price_min: 300, buy_price_max: 250 }];
        estadoApp.preciosMercado[material.entrada.id] = [{ sell_price_min: 100, buy_price_max: 80 }];
        actualizarPreciosRefinacionMercado(material);
    }
}

function actualizarPreciosMercado(itemId) {
    const precios = estadoApp.preciosMercado[itemId];
    if (!precios) return;

    const ciudad = document.getElementById('ciudad') ? document.getElementById('ciudad').value : 'Lymhurst';
    const precioCiudad = precios.find(p => p.city === ciudad) || precios[0];

    if (precioCiudad) {
        if (document.getElementById('precio-minimo')) {
            document.getElementById('precio-minimo').textContent = formatNumber(precioCiudad.sell_price_min) + ' Plata';
        }
        if (document.getElementById('precio-compra')) {
            document.getElementById('precio-compra').textContent = formatNumber(precioCiudad.buy_price_max) + ' Plata';
        }
        if (document.getElementById('precio-venta')) {
            document.getElementById('precio-venta').textContent = formatNumber(precioCiudad.sell_price_min) + ' Plata';
        }
    }
}

function actualizarPreciosRefinacionMercado(material) {
    const preciosEntrada = estadoApp.preciosMercado[material.entrada.id];
    const preciosSalida = estadoApp.preciosMercado[material.id];
    
    const ciudad = document.getElementById('ciudad-refinacion') ? document.getElementById('ciudad-refinacion').value : 'Lymhurst';
    const precioEntrada = preciosEntrada ? (preciosEntrada.find(p => p.city === ciudad) || preciosEntrada[0]) : { sell_price_min: 100 };
    const precioSalida = preciosSalida ? (preciosSalida.find(p => p.city === ciudad) || preciosSalida[0]) : { sell_price_min: 300 };

    if (document.getElementById('precio-entrada-refinacion')) {
        document.getElementById('precio-entrada-refinacion').textContent = formatNumber(precioEntrada.sell_price_min) + ' Plata';
    }
    if (document.getElementById('precio-salida-refinacion')) {
        document.getElementById('precio-salida-refinacion').textContent = formatNumber(precioSalida.sell_price_min) + ' Plata';
    }
}

function formatNumber(num) {
    if (!num) return '0';
    return Math.round(num).toLocaleString('es-ES');
}

function recalcularTodo() {
    if (!estadoApp.itemSeleccionado) return;

    const ciudad = document.getElementById('ciudad').value;
    const esPremium = document.getElementById('premium').value === 'true';
    const porcentajeDevolucion = parseInt(document.getElementById('devolucion').value) / 100;
    const usarFoco = document.getElementById('usar-foco').value === 'true';

    calcularCostosCrafteo(ciudad, esPremium, porcentajeDevolucion, usarFoco);
}

function recalcularRefinacion() {
    const materialSeleccionado = estadoApp.itemSeleccionado;
    if (!materialSeleccionado || !materialSeleccionado.entrada) return;

    const ciudad = document.getElementById('ciudad-refinacion').value;
    const esPremium = document.getElementById('premium-refinacion').value === 'true';
    const especializacion = parseInt(document.getElementById('especializacion').value) / 100;

    calcularCostosRefinacion(materialSeleccionado, ciudad, esPremium, especializacion);
}

function calcularCostosCrafteo(ciudad, esPremium, porcentajeDevolucion, usarFoco) {
    let costoTotalMateriales = 0;
    const tablaMateriales = document.getElementById('tabla-materiales').querySelector('tbody');
    tablaMateriales.innerHTML = '';

    estadoApp.itemSeleccionado.materiales.forEach(material => {
        const precios = estadoApp.preciosMercado[material.id];
        const precioUnitario = precios ? ((precios.find(p => p.city === ciudad) || precios[0]).sell_price_min || 100) : 100;

        // Calcular materiales con devolución
        const cantidadEfectiva = Math.max(1, Math.round(material.cantidad * (1 - porcentajeDevolucion)));
        const subtotal = cantidadEfectiva * precioUnitario;
        costoTotalMateriales += subtotal;

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>
                <img src="${appConfig.renderBase}${material.id}.png" alt="${material.nombre}" style="width: 24px; height: 24px; vertical-align: middle; margin-right: 8px;">
                ${material.nombre}
            </td>
            <td>${cantidadEfectiva}</td>
            <td>${formatNumber(precioUnitario)}</td>
            <td>${formatNumber(subtotal)}</td>
        `;
        tablaMateriales.appendChild(fila);
    });

    const tasaEstacion = esPremium ? appConfig.tasaEstacionPremium : appConfig.tasaEstacion;
    const costeEstacion = costoTotalMateriales * tasaEstacion;
    const costeTotal = costoTotalMateriales + costeEstacion;

    const preciosItem = estadoApp.preciosMercado[estadoApp.itemSeleccionado.id];
    const precioCiudadItem = preciosItem ? preciosItem.find(p => p.city === ciudad) : null;
    const precioVenta = precioCiudadItem ? (precioCiudadItem.sell_price_min || 0) : 0;

    const gananciaNeta = precioVenta - costeTotal;
    const margenGanancia = costeTotal > 0 ? ((gananciaNeta / costeTotal) * 100) : 0;

    // Actualizar interfaz
    document.getElementById('costo-materiales').textContent = formatNumber(costoTotalMateriales) + ' Plata';
    document.getElementById('coste-estacion').textContent = formatNumber(costeEstacion) + ' Plata';
    document.getElementById('devolucion-aplicada').textContent = (porcentajeDevolucion * 100) + '%';
    document.getElementById('coste-total').textContent = formatNumber(costeTotal) + ' Plata';
    document.getElementById('precio-venta').textContent = formatNumber(precioVenta) + ' Plata';
    document.getElementById('ganancia-neta').textContent = formatNumber(gananciaNeta) + ' Plata';
    document.getElementById('margen-ganancia').textContent = margenGanancia.toFixed(1) + '%';

    // Colores para ganancia
    const gananciaNetaContainer = document.getElementById('ganancia-neta-container');
    const margenGananciaContainer = document.getElementById('margen-ganancia-container');
    
    if (gananciaNeta >= 0) {
        gananciaNetaContainer.className = 'cost-item result ganancia-positiva';
        margenGananciaContainer.className = 'cost-item result ganancia-positiva';
    } else {
        gananciaNetaContainer.className = 'cost-item result ganancia-negativa';
        margenGananciaContainer.className = 'cost-item result ganancia-negativa';
    }
}

function calcularCostosRefinacion(material, ciudad, esPremium, especializacion) {
    const preciosEntrada = estadoApp.preciosMercado[material.entrada.id];
    const preciosSalida = estadoApp.preciosMercado[material.id];

    const precioEntrada = preciosEntrada ? 
        (preciosEntrada.find(p => p.city === ciudad)?.sell_price_min || 100) : 100;
    const precioSalida = preciosSalida ? 
        (preciosSalida.find(p => p.city === ciudad)?.sell_price_min || 300) : 300;

    // CÁLCULO DE REFINACIÓN CORREGIDO
    const retornoTotal = Math.min(1.0, material.retornoBase + especializacion);
    const cantidadEfectivaEntrada = material.entrada.cantidad / retornoTotal;

    const costoMateriales = cantidadEfectivaEntrada * precioEntrada;
    const tasaEstacion = esPremium ? appConfig.tasaEstacionPremium : appConfig.tasaEstacion;
    const costeEstacion = costoMateriales * tasaEstacion;
    const costeTotal = costoMateriales + costeEstacion;

    const gananciaNeta = precioSalida - costeTotal;


    // Actualizar tabla
    const tablaMateriales = document.getElementById('tabla-materiales-refinacion').querySelector('tbody');
    tablaMateriales.innerHTML = `
        <tr>
            <td>
                <img src="${appConfig.renderBase}${material.entrada.id}.png" alt="${material.entrada.nombre}" style="width: 24px; height: 24px; vertical-align: middle; margin-right: 8px;">
                ${material.entrada.nombre}
            </td>
            <td>${cantidadEfectivaEntrada.toFixed(2)}</td>
            <td>${formatNumber(precioEntrada)}</td>
            <td>${formatNumber(costoMateriales)}</td>
        </tr>
    `;

    // Actualizar resultados
    document.getElementById('costo-materiales-refinacion').textContent = formatNumber(costoMateriales) + ' Plata';
    document.getElementById('coste-estacion-refinacion').textContent = formatNumber(costeEstacion) + ' Plata';
    document.getElementById('retorno-esperado').textContent = (retornoTotal * 100).toFixed(1) + '%';
    document.getElementById('coste-total-refinacion').textContent = formatNumber(costeTotal) + ' Plata';
    document.getElementById('precio-venta-refinado').textContent = formatNumber(precioSalida) + ' Plata';
    document.getElementById('ganancia-neta-refinacion').textContent = formatNumber(gananciaNeta) + ' Plata';

    // Actualizar precios de mercado
    document.getElementById('precio-entrada-refinacion').textContent = formatNumber(precioEntrada) + ' Plata';
    document.getElementById('precio-salida-refinacion').textContent = formatNumber(precioSalida) + ' Plata';

    // Colores para ganancia
    const gananciaContainer = document.getElementById('ganancia-neta-refinacion-container');
    if (gananciaNeta >= 0) {
        gananciaContainer.className = 'cost-item result ganancia-positiva';
    } else {
        gananciaContainer.className = 'cost-item result ganancia-negativa';
    }
}

function formatNumber(num) {
    if (!num || isNaN(num)) return '0';
    return Math.round(num).toLocaleString('es-ES');
}

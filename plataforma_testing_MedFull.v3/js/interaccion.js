// Page interaction: section navigation, evidence lightbox and table filters.
// Functions here are called from onclick attributes in index.html.

let lightboxImages = [];
let lightboxIndex = 0;

// v3: el menú marca la sección por data-sec, así goto() funciona igual desde el menú, los chips o un enlace.
function goto(seccion) {
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(function(n) {
        var activo = n.dataset.sec === seccion;
        n.classList.toggle('active', activo);
        if (activo) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current');
    });
    document.getElementById('sec-' + seccion).classList.add('active');
    var main = document.querySelector('.main');
    if (main) main.scrollTop = 0;
    window.scrollTo(0, 0);
}

function abrirLightbox(ruta, caption) {
    lightboxImages = [];
    document.querySelectorAll('.ev-card img, .ev-thumb').forEach(function(img) {
        lightboxImages.push({ src: img.src, alt: img.alt });
    });
    var actual = lightboxImages.findIndex(function(i) { return i.src.includes(ruta); });
    lightboxIndex = actual >= 0 ? actual : 0;
    mostrarLightbox(lightboxIndex);
}

function mostrarLightbox(idx) {
    if (lightboxImages.length === 0) return;
    idx = Math.max(0, Math.min(idx, lightboxImages.length - 1));
    lightboxIndex = idx;
    var img = document.getElementById('lightbox-img');
    var cap = document.getElementById('lightbox-caption');
    img.src = lightboxImages[idx].src;
    img.alt = lightboxImages[idx].alt;
    cap.textContent = lightboxImages[idx].alt || '';
    document.getElementById('lightbox').classList.add('active');
}

function cerrarLightbox() {
    document.getElementById('lightbox').classList.remove('active');
}

function lightboxPrev() {
    mostrarLightbox(lightboxIndex - 1);
}

function lightboxNext() {
    mostrarLightbox(lightboxIndex + 1);
}

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') cerrarLightbox();
});

document.getElementById('lightbox').addEventListener('click', function(e) {
    if (e.target === this) cerrarLightbox();
});

function filtrarTabla(tablaId, filtros) {
    var filas = document.querySelectorAll('#' + tablaId + ' tbody tr');
    filas.forEach(function(row) {
        var mostrar = true;
        filtros.forEach(function(filtro) {
            var val = filtro.value.toLowerCase().trim();
            if (val === 'todos' || val === 'todas' || val === '') return;
            var text = row.textContent.toLowerCase();
            if (!text.includes(val)) mostrar = false;
        });
        row.style.display = mostrar ? '' : 'none';
    });
}

document.querySelectorAll('#filtro-sistema, #filtro-modulo, #filtro-estado').forEach(function(el) {
    el.addEventListener('change', function() {
        filtrarTabla('tabla-suites', document.querySelectorAll('#filtro-sistema, #filtro-modulo, #filtro-estado, #filtro-buscar'));
    });
});
document.getElementById('filtro-buscar').addEventListener('input', function() {
    filtrarTabla('tabla-suites', document.querySelectorAll('#filtro-sistema, #filtro-modulo, #filtro-estado, #filtro-buscar'));
});

// Findings filters compare the item's data-* attributes, so words inside titles or retest notes never match a filter by accident.
// Only the free-text search looks at the item text.
var FILTROS_HAL = { sev: ['filtro-hal-sev', 'Todas'], mod: ['filtro-hal-mod', 'Todos'], corrige: ['filtro-hal-corrige', 'Todos'],
    verif: ['filtro-hal-verif', 'Todas'], estado: ['filtro-hal-estado', 'Activos'], reprueba: ['filtro-hal-reprueba', 'Todas'], buscar: ['filtro-hal-buscar', ''] };
function aplicarFiltrosHallazgos() {
    var v = {};
    Object.keys(FILTROS_HAL).forEach(function(k) { var el = document.getElementById(FILTROS_HAL[k][0]); v[k] = el ? el.value.trim() : FILTROS_HAL[k][1]; });
    var buscar = v.buscar.toLowerCase(), visibles = 0, total = 0;
    document.querySelectorAll('#lista-hallazgos .hal-item').forEach(function(item) {
        var ok = (v.sev === 'Todas' || item.dataset.sev === v.sev) &&
            (v.mod === 'Todos' || item.dataset.mod === v.mod) &&
            (v.corrige === 'Todos' || item.dataset.corrige === v.corrige) &&
            (v.verif === 'Todas' || item.dataset.verif === v.verif) &&
            (v.estado === 'Todos' || (v.estado === 'Activos' ? item.dataset.activo === '1' : item.dataset.estado === v.estado)) &&
            (v.reprueba === 'Todas' || item.dataset.reprueba === v.reprueba) &&
            (!buscar || item.textContent.toLowerCase().indexOf(buscar) !== -1);
        item.hidden = !ok;
        total++;
        if (ok) visibles++;
    });
    var cuenta = document.getElementById('hal-visibles');
    if (cuenta) cuenta.textContent = 'Mostrando ' + visibles + ' de ' + total;
    var vacio = document.getElementById('hal-vacio');
    if (vacio) vacio.hidden = visibles > 0;
}
function fijarFiltrosHallazgos(valores) {
    Object.keys(FILTROS_HAL).forEach(function(k) {
        var el = document.getElementById(FILTROS_HAL[k][0]);
        if (el) el.value = valores[k] !== undefined ? valores[k] : FILTROS_HAL[k][1];
    });
    aplicarFiltrosHallazgos();
}
Object.keys(FILTROS_HAL).forEach(function(k) {
    var el = document.getElementById(FILTROS_HAL[k][0]);
    if (el) el.addEventListener(k === 'buscar' ? 'input' : 'change', aplicarFiltrosHallazgos);
});

function irALista() {
    var lista = document.getElementById('bloque-lista');
    if (lista) lista.scrollIntoView({ block: 'start' });
}
function filtrarHallazgosPorSeveridad(severidad) {
    goto('categories');
    fijarFiltrosHallazgos({ sev: severidad, estado: 'Activos' });
    irALista();
}
function filtrarHallazgosPorModulo(modulo) {
    goto('categories');
    fijarFiltrosHallazgos({ mod: modulo, estado: 'Activos' });
    irALista();
}
function limpiarFiltrosHallazgos() {
    fijarFiltrosHallazgos({});
}
// Abre la ficha de un hallazgo en la lista (o su alerta, si se pide y existe).
function abrirHallazgo(id, preferirAlerta) {
    goto('categories');
    var alerta = preferirAlerta && document.getElementById('alerta-' + id);
    if (alerta) { alerta.scrollIntoView({ block: 'start' }); return; }
    fijarFiltrosHallazgos({ estado: 'Todos' });
    var item = document.getElementById('hal-' + id);
    if (!item) return;
    item.open = true;
    item.scrollIntoView({ block: 'start' });
    var fila = item.querySelector('summary');
    if (fila) fila.focus({ preventScroll: true });
}
function irAAlertas() {
    goto('categories');
    var a = document.getElementById('r-alertas');
    if (a) a.scrollIntoView({ block: 'start' });
}
function abrirLightboxDesdeFila(element) {
    const row = element.closest('tr');
    if (row) {
        const imgs = row.querySelectorAll('.ev-thumb');
        if (imgs.length > 0) {
            abrirLightbox(imgs[0].src, imgs[0].alt);
            return;
        }
    }
    const idCell = element.closest('tr').querySelector('td code');
    if (idCell) {
        alert('ID: ' + idCell.textContent + '\nSin evidencia disponible para este hallazgo.');
    } else {
        alert('Sin evidencia disponible.');
    }
}
function filtrarHallazgosPorModuloDesdeFila(element) {
    const row = element.closest('tr');
    if (row) {
        const modCell = row.querySelector('td:nth-child(1)');
        const modulo = modCell ? modCell.textContent.trim() : '';
        filtrarHallazgosPorModulo(modulo);
    }
}

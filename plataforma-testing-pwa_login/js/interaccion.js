// Page interaction: section navigation, evidence lightbox and table filters.
// Functions here are called from onclick attributes in index.html.

let lightboxImages = [];
let lightboxIndex = 0;

function goto(seccion) {
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('sec-' + seccion).classList.add('active');
    event.currentTarget.classList.add('active');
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

// Findings filters compare the row's data-* attributes, so words inside titles or retest notes never match a filter by accident.
// Only the free-text search looks at the row text.
function aplicarFiltrosHallazgos() {
    var val = function(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    var sev = val('filtro-hal-sev'), mod = val('filtro-hal-mod'), estado = val('filtro-hal-estado'), rep = val('filtro-hal-reprueba');
    var buscar = val('filtro-hal-buscar').toLowerCase(), visibles = 0, total = 0;
    document.querySelectorAll('#tabla-hallazgos tbody tr').forEach(function(row) {
        var ok = (sev === 'Todas' || row.dataset.sev === sev) &&
            (mod === 'Todos' || row.dataset.mod === mod) &&
            (estado === 'Todos' || (estado === 'Activos' ? row.dataset.activo === '1' : row.dataset.estado === estado)) &&
            (rep === 'Todas' || row.dataset.reprueba === rep) &&
            (!buscar || row.textContent.toLowerCase().indexOf(buscar) !== -1);
        row.style.display = ok ? '' : 'none';
        total++;
        if (ok) visibles++;
    });
    var cuenta = document.getElementById('hal-visibles');
    if (cuenta) cuenta.textContent = visibles + ' de ' + total + ' hallazgos';
}
function fijarFiltrosHallazgos(valores) {
    var ids = { sev: 'filtro-hal-sev', mod: 'filtro-hal-mod', estado: 'filtro-hal-estado', reprueba: 'filtro-hal-reprueba', buscar: 'filtro-hal-buscar' };
    var defecto = { sev: 'Todas', mod: 'Todos', estado: 'Todos', reprueba: 'Todas', buscar: '' };
    Object.keys(ids).forEach(function(k) {
        var el = document.getElementById(ids[k]);
        if (el) el.value = valores[k] !== undefined ? valores[k] : defecto[k];
    });
    aplicarFiltrosHallazgos();
}
document.querySelectorAll('#filtro-hal-sev, #filtro-hal-mod, #filtro-hal-estado, #filtro-hal-reprueba').forEach(function(el) {
    el.addEventListener('change', aplicarFiltrosHallazgos);
});
document.getElementById('filtro-hal-buscar').addEventListener('input', aplicarFiltrosHallazgos);

document.querySelector('.nav-item.active').classList.add('active');

function filtrarHallazgosPorSeveridad(severidad) {
    goto('categories');
    fijarFiltrosHallazgos({ sev: severidad, estado: 'Activos' });
    document.getElementById('tabla-hallazgos').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function filtrarHallazgosPorModulo(modulo) {
    goto('categories');
    fijarFiltrosHallazgos({ mod: modulo, estado: 'Activos' });
    document.getElementById('tabla-hallazgos').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function limpiarFiltrosHallazgos() {
    fijarFiltrosHallazgos({});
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

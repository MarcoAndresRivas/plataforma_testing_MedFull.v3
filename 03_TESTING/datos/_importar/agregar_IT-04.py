"""Agrega la iteración IT-04 (24/11/2026, tarde) a los CSV de 03_TESTING/datos.

Uso (desde 03_TESTING/datos): python _importar/agregar_IT-04.py
Idempotente: si IT-04 ya existe, no hace nada.
"""
import csv
from pathlib import Path

DATOS = Path(__file__).resolve().parent.parent
S = 'PWA Login Portal'
E = '../evidencias/'
IT = 'IT-04'
DET = 'Detectado en IT-04 (24/11/2026).'


def leer(name):
    with (DATOS / name).open(encoding='utf-8-sig', newline='') as f:
        rows = list(csv.reader(f, delimiter=';'))
    return rows[0], [r for r in rows[1:] if any(c.strip() for c in r)]


def escribir(name, cols, rows):
    with (DATOS / name).open('w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f, delimiter=';', lineterminator='\r\n', quoting=csv.QUOTE_MINIMAL)
        w.writerow(cols)
        w.writerows(rows)


def agregar(name, nuevos):
    cols, rows = leer(name)
    for n in nuevos:
        rows.append([n.get(c, '') for c in cols])
    escribir(name, cols, rows)


_, its = leer('iteraciones.csv')
if any(r[0] == IT for r in its):
    raise SystemExit('IT-04 ya está registrada; no se hace nada.')

agregar('iteraciones.csv', [dict(
    id=IT, fecha='2026-11-24', sistema=S, version='build index-DfBozQDX',
    ambiente='Azure Static Web Apps (QA)', cuenta='Cuenta de prueba (perfiles Doctor y Facilitador)',
    alcance='Verificación de las correcciones informadas el 24/11 (títulos de página y servicios duplicados); recorrido del perfil Facilitador: dashboard, Agenda y Disponibilidad de un médico, Configuración y rutas del médico.',
    modo='Lectura', informe_original='03_TESTING/iteraciones/IT-04_2026-11-24_titulos_servicios_y_facilitador.md',
    resumen='Las dos correcciones se verifican: cada sección tiene su título («Agenda | Medfull») y el selector Servicio ya no repite «Consulta Presencial» (HAL-016 verificado). Primer recorrido del perfil Facilitador en el nuevo diseño: elige un médico y ve su Agenda y su Disponibilidad. 8 casos ejecutados: 3 pasan y 5 pasan con observaciones. 6 hallazgos nuevos (HAL-026 a HAL-031); el principal: el facilitador abre por URL secciones exclusivas del médico. HAL-010 (credenciales en el login) sigue abierto.')])

casos = [
    ('CP-028', 'Facilitador: dashboard', 'Dashboard', '2', 'L', 'Sesión Facilitador', '1) Ingresar con la cuenta Facilitador', 'Pantalla de inicio propia del facilitador'),
    ('CP-029', 'Facilitador: Agenda de un médico', 'Agenda', '6.1', 'L', 'Sesión Facilitador', '1) Agenda en la barra lateral 2) Elegir un médico del panel', 'Horas agendadas del médico elegido'),
    ('CP-030', 'Facilitador: Disponibilidad de un médico (abrir «Agregar» y cancelar)', 'Disponibilidad', '3.3', 'L', 'Sesión Facilitador', '1) Disponibilidad 2) Elegir un médico 3) Clic en un día libre 4) Cancelar', 'Calendario de disponibilidad del médico y diálogo «Agregar Disponibilidad»'),
    ('CP-031', 'Facilitador: Configuración y acceso a secciones del médico', 'Configuración', '3', 'L', 'Sesión Facilitador', '1) Configuración 2) Abrir por URL Ingresos, Tipos de consulta, Precios y Formularios', 'Solo Información personal, Preferencias y Equipo médico; las secciones del médico no se abren'),
]
agregar('casos.csv', [dict(id=c[0], titulo=c[1], sistema=S, modulo=c[2], seccion_manual=c[3], tipo=c[4],
                           precondiciones=c[5], pasos=c[6], resultado_esperado=c[7]) for c in casos])

EV = {
    'serv': 'EV-IT04-DISPONIBILIDAD-01_servicio_sin_duplicados.png',
    'dash': 'EV-IT04-FACILITADOR-01_dashboard.png',
    'agenda': 'EV-IT04-FACILITADOR-02_agenda_medico.png',
    'disp': 'EV-IT04-FACILITADOR-03_disponibilidad_medico.png',
    'agregar': 'EV-IT04-FACILITADOR-04_agregar_disponibilidad.png',
    'config': 'EV-IT04-FACILITADOR-05_configuracion.png',
    'ingresos': 'EV-IT04-FACILITADOR-06_ingresos_por_url.png',
    'tipos': 'EV-IT04-FACILITADOR-07_tipos_consulta_por_url.png',
}
e = lambda *k: ', '.join(E + EV[x] for x in k)

ejec = [
    ('CP-001', 'Pasa con observaciones', 'HAL-010', '', 'Título «Bienvenido | Medfull». El formulario sigue relleno con la cuenta facilitador.'),
    ('CP-002', 'Pasa', '', '', 'El usuario ingresó con la cuenta Facilitador.'),
    ('CP-018', 'Pasa con observaciones', 'HAL-031', '', 'Cada sección tiene su título («Agenda | Medfull», «Calendario | Medfull»…).'),
    ('CP-019', 'Pasa', '', e('serv'), 'Servicio: «Consulta Presencial» y «Teleconsulta», sin duplicados; con Presencial se habilitan las instituciones. HAL-016 verificado. Cancelado sin guardar.'),
    ('CP-028', 'Pasa con observaciones', 'HAL-030', e('dash'), 'Muestra el dashboard del médico con 0 horas; el del facilitador está en desarrollo.'),
    ('CP-029', 'Pasa con observaciones', 'HAL-029', e('agenda'), 'El panel lista los médicos representados y permite elegir uno.'),
    ('CP-030', 'Pasa con observaciones', 'HAL-028', e('disp', 'agregar'), 'Calendario del médico elegido; «Agregar Disponibilidad» sin servicios duplicados. Cancelado sin guardar.'),
    ('CP-031', 'Pasa con observaciones', 'HAL-026, HAL-027', e('config', 'ingresos', 'tipos'), 'El menú muestra solo Información personal, Preferencias y Equipo médico, pero las secciones del médico se abren por URL.'),
]
agregar('ejecucion.csv', [dict(iteracion=IT, caso=c, resultado=r, hallazgos=h, evidencias=v, nota=n) for c, r, h, v, n in ejec])

H = [
    ('HAL-026', 'El facilitador abre por URL las secciones exclusivas del médico', 'El menú de Configuración del facilitador muestra solo Información personal, Preferencias y Equipo médico, pero /ingresos, /consultation-types, /consultation-prices y /formularios/atencion se abren escribiendo la URL (con datos vacíos de la propia cuenta del facilitador).', 'Defecto', 'Normal', '', 'Configuración', '3', 'Proteger las rutas por rol (guardia de rutas) y redirigir al dashboard o mostrar «sin acceso».', 'Seguridad', 'CP-031', e('ingresos', 'tipos')),
    ('HAL-027', 'Ingresos abre con un rango de fechas antiguo', 'Ingresos abre con el rango 19/10/2026 – 25/10/2026 en vez del período actual. Se observó en la cuenta del médico (17/11) y en la del facilitador (24/11).', 'Defecto', 'Menor', '', 'Ingresos', '3.6', 'Abrir Ingresos con la semana o el mes en curso.', 'Adecuación funcional', 'CP-031', e('ingresos')),
    ('HAL-028', 'Disponibilidad del facilitador pide médico «para ver sus pacientes»', 'Antes de elegir un médico, Calendario (Disponibilidad) muestra «Selecciona un médico para ver sus pacientes», el mismo texto de la Agenda, aunque esa vista muestra disponibilidad y no pacientes.', 'Defecto', 'Trivial', '', 'Disponibilidad', '3.3', 'Usar «Selecciona un médico para ver su disponibilidad».', 'Usabilidad', 'CP-030', e('config')),
    ('HAL-029', 'El facilitador aparece en su propia lista de médicos', 'El panel de médicos de Agenda, Disponibilidad y Chat incluye la cuenta del propio facilitador («Facilitador Clinic») junto a los médicos que representa. Los botones de la lista no indican cuál está elegido a un lector de pantalla.', 'Observación', '', '', 'Agenda', '6.1', 'Confirmar si el facilitador debe aparecer; marcar el médico elegido con aria-pressed o aria-current.', 'Usabilidad', 'CP-029', e('agenda')),
    ('HAL-030', 'El facilitador ve el dashboard del médico', 'Al ingresar, el facilitador ve las tarjetas Disponibilidad (0/0) y Agenda («Sin agendas próximas») pensadas para el médico, sin elegir médico. El desarrollador informó que el dashboard del facilitador está en definición.', 'Observación', '', '', 'Dashboard', '2', 'Definir el dashboard del facilitador (por ejemplo, resumen por médico representado).', 'Adecuación funcional', 'CP-028', e('dash')),
    ('HAL-031', 'El título de Tipos y Precios de consulta no coincide con su encabezado', 'Las pestañas dicen «Tipos de consulta configurados | Medfull» y «Precios de consulta configurados | Medfull», mientras el menú y el encabezado dicen «Tipos de consulta» y «Precios consulta».', 'Defecto', 'Trivial', '', 'Configuración', '3', 'Usar el mismo nombre en menú, encabezado y título.', 'Usabilidad', 'CP-018', ''),
]
agregar('hallazgos.csv', [dict(
    id=h[0], titulo=h[1], descripcion=h[2], tipo=h[3], severidad=h[4], prioridad=h[5], estado='Abierto',
    nota_estado=DET, sistema=S, modulo=h[6], seccion_manual=h[7], accion_sugerida=h[8],
    caracteristica_calidad=h[9], detectado_en=IT, casos=h[10], evidencias=h[11]) for h in H])

cols, rows = leer('hallazgos.csv')
i_id, i_est, i_nota = cols.index('id'), cols.index('estado'), cols.index('nota_estado')
for r in rows:
    if r[i_id] == 'HAL-016':
        r[i_est] = 'Verificado'
        r[i_nota] = 'Corregido por el desarrollador y verificado en IT-04 (24/11/2026): Servicio muestra «Consulta Presencial» y «Teleconsulta» sin duplicados, con perfil Doctor y Facilitador.'
    if r[i_id] == 'HAL-010':
        r[i_nota] = 'Detectado en IT-03 (24/11/2026). Sigue abierto en IT-04: el login viene relleno con la cuenta facilitador.'
escribir('hallazgos.csv', cols, rows)
print('IT-04 agregada: 4 casos nuevos, 8 ejecuciones, 6 hallazgos (HAL-026 a HAL-031); HAL-016 verificado.')

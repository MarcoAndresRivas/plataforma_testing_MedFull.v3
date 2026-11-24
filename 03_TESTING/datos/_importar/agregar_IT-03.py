"""Agrega la iteración IT-03 (24/11/2026) a los CSV de 03_TESTING/datos.

Uso (desde 03_TESTING/datos): python _importar/agregar_IT-03.py
Idempotente: si IT-03 ya existe, no hace nada.
También quita la fila duplicada de HAL-001 y deja HAL-001 y HAL-005 como verificados.
"""
import csv
from pathlib import Path

DATOS = Path(__file__).resolve().parent.parent
S = 'PWA Login Portal'
E = '../evidencias/'
IT = 'IT-03'
DET = 'Detectado en IT-03 (24/11/2026).'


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
    raise SystemExit('IT-03 ya está registrada; no se hace nada.')

agregar('iteraciones.csv', [dict(
    id=IT, fecha='2026-11-24', sistema=S, version='build index-Cot4xKhX',
    ambiente='Azure Static Web Apps (QA)', cuenta='Cuenta de prueba (perfil Doctor)',
    alcance='Login; Dashboard del médico; Disponibilidad (vista Mes y Semana, Agregar y Editar); Agenda; Chat; Documentos; Alertas; título de página. Verificación de los cambios informados por el desarrollador el 24/11/2026.',
    modo='Lectura', informe_original='03_TESTING/iteraciones/IT-03_2026-11-24_regresion_disponibilidad_dashboard.md',
    resumen='Regresión de solo lectura con Playwright MCP. Se verifican los tres cambios informados: Disponibilidad separada de la Agenda, z-index del encabezado en vista Semana y dashboard del médico. 12 casos ejecutados: 4 pasan, 6 pasan con observaciones y 2 fallan (Chat y backend único). 16 hallazgos nuevos (HAL-010 a HAL-025); los más graves: credenciales del facilitador precargadas en el login, backends de producción y prueba mezclados y Chat sin servicio. HAL-001 y HAL-005 quedan verificados (título «Medfull»). Se agrega la suite automática de Playwright (03_TESTING/pruebas).')])

casos = [
    ('CP-019', 'Agregar disponibilidad: abrir el diálogo y cancelar', 'Disponibilidad', '3.3', 'L', 'Sesión Doctor', '1) Disponibilidad, vista Mes 2) Clic en un día futuro libre 3) Revisar campos 4) Cancelar', 'Diálogo «Agregar Disponibilidad» con Servicio, Institución, Fecha, Hora inicio, Hora término y Repetir'),
    ('CP-020', 'Editar disponibilidad en vista Semana (z-index del encabezado)', 'Disponibilidad', '3.3', 'L', 'Sesión Doctor; bloque futuro', '1) Vista Semana 2) Clic en un bloque 3) Comprobar que el encabezado queda bajo el oscurecido 4) Cancelar', 'El diálogo «Editar disponibilidad» queda sobre el calendario; el encabezado de días no lo tapa'),
    ('CP-021', 'Agenda: solo horas agendadas y detalle de una hora', 'Agenda', '6.1', 'L', 'Sesión Doctor', '1) Abrir Agenda 2) Abrir una hora 3) Cerrar sin Reagendar ni Cancelar hora', 'Solo horas agendadas; panel con médico, bloque, paciente, Reagendar y Cancelar hora'),
    ('CP-022', 'Chat: conversaciones y grupos', 'Chat', '5', 'L', 'Sesión Doctor', '1) Abrir Chat 2) Revisar pestañas Chat y Grupos', 'Lista de conversaciones y de grupos'),
    ('CP-023', 'Documentos y Alertas', 'Documentos', '2', 'L', 'Sesión Doctor', '1) Abrir Documentos 2) Abrir Alertas', 'Contenido o estado vacío, con el panel lateral de la sección'),
    ('CP-024', 'Cuestionario de atención (Doctor)', 'Formularios', '3.9', 'L', 'Sesión Doctor', '1) Configuración > Formularios > Cuestionario de atención', 'Se carga el editor del cuestionario'),
    ('CP-025', 'Recetas predeterminadas (Doctor)', 'Formularios', '3.9', 'L', 'Sesión Doctor', '1) Configuración > Formularios > Recetas predeterminadas', 'Se carga la lista de grupos de recetas'),
    ('CP-026', 'Exámenes predeterminados (Doctor)', 'Formularios', '3.9', 'L', 'Sesión Doctor', '1) Configuración > Formularios > Exámenes predeterminados', 'Se carga la lista de grupos de exámenes'),
    ('CP-027', 'El frontend usa un solo backend de Medfull', 'Global', '', 'L', 'Sesión Doctor', '1) Abrir Dashboard y Agenda 2) Revisar la red', 'Todas las llamadas de Medfull van al mismo backend'),
]
agregar('casos.csv', [dict(id=c[0], titulo=c[1], sistema=S, modulo=c[2], seccion_manual=c[3], tipo=c[4],
                           precondiciones=c[5], pasos=c[6], resultado_esperado=c[7]) for c in casos])

EV = {
    'login': 'EV-IT03-LOGIN-01_credenciales_precargadas.png',
    'dash': 'EV-IT03-DASHBOARD-01_tarjetas.png',
    'mes': 'EV-IT03-DISPONIBILIDAD-01_vista_mes.png',
    'semana': 'EV-IT03-DISPONIBILIDAD-02_vista_semana.png',
    'editar': 'EV-IT03-DISPONIBILIDAD-03_editar_semana_zindex.png',
    'servicio': 'EV-IT03-DISPONIBILIDAD-04_servicio_duplicado.png',
    'agregar': 'EV-IT03-DISPONIBILIDAD-05_agregar_repetir.png',
    'agenda': 'EV-IT03-AGENDA-01_horas_agendadas.png',
    'detalle': 'EV-IT03-AGENDA-02_detalle_hora.png',
    'docs': 'EV-IT03-DOCUMENTOS-01_panel_lateral.png',
    'alertas': 'EV-IT03-ALERTAS-01_alertas.png',
    'chat': 'EV-IT03-CHAT-01_sin_conversaciones.png',
    'red': 'EV-IT03-RED-01_backends_y_credenciales.txt',
}
e = lambda *k: ', '.join(E + EV[x] for x in k)

NO_EJ = 'No ejecutado en IT-03 (regresión acotada a los cambios del 24/11); queda cubierto por la suite automática.'
ejec = [
    ('CP-001', 'Pasa con observaciones', 'HAL-010, HAL-022', e('login', 'red'), 'Textos traducidos. El formulario viene relleno con la cuenta facilitador.'),
    ('CP-002', 'No ejecutado', '', '', NO_EJ),
    ('CP-003', 'Pasa', '', '', 'El usuario ingresó con la cuenta Doctor.'),
    ('CP-004', 'No ejecutado', '', '', 'Envía un correo real.'),
    ('CP-005', 'Pasa', '', e('login'), 'El enlace abre un correo a soporte.'),
    ('CP-006', 'Pasa con observaciones', 'HAL-011, HAL-013, HAL-014', e('dash', 'red'), 'Dashboard nuevo del médico; los botones llevan a Disponibilidad y Agenda.'),
    ('CP-007', 'No ejecutado', '', '', NO_EJ),
    ('CP-008', 'No ejecutado', '', '', NO_EJ),
    ('CP-009', 'No ejecutado', '', '', NO_EJ),
    ('CP-010', 'No ejecutado', '', '', NO_EJ),
    ('CP-011', 'Pasa con observaciones', 'HAL-018, HAL-021, HAL-023, HAL-024', e('mes', 'semana'), 'Disponibilidad separada de la Agenda, como informó el desarrollador.'),
    ('CP-012', 'No ejecutado', '', '', NO_EJ),
    ('CP-013', 'No ejecutado', '', '', NO_EJ),
    ('CP-014', 'No ejecutado', '', '', NO_EJ),
    ('CP-015', 'No ejecutado', '', '', NO_EJ),
    ('CP-016', 'No ejecutado', '', '', 'Cerrar sesión invalidaría la sesión de prueba.'),
    ('CP-017', 'No ejecutado', '', '', 'Depende de CP-016.'),
    ('CP-018', 'Pasa', '', e('dash'), 'El título es «Medfull» en todas las rutas revisadas: HAL-001 y HAL-005 verificados.'),
    ('CP-019', 'Pasa con observaciones', 'HAL-015, HAL-016', e('agregar', 'servicio'), 'En vista Mes abre el diálogo (con «Repetir»); en vista Semana un clic en un hueco no lo abre. Cancelado sin guardar.'),
    ('CP-020', 'Pasa', '', e('editar'), 'z-index corregido. Cancelado sin guardar.'),
    ('CP-021', 'Pasa con observaciones', 'HAL-017, HAL-019', e('agenda', 'detalle'), 'Solo horas agendadas. No se presionó Reagendar ni Cancelar hora.'),
    ('CP-022', 'Falla', 'HAL-012', e('chat', 'red'), 'El host del chat no resuelve (DNS).'),
    ('CP-023', 'Pasa con observaciones', 'HAL-020, HAL-025', e('docs', 'alertas'), 'Estados vacíos nuevos; el panel lateral conserva la sección anterior. /documentos y /alertas quedan en blanco.'),
    ('CP-024', 'No ejecutado', '', '', NO_EJ),
    ('CP-025', 'No ejecutado', '', '', NO_EJ),
    ('CP-026', 'No ejecutado', '', '', NO_EJ),
    ('CP-027', 'Falla', 'HAL-011', e('red'), 'El dashboard usa /medfull y la Agenda /medfull-test-cus.'),
]
agregar('ejecucion.csv', [dict(iteracion=IT, caso=c, resultado=r, hallazgos=h, evidencias=v, nota=n) for c, r, h, v, n in ejec])

H = [
    ('HAL-010', 'Credenciales del facilitador precargadas en el login', 'El formulario de inicio de sesión se abre relleno con el correo y la contraseña de la cuenta facilitador. Los valores están en el código público del frontend (login-DSmn3cYx.js, initialValues).', 'Defecto', 'Crítica', 'Alta', 'Login', '1', 'Quitar initialValues del formulario, cambiar la contraseña de esa cuenta y revisar el historial del repositorio del frontend.', 'Seguridad', 'CP-001', e('login', 'red')),
    ('HAL-011', 'El frontend mezcla el backend de producción y el de prueba', 'En la misma sesión, el dashboard llama a /medfull/v2/api/MedicalCares/GetAgendaForDisplay y la Agenda a /medfull-test-cus/v2/api/.../AttendToday. El token lo emite dsalud-identity-prod y el chat apunta a dsalud-comm-prod. No queda claro con qué datos trabaja el ambiente.', 'Defecto', 'Normal', '', 'Global', '', 'Definir una sola configuración de API por ambiente y documentar contra qué backend trabaja proud-river.', 'Fiabilidad', 'CP-006, CP-027', e('red')),
    ('HAL-012', 'Chat sin servicio: el host de comunicaciones no resuelve', 'GET https://dsalud-comm-prod.azurewebsites.net/Chat/User/{id}/Windows falla con ERR_NAME_NOT_RESOLVED. El Chat muestra «No se pudieron recuperar las conversaciones» y el mismo aviso queda fijo en la esquina de todas las pantallas.', 'Defecto', 'Normal', '', 'Chat', '5', 'Corregir la URL del servicio de chat para este ambiente y mostrar el aviso solo dentro del Chat.', 'Fiabilidad', 'CP-022', e('chat', 'dash', 'red')),
    ('HAL-013', 'La tarjeta «Disponibilidad» del dashboard cuenta horas agendadas', 'Total y Nuevos vienen de TotalCount y NewCount de GetAgendaForDisplay, el endpoint de las horas agendadas; no reflejan los bloques de disponibilidad.', 'Defecto', 'Normal', '', 'Dashboard', '2', 'Alimentar la tarjeta desde Availabilities o renombrarla y explicar qué cuentan Total y Nuevos.', 'Adecuación funcional', 'CP-006', e('dash', 'red')),
    ('HAL-014', '«Últimas Agendadas» muestra horas futuras y la imagen tapa el texto', 'La lista muestra las próximas horas, no las últimas. El estetoscopio de fondo queda encima de las fechas y del botón «Ver Agenda».', 'Defecto', 'Menor', '', 'Dashboard', '2', 'Cambiar a «Próximas horas» y llevar la imagen detrás del contenido.', 'Usabilidad', 'CP-006', e('dash')),
    ('HAL-015', 'En vista Semana no se puede agregar disponibilidad', 'Un clic, doble clic o arrastre en un hueco vacío de la vista Semana no abre «Agregar Disponibilidad»; solo se abre desde la vista Mes. Un clic en un bloque sí abre «Editar disponibilidad».', 'Defecto', 'Menor', '', 'Disponibilidad', '3.3', 'Abrir el diálogo con la fecha y hora del hueco, o indicar que se agrega desde la vista Mes.', 'Usabilidad', 'CP-019', e('semana')),
    ('HAL-016', '«Consulta Presencial» aparece dos veces en Servicio', 'El selector Servicio de Agregar/Editar disponibilidad lista «Consulta Presencial», «Teleconsulta» y otra vez «Consulta Presencial», sin indicar la institución.', 'Defecto', 'Menor', '', 'Disponibilidad', '3.3', 'Mostrar la institución junto al servicio o quitar los duplicados.', 'Usabilidad', 'CP-019', e('servicio')),
    ('HAL-017', 'El panel de una hora agendada se titula «Agendar»', 'Al abrir una hora ya agendada, el panel se titula «Agendar» aunque muestra una hora existente con Reagendar y Cancelar hora.', 'Defecto', 'Trivial', '', 'Agenda', '6.1', 'Titular el panel «Detalle de la hora».', 'Usabilidad', 'CP-021', e('detalle')),
    ('HAL-018', 'La escala horaria de la vista Semana parte en 1 y sin formato de hora', 'Las etiquetas son 1, 2, 3… sin la hora 0 ni formato HH:MM, mientras los bloques usan 24 horas.', 'Defecto', 'Trivial', '', 'Disponibilidad', '3.3', 'Mostrar 00:00 a 23:00.', 'Usabilidad', 'CP-011', e('semana')),
    ('HAL-019', 'Horas agendadas cercanas se superponen y el texto queda cortado', 'En la Agenda semanal, las horas de 04:00 y 04:15 del mismo día se dibujan una sobre otra y su texto queda cortado.', 'Defecto', 'Menor', '', 'Agenda', '6.1', 'Altura mínima para los eventos o mostrarlos lado a lado.', 'Usabilidad', 'CP-021', e('agenda')),
    ('HAL-020', 'El panel lateral conserva la sección anterior', 'Al pasar de Agenda (o Chat) a Documentos o Alertas, el panel lateral sigue mostrando el título y el contenido de la sección anterior.', 'Defecto', 'Menor', '', 'Documentos', '2', 'Actualizar el panel lateral según la sección activa.', 'Usabilidad', 'CP-023', e('docs', 'alertas')),
    ('HAL-021', 'Botones de ícono sin nombre accesible', 'Los íconos de la barra lateral, el botón para mostrar u ocultar el panel y la papelera de cada bloque no tienen texto ni aria-label. La papelera está anidada dentro del botón del bloque.', 'Defecto', 'Menor', '', 'Global', '2', 'Agregar aria-label o tooltip a cada botón de ícono y sacar la papelera del botón del bloque.', 'Usabilidad', 'CP-011', e('mes')),
    ('HAL-022', 'El panel derecho del login es un bloque azul vacío', 'La mitad derecha del login es un rectángulo azul sin imagen ni texto.', 'Defecto', 'Trivial', '', 'Login', '1', 'Agregar la imagen o el contenido previsto, o quitar el panel.', 'Usabilidad', 'CP-001', e('login')),
    ('HAL-023', 'La primera carga de Disponibilidad pide el rango en UTC', 'Al abrir Disponibilidad, Availabilities se pide con initDate=…T00:00:00.000Z (21:00 del día anterior en Chile). Al cambiar de vista el rango se corrige (T03:00:00.000Z).', 'Defecto', 'Menor', '', 'Disponibilidad', '3.3', 'Calcular el rango inicial con la zona horaria local.', 'Fiabilidad', 'CP-011', e('red')),
    ('HAL-024', 'Peticiones repetidas al abrir Disponibilidad y Agenda', 'Cada cambio de vista vuelve a pedir Services?types=1, Users/{id}/GetServices y Staffs/User/{id}?size=99999999 (Staffs, 4 veces en la sesión).', 'Defecto', 'Menor', '', 'Disponibilidad', '', 'Guardar en caché los catálogos durante la sesión y paginar Staffs.', 'Eficiencia de desempeño', 'CP-011', e('red')),
    ('HAL-025', 'Las rutas antiguas /documentos y /alertas quedan en blanco', 'Tras el cambio a /documents y /alerts, abrir /documentos o /alertas muestra la estructura de la app sin contenido ni aviso.', 'Defecto', 'Menor', '', 'Documentos', '2', 'Redirigir las rutas antiguas o mostrar una página «no encontrada».', 'Usabilidad', 'CP-023', ''),
]
agregar('hallazgos.csv', [dict(
    id=h[0], titulo=h[1], descripcion=h[2], tipo=h[3], severidad=h[4], prioridad=h[5], estado='Abierto',
    nota_estado=DET, sistema=S, modulo=h[6], seccion_manual=h[7], accion_sugerida=h[8],
    caracteristica_calidad=h[9], detectado_en=IT, casos=h[10], evidencias=h[11]) for h in H])

# HAL-001 duplicado: se conserva la primera fila. HAL-001 y HAL-005 verificados.
cols, rows = leer('hallazgos.csv')
i_id, i_est, i_nota = cols.index('id'), cols.index('estado'), cols.index('nota_estado')
vistos, limpias = set(), []
for r in rows:
    if r[i_id] in vistos and r[i_id] == 'HAL-001':
        continue
    vistos.add(r[i_id])
    if r[i_id] in ('HAL-001', 'HAL-005'):
        r[i_est] = 'Verificado'
        r[i_nota] = 'Corregido y verificado en IT-03 (24/11/2026): el título de la pestaña es «Medfull» en todas las rutas.'
    limpias.append(r)
escribir('hallazgos.csv', cols, limpias)
print('IT-03 agregada: 9 casos nuevos, 27 ejecuciones, 16 hallazgos (HAL-010 a HAL-025); HAL-001 duplicado quitado; HAL-001 y HAL-005 verificados.')

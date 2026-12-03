/* NOZ Arquitectos · Espacio de trabajo
   Una sola página. Datos en Firebase (login con Google) o, si no hay configuración, en modo demostración (este navegador). */
{
'use strict';

/* ================= Utilidades ================= */
const COLS = ['clientes','obras','tareas','visitas','proveedores','compras','documentos','finanzas','avisos'];
const FB_CFG = (window.NOZ_FIREBASE_CONFIG && window.NOZ_FIREBASE_CONFIG.apiKey) ? window.NOZ_FIREBASE_CONFIG : null;
const TITULAR_EMAIL = String(window.NOZ_TITULAR_EMAIL || '').trim().toLowerCase();
const WS_ID = window.NOZ_WORKSPACE_ID || 'noz-arquitectos';
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const isoLocal = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
const today = () => isoLocal(new Date());
const addDays = (n, base = new Date()) => { const d = new Date(base); d.setDate(d.getDate() + n); return isoLocal(d); };
const parseISO = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const fmtDate = s => { if (!s) return '—'; const [y, m, d] = String(s).split('-'); return d ? `${d}/${m}/${y}` : esc(s); };
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MES3 = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const num = v => { const n = parseFloat(String(v ?? '').replace(/[^\d.,-]/g, '').replace(/,(?=\d{3}\b)/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
const money = v => `${S.settings.moneda || 'S/'} ${num(v).toLocaleString('es-PE', { maximumFractionDigits: 0 })}`;
const sum = (arr, f) => arr.reduce((a, x) => a + num(f(x)), 0);
const nowISO = () => new Date().toISOString();
const aliasFrom = name => { const w = String(name || 'Usuario').trim().split(/\s+/)[0].replace(/[^\p{L}\p{N}]/gu, ''); return w ? w[0].toUpperCase() + w.slice(1) : 'Usuario'; };
const initials = name => String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const AV_COLORS = ['#3c62d6','#0b0b0c','#5985f9','#2f7a4f','#6a4fb0','#a86a12','#4d4d52','#0f7c86'];
const avColor = id => AV_COLORS[[...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % AV_COLORS.length];
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const sstore = { get(k, d) { try { const v = sessionStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };

/* ================= Iconos ================= */
const IP = {
  panel:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  clientes:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 17c.7-2 2-3 3.5-3s2.8 1 3.5 3M15 10h3M15 14h3"/>',
  obras:'<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6M9 11h.01M15 11h.01"/>',
  tareas:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  agenda:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  proveedores:'<path d="M1 4h14v12H1zM15 8h4l4 4v4h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  compras:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l3 12h11l3-8H6.5"/>',
  documentos:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  finanzas:'<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"/>',
  equipo:'<circle cx="9" cy="8" r="3.5"/><path d="M2 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M22 21c0-3-1.7-5.3-4.5-6.2"/>',
  ajustes:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  unlock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
  up:'<path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  down:'<path d="M12 3v12M7 10l5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>', edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>', menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  moon:'<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
  link:'<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  left:'<path d="M15 18l-6-6 6-6"/>', right:'<path d="M9 6l6 6-6 6"/>', check:'<path d="M5 12l5 5L20 7"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  kanban:'<rect x="3" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="12" rx="1"/><rect x="17" y="3" width="4" height="8" rx="1"/>',
  gantt:'<path d="M3 3v18h18"/><path d="M7 7h8M10 12h9M7 17h6"/>',
  cards:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
  more:'<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
};
const ic = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IP[n] || ''}</svg>`;
const GOOGLE_G = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 38.2 44 33 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const LOGO = `<div class="brand"><span class="logo"><span class="logo-o"></span><span>NOZ arquitectos</span></span></div>`;
const OBRAS_NOZ = [['casa-coral','Casa Coral','Asia · 2026'],['formma','FORMMA','Miraflores · fitness'],['bigboy','BIGBOY','El Polo · 2026'],['terraza-pb','Terraza PB','Miraflores · 2025'],['intiwarma-mf','Intiwarma','Miraflores · 2025'],['casa-terra','Casa Terra','Cieneguilla · 2025']];
const PILARES = [
  ['Un equipo, un responsable','Arquitectura, interiorismo e ingeniería bajo un mismo techo. Si algo falla, sabes exactamente a quién llamar.'],
  ['Diseñado para construirse','Cada decisión pasa primero por una pregunta: ¿esto se puede construir tal como se ve? Si no, se resuelve antes.'],
  ['Presupuesto con sustento técnico','Cada partida sale de un análisis de costo unitario, no de una estimación a ojo.'],
  ['Documentación que sí sirve','Planos y especificaciones listos para construir sin ambigüedad.'],
  ['Menos errores, más control','Los conflictos entre especialidades se detectan a tiempo en el papel, no en obra.'],
  ['Comunicación constante','El cliente sabe en qué etapa está su proyecto sin tener que preguntar: se lo decimos antes de que lo necesite.'],
];

/* ================= Esquemas ================= */
const OPT = {
  tipologia:['Vivienda unifamiliar','Vivienda multifamiliar','Comercial','Oficinas','Interiorismo','Remodelación','Paisajismo','Otro'],
  etapa:['Anteproyecto','Proyecto ejecutivo','Licencia','Licitación','Ejecución','Entrega'],
  estadoObra:['Diseño','Licitación','En obra','En pausa','Finalizada'],
  prioridad:['Baja','Media','Alta','Urgente'],
  estadoTarea:['Por hacer','En curso','En revisión','Hecha'],
  tipoVisita:['Visita de obra','Reunión con cliente','Entrega','Reunión interna','Otro'],
  estadoCompra:['Cotizando','Pedido','Recibido','Pagado'],
  catDoc:['Plano','Contrato','Presupuesto','Licencia','Memoria','Foto','Otro'],
  estadoCobro:['Cobrado','Por cobrar'],
  medio:['Transferencia','Efectivo','Yape / Plin','Cheque','Otro'],
  tipoCliente:['Persona','Empresa'],
};
const ROLES = { titular:'Titular', admin:'Administrador/a', arquitecto:'Arquitecto/a', colaborador:'Colaborador/a', invitado:'Invitado (solo lectura)', pendiente:'Pendiente' };
const ROLE_HELP = {
  admin:'Ve y edita todo, incluidas Finanzas y Equipo.',
  arquitecto:'Ve y edita todo salvo Finanzas, Equipo y Ajustes.',
  colaborador:'Solo ve las obras que le asignes; edita tareas, visitas, compras y documentos.',
  invitado:'Solo ve las obras asignadas, sin editar. Útil para clientes o consultores.',
};
const SCHEMA = {
  clientes:{ label:'Clientes', one:'cliente', sub:'Personas y empresas para las que trabaja el estudio.', fields:[
    {k:'nombre',l:'Nombre o razón social',req:1,wide:1},{k:'tipo',l:'Tipo',t:'select',o:OPT.tipoCliente},{k:'documento',l:'DNI / RUC'},
    {k:'telefono',l:'Teléfono',t:'tel'},{k:'email',l:'Correo',t:'email'},{k:'direccion',l:'Dirección',wide:1},{k:'notas',l:'Notas',t:'textarea',wide:1}],
    cols:['_cliente','telefono','email','_obrasCli'], title:r => r.nombre, def:{tipo:'Persona'} },
  obras:{ label:'Obras', one:'obra', sub:'Cada proyecto en una sola ficha: tipología, etapa, estado, superficie y honorarios.', fields:[
    {k:'nombre',l:'Nombre de la obra',req:1,wide:1},{k:'codigo',l:'Código',ph:'Se genera solo'},{k:'cliente',l:'Cliente',t:'ref',ref:'clientes'},
    {k:'tipologia',l:'Tipología',t:'select',o:OPT.tipologia},{k:'etapa',l:'Etapa',t:'select',o:OPT.etapa},{k:'estado',l:'Estado',t:'select',o:OPT.estadoObra,badge:1},
    {k:'ubicacion',l:'Ubicación'},{k:'superficie',l:'Superficie (m²)',t:'number'},{k:'honorarios',l:'Honorarios pactados',t:'money',fin:1},
    {k:'inicio',l:'Inicio',t:'date'},{k:'entrega',l:'Entrega',t:'date'},{k:'equipo',l:'Equipo asignado',t:'members',wide:1},{k:'notas',l:'Notas',t:'textarea',wide:1}],
    cols:['_obra','cliente','etapa','entrega','estado','_avance'], title:r => r.nombre, def:{estado:'Diseño',etapa:'Anteproyecto'} },
  tareas:{ label:'Tareas', one:'tarea', sub:'Qué toca hacer, en qué obra, quién lo hace y para cuándo.', fields:[
    {k:'titulo',l:'Tarea',req:1,wide:1},{k:'obra',l:'Obra',t:'ref',ref:'obras'},{k:'responsable',l:'Responsable',t:'member'},
    {k:'vence',l:'Vence',t:'date'},{k:'prioridad',l:'Prioridad',t:'select',o:OPT.prioridad},{k:'estado',l:'Estado',t:'select',o:OPT.estadoTarea,badge:1},
    {k:'notas',l:'Notas',t:'textarea',wide:1}],
    cols:['_tarea','obra','responsable','_vence','_prio','_estadoT'], title:r => r.titulo, def:{estado:'Por hacer',prioridad:'Media'} },
  visitas:{ label:'Visitas y reuniones', one:'visita', sub:'Visitas de obra, reuniones y entregas en un solo calendario.', fields:[
    {k:'titulo',l:'Título',req:1,wide:1},{k:'tipo',l:'Tipo',t:'select',o:OPT.tipoVisita},{k:'obra',l:'Obra',t:'ref',ref:'obras'},
    {k:'fecha',l:'Fecha',t:'date',req:1},{k:'hora',l:'Hora',t:'time'},{k:'lugar',l:'Lugar',wide:1},{k:'asistentes',l:'Asistentes',t:'members',wide:1},{k:'notas',l:'Acta / notas',t:'textarea',wide:1}],
    cols:['_visita','tipo','obra','lugar','_asis'], title:r => r.titulo, def:{tipo:'Visita de obra'} },
  proveedores:{ label:'Proveedores', one:'proveedor', sub:'Contratistas, carpinteros, vidrieros y tiendas con los que trabaja el estudio.', fields:[
    {k:'nombre',l:'Nombre',req:1,wide:1},{k:'rubro',l:'Rubro'},{k:'contacto',l:'Persona de contacto'},{k:'telefono',l:'Teléfono',t:'tel'},{k:'email',l:'Correo',t:'email'},
    {k:'documento',l:'RUC'},{k:'notas',l:'Notas',t:'textarea',wide:1}],
    cols:['_prov','rubro','contacto','telefono','_comprasProv'], title:r => r.nombre },
  compras:{ label:'Compras y pedidos', one:'compra', sub:'Cotizaciones, pedidos y pagos a proveedores por obra.', fields:[
    {k:'descripcion',l:'Descripción',req:1,wide:1},{k:'obra',l:'Obra',t:'ref',ref:'obras'},{k:'proveedor',l:'Proveedor',t:'ref',ref:'proveedores'},
    {k:'fecha',l:'Fecha',t:'date'},{k:'monto',l:'Monto',t:'money'},{k:'estado',l:'Estado',t:'select',o:OPT.estadoCompra,badge:1},{k:'notas',l:'Notas',t:'textarea',wide:1}],
    cols:['descripcion','obra','proveedor','fecha','monto','estado'], title:r => r.descripcion, def:{estado:'Cotizando'} },
  documentos:{ label:'Documentos', one:'documento', sub:'Planos, contratos y presupuestos por obra, con su versión vigente.', fields:[
    {k:'nombre',l:'Nombre del documento',req:1,wide:1},{k:'obra',l:'Obra',t:'ref',ref:'obras'},{k:'categoria',l:'Categoría',t:'select',o:OPT.catDoc},
    {k:'version',l:'Versión'},{k:'fecha',l:'Fecha',t:'date'},{k:'enlace',l:'Enlace (Google Drive, Dropbox…)',t:'url',wide:1},{k:'notas',l:'Notas',t:'textarea',wide:1}],
    cols:['_doc','obra','categoria','version','fecha','enlace'], title:r => r.nombre, def:{categoria:'Plano',version:'v1'} },
  finanzas:{ label:'Cobros de honorarios', one:'cobro', sub:'', fields:[
    {k:'concepto',l:'Concepto',req:1,wide:1},{k:'obra',l:'Obra',t:'ref',ref:'obras',req:1},{k:'fecha',l:'Fecha',t:'date'},{k:'monto',l:'Monto',t:'money',req:1},
    {k:'estado',l:'Estado',t:'select',o:OPT.estadoCobro,badge:1},{k:'medio',l:'Medio de pago',t:'select',o:OPT.medio},{k:'comprobante',l:'Comprobante (factura / RH)'}],
    cols:['concepto','obra','fecha','monto','estado','medio'], title:r => r.concepto, def:{estado:'Cobrado',medio:'Transferencia'} },
};
const BADGE = {'En obra':'warn','Diseño':'info','Licitación':'vio','En pausa':'','Finalizada':'ok','Por hacer':'info','En curso':'warn','En revisión':'vio','Hecha':'ok','Atrasada':'bad',
  'Cotizando':'','Pedido':'info','Recibido':'vio','Pagado':'ok','Cobrado':'ok','Por cobrar':'warn','pendiente':'warn','aprobado':'ok','rechazado':'bad'};
const FEM = new Set(['obras','tareas','visitas','compras']);
const nuevo = col => (FEM.has(col) ? 'Nueva ' : 'Nuevo ') + SCHEMA[col].one;
const badge = v => v ? `<span class="badge ${BADGE[v] ? 'b-' + BADGE[v] : ''}">${esc(v)}</span>` : '—';

const SECTIONS = [
  {id:'panel',l:'Panel'},{id:'clientes',l:'Clientes'},{id:'obras',l:'Obras'},{id:'tareas',l:'Tareas'},{id:'agenda',l:'Agenda y visitas'},
  {id:'proveedores',l:'Proveedores'},{id:'compras',l:'Compras y pedidos'},{id:'documentos',l:'Documentos'},{id:'finanzas',l:'Finanzas'},
  {id:'equipo',l:'Equipo'},{id:'ajustes',l:'Ajustes'}];
const SEC_COL = {clientes:'clientes',obras:'obras',tareas:'tareas',agenda:'visitas',proveedores:'proveedores',compras:'compras',documentos:'documentos',finanzas:'finanzas'};

/* ================= Estado ================= */
const S = {
  mode: FB_CFG ? 'firebase' : 'demo', screen:'loading', user:null, me:null, members:[], settings:{}, data:{},
  ui:{ sec: store.get('noz-sec', 'panel'), view: store.get('noz-view', {obras:'lista', tareas:'lista'}), q:{}, ft:'pendientes', mias:false, cal:null, calSel:today(), gq:'', notif:false, draft:'' },
  ficha:null, unlocked:new Set(sstore.get('noz-unlocked', [])),
};
COLS.forEach(c => S.data[c] = []);

/* ================= Permisos ================= */
const rol = () => S.me?.rol;
const isAdmin = () => ['titular','admin'].includes(rol());
const isTitular = () => rol() === 'titular';
const canFinance = isAdmin;
function canSee(sec) {
  const r = rol(); if (['titular','admin'].includes(r)) return true;
  if (['finanzas','equipo','ajustes'].includes(sec)) return false;
  if (r === 'arquitecto') return true;
  if (r === 'colaborador') return sec !== 'clientes';
  if (r === 'invitado') return ['panel','obras','tareas','agenda','documentos'].includes(sec);
  return false;
}
function canEdit(col) {
  const r = rol(); if (['titular','admin'].includes(r)) return true;
  if (r === 'arquitecto') return col !== 'finanzas';
  if (r === 'colaborador') return ['tareas','visitas','documentos','compras','avisos'].includes(col);
  return false;
}
const canComment = () => rol() && rol() !== 'invitado' && rol() !== 'pendiente';
const scoped = () => ['colaborador','invitado'].includes(rol());
function myObraIds() { return new Set(S.data.obras.filter(o => (S.me.obras || []).includes(o.id) || (o.equipo || []).includes(S.me.id)).map(o => o.id)); }
function rows(col) {
  const r = S.data[col] || []; if (!scoped()) return r;
  const ids = myObraIds();
  if (col === 'obras') return r.filter(o => ids.has(o.id));
  if (col === 'tareas') return r.filter(t => ids.has(t.obra) || t.responsable === S.me.id);
  if (['visitas','documentos','compras','finanzas'].includes(col)) return r.filter(x => ids.has(x.obra) || (x.asistentes || []).includes(S.me.id));
  if (col === 'clientes') { const cl = new Set(rows('obras').map(o => o.cliente)); return r.filter(c => cl.has(c.id)); }
  return r;
}
const approved = () => S.members.filter(m => m.estado === 'aprobado');
const member = id => S.members.find(m => m.id === id);
const byId = (col, id) => (S.data[col] || []).find(x => x.id === id);

/* ================= Datos: modo demostración ================= */
const Demo = {
  KEY:'noz-demo-v1',
  start() {
    let st = store.get(this.KEY, null);
    if (!st || !st.members) st = seed();
    S.settings = st.settings; S.members = st.members;
    S.data = Object.fromEntries(COLS.map(c => [c, (st.data && st.data[c]) || []]));
    S.me = S.members.find(m => m.id === st.meId) || S.members[0];
    S.user = { displayName:S.me.nombre, email:S.me.email };
    this.save(); showApp();
  },
  save() { store.set(this.KEY, { settings:S.settings, members:S.members, data:S.data, meId:S.me?.id }); },
  async add(col, o) { S.data[col].push(o); this.save(); render(); },
  async addMany(col, list) { S.data[col].push(...list); this.save(); render(); },
  async update(col, id, p) { const r = byId(col, id); if (r) Object.assign(r, p); this.save(); render(); },
  async remove(col, id) { S.data[col] = S.data[col].filter(x => x.id !== id); this.save(); render(); },
  async saveSettings(p) { Object.assign(S.settings, p); this.save(); render(); },
  async setMember(id, p) { const m = member(id); if (m) Object.assign(m, p); this.save(); render(); },
  async removeMember(id) { S.members = S.members.filter(m => m.id !== id); this.save(); render(); },
  logout() { S.me = null; showLogin(); },
  reset() { try { localStorage.removeItem(this.KEY); } catch {} this.start(); },
};

/* ================= Datos: Firebase (Google + Firestore) ================= */
const Fire = {
  unsubs:[], subscribed:false, rolSub:null,
  async start() {
    showLoading('Conectando…');
    const v = '10.12.2', base = `https://www.gstatic.com/firebasejs/${v}/`;
    try {
      const [A, Au, F] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
      this.F = F; this.Au = Au;
      const app = A.initializeApp(FB_CFG);
      this.auth = Au.getAuth(app); this.auth.languageCode = 'es';
      try { this.db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
      catch { this.db = F.getFirestore(app); }
      Au.getRedirectResult(this.auth).catch(e => toast('No se pudo iniciar sesión: ' + e.code));
      Au.onAuthStateChanged(this.auth, u => this.onUser(u));
    } catch (e) { console.error(e); showMsg('No se pudo conectar', 'Revisa tu conexión a internet y la configuración de Firebase (firebase-config.js).'); }
  },
  async login() {
    const p = new this.Au.GoogleAuthProvider(); p.setCustomParameters({ prompt:'select_account' });
    try { await this.Au.signInWithPopup(this.auth, p); }
    catch (e) {
      if (['auth/popup-blocked','auth/operation-not-supported-in-environment','auth/cancelled-popup-request'].includes(e.code)) return this.Au.signInWithRedirect(this.auth, p);
      if (e.code !== 'auth/popup-closed-by-user') toast('No se pudo iniciar sesión: ' + e.code);
    }
  },
  logout() { this.stop(); return this.Au.signOut(this.auth); },
  stop() { this.unsubs.forEach(u => { try { u(); } catch {} }); this.unsubs = []; this.subscribed = false; },
  ref(...p) { return this.F.doc(this.db, 'workspaces', WS_ID, ...p); },
  wsRef() { return this.F.doc(this.db, 'workspaces', WS_ID); },
  async onUser(u) {
    this.stop(); S.user = u;
    if (!u) { S.me = null; return showLogin(); }
    showLoading('Abriendo el espacio de NOZ…');
    const F = this.F, meRef = this.ref('members', u.uid);
    try {
      let snap = null; try { snap = await F.getDoc(meRef); } catch {}
      if (!snap || !snap.exists()) {
        const email = (u.email || '').toLowerCase();
        const base = { nombre:u.displayName || email, email, foto:u.photoURL || '', alias:aliasFrom(u.displayName || email), obras:[], creado:nowISO() };
        if (TITULAR_EMAIL && email === TITULAR_EMAIL) {
          let ws = null; try { ws = await F.getDoc(this.wsRef()); } catch {}
          if (!ws || !ws.exists()) await F.setDoc(this.wsRef(), { owner:u.uid, nombre:'NOZ Arquitectos', moneda:'S/', restringidas:[], pinHash:'' });
          await F.setDoc(meRef, { ...base, rol:'titular', estado:'aprobado' });
        } else if (hasInvite()) {
          await F.setDoc(meRef, { ...base, rol:'pendiente', estado:'pendiente' });
        } else { return showMsg('Necesitas una invitación', `Tu cuenta ${esc(u.email)} todavía no pertenece al espacio de NOZ Arquitectos. Pide al titular el enlace de invitación desde la sección Equipo.`, true); }
      }
      this.unsubs.push(F.onSnapshot(meRef, s => {
        if (!s.exists()) { this.stop(); return showMsg('Acceso retirado', 'El titular quitó tu acceso a este espacio.', true); }
        const m = { id:s.id, ...s.data() }; const prevRol = S.me?.rol; S.me = m;
        if (m.estado === 'rechazado') return showMsg('Solicitud no aprobada', 'El titular no aprobó tu acceso. Si es un error, escríbele directamente.', true);
        if (m.estado !== 'aprobado') return showMsg('Solicitud enviada', `Hola ${esc(m.alias)}. El titular de NOZ tiene que aprobar tu acceso y asignarte un rol. Esta pantalla se actualiza sola cuando lo haga.`, true);
        if (!this.subscribed || prevRol !== m.rol) this.subscribe(); else render();
      }, e => showMsg('Sin acceso', esc(e.message), true)));
    } catch (e) { console.error(e); showMsg('No se pudo abrir el espacio', esc(e.message || e), true); }
  },
  subscribe() {
    const F = this.F; const keepMe = this.unsubs.shift(); this.stop(); if (keepMe) this.unsubs.push(keepMe);
    this.subscribed = true; let first = true;
    this.unsubs.push(F.onSnapshot(this.wsRef(), s => { S.settings = s.data() || {}; render(); }));
    this.unsubs.push(F.onSnapshot(F.collection(this.db, 'workspaces', WS_ID, 'members'), s => { S.members = s.docs.map(d => ({ id:d.id, ...d.data() })); render(); }));
    COLS.forEach(col => {
      if (col === 'finanzas' && !canFinance()) { S.data.finanzas = []; return; }
      const cref = F.collection(this.db, 'workspaces', WS_ID, col);
      this.unsubs.push(F.onSnapshot(col === 'avisos' ? F.query(cref, F.where('para', '==', S.me.id)) : cref, s => {
        S.data[col] = s.docs.map(d => ({ id:d.id, ...d.data() })); render(); if (col === 'avisos' || S.openAviso) openPendingAviso();
      }, e => console.warn(col, e.code)));
    });
    if (first) { showApp(); first = false; }
  },
  clean(o) { const x = {}; Object.entries(o).forEach(([k, v]) => { if (v !== undefined && k !== 'id') x[k] = v; }); return x; },
  async add(col, o) { await this.F.setDoc(this.ref(col, o.id), this.clean(o)); },
  async addMany(col, list) { const b = this.F.writeBatch(this.db); list.slice(0, 450).forEach(o => b.set(this.ref(col, o.id), this.clean(o))); await b.commit(); if (list.length > 450) await this.addMany(col, list.slice(450)); },
  async update(col, id, p) { await this.F.updateDoc(this.ref(col, id), this.clean(p)); },
  async remove(col, id) { await this.F.deleteDoc(this.ref(col, id)); },
  async saveSettings(p) { await this.F.updateDoc(this.wsRef(), p); },
  async setMember(id, p) { await this.F.updateDoc(this.ref('members', id), p); },
  async removeMember(id) { await this.F.deleteDoc(this.ref('members', id)); },
};
const DB = S.mode === 'firebase' ? Fire : Demo;
const safe = fn => async (...a) => { try { return await fn(...a); } catch (e) { console.error(e); toast(e.code === 'permission-denied' ? 'Tu rol no permite este cambio.' : 'No se pudo guardar: ' + (e.message || e)); } };
const db = { add:safe((c, o) => DB.add(c, o)), addMany:safe((c, l) => DB.addMany(c, l)), update:safe((c, i, p) => DB.update(c, i, p)), remove:safe((c, i) => DB.remove(c, i)),
  saveSettings:safe(p => DB.saveSettings(p)), setMember:safe((i, p) => DB.setMember(i, p)), removeMember:safe(i => DB.removeMember(i)) };

function hasInvite() {
  const p = new URLSearchParams(location.search).get('invitacion');
  if (p) sstore.set('noz-inv', p);
  return (p || sstore.get('noz-inv', '')) === WS_ID;
}

/* ================= Pantallas ================= */
const root = () => $('#root');
function showLoading(t) { S.screen = 'loading'; root().innerHTML = `<div class="center"><div style="display:grid;gap:14px;justify-items:center">${LOGO}<div class="spin"></div><p class="muted">${esc(t)}</p></div></div>`; }
function showMsg(title, html, withLogout) {
  S.screen = 'msg';
  root().innerHTML = `<div class="center"><div class="card" style="max-width:460px;display:grid;gap:14px;justify-items:center;padding:28px">${LOGO}<h2>${esc(title)}</h2><p class="muted" style="margin:0">${html}</p>
  ${withLogout ? `<button class="btn" data-act="logout">${ic('out')} Salir y usar otra cuenta</button>` : ''}</div></div>`;
}
function showLogin() {
  S.screen = 'login';
  const fb = S.mode === 'firebase';
  root().innerHTML = `<div class="login">
   <div class="login-art">${LOGO}
    <div class="mosaic">${OBRAS_NOZ.map(([f, n, m]) => `<figure class="tile"><img src="img/${f}.jpg" alt="${esc(n)}" loading="lazy"><figcaption><b>${esc(n)}</b>${esc(m)}</figcaption></figure>`).join('')}</div>
    <div class="claim"><h1>Lo que <em>prometemos</em> es lo que <em>construimos</em>.</h1><p>Clientes, obras, tareas, visitas, proveedores y honorarios del estudio, en un solo lugar y con un mismo equipo.</p></div>
   </div>
   <div class="login-box">
    <div class="eyebrow">Espacio de trabajo</div>
    <h2>Hola de nuevo.</h2>
    <p class="muted" style="margin:0">Entra con tu cuenta de Google. Si te invitaron, usa el mismo correo que compartiste con el titular de NOZ.</p>
    <button class="gbtn" data-act="login" ${fb ? '' : 'disabled'}>${GOOGLE_G} Continuar con Google</button>
    ${fb ? '' : `<div class="note"><b>Modo demostración.</b> El acceso con Google se activa cuando el sistema se publica con su configuración de Firebase. Mientras tanto puedes probar todo con datos de ejemplo guardados solo en este navegador.</div>
    <button class="btn dark" data-act="demo" style="justify-content:center;min-height:48px">${ic('eye')} Probar con datos de ejemplo</button>`}
    ${hasInvite() ? `<div class="note">Tienes una <b>invitación al espacio de NOZ</b>. Al entrar, el titular recibirá tu solicitud.</div>` : ''}
    <div class="login-foot">NOZ GLOBAL SOLUTIONS S.A.C. · Lima, Perú<br>Arquitectura · Interiorismo · Ingeniería · Construcción</div>
   </div></div>`;
}
function showApp() {
  S.screen = 'app';
  root().innerHTML = `<div class="app">
   <aside class="side" id="side"></aside>
   <div class="main">
    <div id="demobar"></div>
    <header class="top">
      <button class="ibtn menu" data-act="menu" aria-label="Menú">${ic('menu')}</button>
      <div class="gsearch">${ic('search')}<input id="gq" data-keep="gq" placeholder="Buscar clientes, obras, tareas, documentos…" autocomplete="off"><div class="gres" id="gres" hidden></div></div>
      <span class="sp"></span>
      <button class="ibtn hide-m" data-act="theme" aria-label="Tema claro u oscuro">${ic('moon')}</button>
      <div style="position:relative"><button class="ibtn" data-act="bell" id="bell" aria-label="Notificaciones">${ic('bell')}</button><div id="notif"></div></div>
    </header>
    <main class="content" id="content"></main>
   </div>
   <nav class="bottom" id="bottom"></nav>
  </div><div id="drawer"></div>`;
  if (!canSee(S.ui.sec)) S.ui.sec = 'panel';
  render();
}

/* ================= Render ================= */
let rq = 0;
function render() { if (S.screen !== 'app' || !S.me) return; cancelAnimationFrame(rq); rq = requestAnimationFrame(renderNow); }
function renderNow() {
  if (S.screen !== 'app') return;
  renderSide(); renderTopBits();
  const main = $('#content'); const a = document.activeElement;
  const key = a && a.dataset && a.dataset.keep && main.contains(a) ? a.dataset.keep : null;
  const sel = key ? [a.selectionStart, a.selectionEnd] : null;
  main.innerHTML = renderSection();
  if (key) { const n = main.querySelector(`[data-keep="${key}"]`); if (n) { n.focus(); try { n.setSelectionRange(...sel); } catch {} } }
  afterRender();
  renderFicha();
}
function renderSide() {
  const r = S.settings.restringidas || [];
  const items = SECTIONS.filter(s => canSee(s.id));
  const nav = items.map((s, i) => `${s.id === 'finanzas' || (s.id === 'equipo' && !items.some(x => x.id === 'finanzas')) ? '<div class="sep"></div>' : ''}<button class="${S.ui.sec === s.id ? 'on' : ''}" data-act="nav" data-sec="${s.id}">${ic(s.id)}<span>${s.l}</span>${r.includes(s.id) ? `<span class="lock">${ic(S.unlocked.has(s.id) ? 'unlock' : 'lock')}</span>` : ''}</button>`).join('');
  const m = S.me;
  $('#side').innerHTML = `${LOGO}<nav class="nav">${nav}</nav>
   <div class="me">${avatar(m)}<div class="who"><b>${esc(m.nombre)}</b><span class="role">${ROLES[m.rol] || m.rol}</span></div>
   <button class="ibtn" data-act="logout" title="Salir" aria-label="Salir">${ic('out')}</button></div>`;
  const quick = ['panel','obras','tareas','agenda'].filter(canSee);
  $('#bottom').innerHTML = quick.map(id => `<button class="${S.ui.sec === id ? 'on' : ''}" data-act="nav" data-sec="${id}">${ic(id)}<span>${id === 'agenda' ? 'Agenda' : SECTIONS.find(s => s.id === id).l}</span></button>`).join('') + `<button data-act="menu">${ic('more')}<span>Más</span></button>`;
  $('#demobar').innerHTML = S.mode === 'demo' ? `<div class="demo-bar"><b>Modo demostración</b><span class="dtxt">Los datos son de ejemplo y se guardan solo en este navegador.</span>${m.id !== S.members[0]?.id ? `<span>· Viendo como <b>${esc(m.nombre)}</b> (${ROLES[m.rol]})</span><button data-act="as" data-id="${S.members[0].id}">Volver a titular</button>` : ''}</div>` : '';
}
function renderTopBits() {
  const n = myAvisos().filter(a => !a.leido).length;
  const b = $('#bell'); if (b) b.innerHTML = ic('bell') + (n ? `<span class="dot">${n}</span>` : '');
  const box = $('#notif'); if (!box) return;
  if (!S.ui.notif) { box.innerHTML = ''; return; }
  const list = myAvisos().sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '')).slice(0, 30);
  box.innerHTML = `<div class="notif"><div class="card-h" style="padding:12px 14px;margin:0;border-bottom:1px solid var(--line)"><h3>Notificaciones</h3>${n ? '<button class="btn sm ghost" data-act="readall">Marcar leídas</button>' : ''}</div>
   ${list.length ? list.map(a => `<button class="n-it ${a.leido ? '' : 'unread'}" data-act="aviso" data-id="${a.id}">${avatar(member(a.de), 'sm')}<span><span>${esc(a.texto)}</span><small>${fmtWhen(a.fecha)}</small></span></button>`).join('') : '<div class="empty"><b>Sin notificaciones</b>Aquí verás cuando alguien te mencione con @ o te asigne una tarea.</div>'}</div>`;
}
const myAvisos = () => (S.data.avisos || []).filter(a => a.para === S.me?.id);
function fmtWhen(iso) { if (!iso) return ''; const d = new Date(iso); const diff = (Date.now() - d) / 6e4; if (diff < 1) return 'ahora'; if (diff < 60) return `hace ${Math.round(diff)} min`; if (diff < 1440) return `hace ${Math.round(diff / 60)} h`; return d.toLocaleDateString('es-PE', { day:'numeric', month:'short' }); }
function avatar(m, cls = '') { if (!m) return `<span class="av ${cls}">?</span>`; return `<span class="av ${cls}" style="background:${avColor(m.id)}" title="${esc(m.nombre)}">${m.foto ? `<img src="${esc(m.foto)}" alt="" referrerpolicy="no-referrer">` : esc(initials(m.nombre))}</span>`; }
const mname = id => { const m = member(id); return m ? m.nombre : ''; };

function renderSection() {
  const sec = S.ui.sec;
  if (!canSee(sec)) return emptyState('Sin acceso', 'Tu rol no permite ver esta sección.');
  if (isLocked(sec)) return lockView(sec);
  switch (sec) {
    case 'panel': return viewPanel();
    case 'obras': return viewObras();
    case 'tareas': return viewTareas();
    case 'agenda': return viewAgenda();
    case 'finanzas': return viewFinanzas();
    case 'equipo': return viewEquipo();
    case 'ajustes': setTimeout(renderPushCard); return viewAjustes();
    default: return viewGeneric(SEC_COL[sec], sec);
  }
}
const emptyState = (t, s) => `<div class="empty"><b>${esc(t)}</b>${s || ''}</div>`;
function head(sec, title, sub, extra = '') {
  return `<header class="sec-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="sec-actions">${extra}${restrictBtn(sec)}</div></header>`;
}
function restrictBtn(sec) {
  if (!isAdmin() || sec === 'panel') return '';
  const on = (S.settings.restringidas || []).includes(sec);
  return on ? `<button class="btn" data-act="relock" data-sec="${sec}" title="Vuelve a pedir el PIN">${ic('lock')} Bloquear</button><button class="btn ghost" data-act="restrict" data-sec="${sec}" title="Quitar restricción">${ic('unlock')}</button>`
            : `<button class="btn ghost" data-act="restrict" data-sec="${sec}" title="Pedir PIN para ver esta sección">${ic('lock')} Restringir con PIN</button>`;
}
function stdActions(col) {
  return `${canEdit(col) ? `<button class="btn" data-act="import" data-col="${col}">${ic('up')} Importar</button>` : ''}
   <button class="btn" data-act="export" data-col="${col}">${ic('down')} Exportar</button>
   ${canEdit(col) ? `<button class="btn pri" data-act="new" data-col="${col}">${ic('plus')} ${nuevo(col)}</button>` : ''}`;
}
function searchBox(col, ph) { return `<div class="search">${ic('search')}<input data-q="${col}" data-keep="q-${col}" value="${esc(S.ui.q[col] || '')}" placeholder="${esc(ph)}"></div>`; }
function filterQ(col, list) {
  const q = norm(S.ui.q[col]); if (!q) return list;
  const sc = SCHEMA[col];
  return list.filter(r => sc.fields.some(f => norm(f.t === 'ref' ? refLabel(f.ref, r[f.k]) : f.t === 'member' ? mname(r[f.k]) : r[f.k]).includes(q)));
}

/* ---------- celdas ---------- */
function refLabel(col, id) {
  const r = byId(col, id); if (!r) return '';
  if (col === 'obras') return `${r.codigo ? r.codigo + ' · ' : ''}${r.nombre}`;
  return r.nombre || r.titulo || r.descripcion || r.concepto || '';
}
const obraShort = id => { const o = byId('obras', id); return o ? o.nombre : ''; };
function progress(obraId) { const t = S.data.tareas.filter(x => x.obra === obraId); const d = t.filter(x => x.estado === 'Hecha').length; return { t:t.length, d, p:t.length ? Math.round(d / t.length * 100) : 0 }; }
const isLate = t => t.estado !== 'Hecha' && t.vence && t.vence < today();
const VIRT = {
  _cliente:{ l:'Cliente', r:r => `<b class="lnk" data-act="ficha" data-col="clientes" data-id="${r.id}">${esc(r.nombre)}</b><small>${esc(r.tipo || '')}${r.documento ? ' · ' + esc(r.documento) : ''}</small>` },
  _obrasCli:{ l:'Obras', r:r => { const n = S.data.obras.filter(o => o.cliente === r.id).length; return n ? `${n} obra${n > 1 ? 's' : ''}` : '—'; } },
  _obra:{ l:'Obra', r:r => `<b class="lnk" data-act="ficha" data-col="obras" data-id="${r.id}">${esc(r.nombre)}</b><small><span class="mono">${esc(r.codigo || '')}</span>${r.tipologia ? ' · ' + esc(r.tipologia) : ''}</small>` },
  _avance:{ l:'Avance de tareas', r:r => { const p = progress(r.id); return `<div class="prog"><div class="bar ${p.p === 100 ? 'ok' : ''}"><i style="width:${p.p}%"></i></div><span class="nowrap">${p.d}/${p.t}</span></div>`; } },
  _tarea:{ l:'Tarea', r:r => `<div class="tcell">${canEdit('tareas') ? `<button class="cb ${r.estado === 'Hecha' ? 'on' : ''}" data-act="done" data-id="${r.id}" aria-label="Marcar como hecha">${r.estado === 'Hecha' ? ic('check') : ''}</button>` : ''}<span><b class="lnk ${r.estado === 'Hecha' ? 'done-t' : ''}" data-act="ficha" data-col="tareas" data-id="${r.id}">${esc(r.titulo)}</b>${(r.comentarios || []).length ? `<small>${r.comentarios.length} comentario${r.comentarios.length > 1 ? 's' : ''}</small>` : ''}</span></div>` },
  _vence:{ l:'Vence', r:r => `<span class="nowrap ${isLate(r) ? 'late' : ''}">${fmtDate(r.vence)}</span>` },
  _prio:{ l:'Prioridad', r:r => `<span class="prio ${esc(r.prioridad)}">${esc(r.prioridad || '—')}</span>` },
  _estadoT:{ l:'Estado', r:r => isLate(r) ? badge('Atrasada') : badge(r.estado) },
  _visita:{ l:'Visita', r:r => `<b class="lnk" data-act="ficha" data-col="visitas" data-id="${r.id}">${esc(r.titulo)}</b><small class="nowrap">${fmtDate(r.fecha)}${r.hora ? ' · ' + esc(r.hora) : ''}</small>` },
  _asis:{ l:'Asistentes', r:r => `<span style="display:inline-flex;gap:2px">${(r.asistentes || []).map(id => avatar(member(id), 'sm')).join('') || '—'}</span>` },
  _prov:{ l:'Proveedor', r:r => `<b class="lnk" data-act="ficha" data-col="proveedores" data-id="${r.id}">${esc(r.nombre)}</b><small>${esc(r.email || '')}</small>` },
  _comprasProv:{ l:'Compras', r:r => { const c = S.data.compras.filter(x => x.proveedor === r.id); return c.length ? `<span class="nowrap">${c.length} · ${money(sum(c, x => x.monto))}</span>` : '—'; } },
  _doc:{ l:'Documento', r:r => `<b class="lnk" data-act="ficha" data-col="documentos" data-id="${r.id}">${esc(r.nombre)}</b>` },
};
function cell(col, key, r) {
  if (VIRT[key]) return VIRT[key].r(r);
  const f = SCHEMA[col].fields.find(x => x.k === key); const v = r[key];
  if (!f) return esc(v);
  switch (f.t) {
    case 'ref': return v && byId(f.ref, v) ? `<span class="lnk" data-act="ficha" data-col="${f.ref}" data-id="${esc(v)}">${esc(f.ref === 'obras' ? obraShort(v) : refLabel(f.ref, v))}</span>` : '—';
    case 'member': return v ? `<span style="display:inline-flex;gap:6px;align-items:center">${avatar(member(v), 'sm')}${esc(mname(v))}</span>` : '—';
    case 'members': return (v || []).map(id => avatar(member(id), 'sm')).join('') || '—';
    case 'date': return `<span class="nowrap">${fmtDate(v)}</span>`;
    case 'money': return `<span class="nowrap">${v !== '' && v != null ? money(v) : '—'}</span>`;
    case 'url': return v ? `<a href="${esc(safeUrl(v))}" target="_blank" rel="noopener" class="btn sm">${ic('ext')} Abrir</a>` : '—';
    case 'select': return f.badge ? badge(v) : esc(v || '—');
    default: return v ? esc(v) : '—';
  }
}
const safeUrl = u => /^(https?:|mailto:|tel:)/i.test(String(u).trim()) ? String(u).trim() : 'https://' + String(u).trim().replace(/^\/+/, '');
const colLabel = (col, key) => VIRT[key] ? VIRT[key].l : (SCHEMA[col].fields.find(f => f.k === key) || {}).l || key;
function table(col, list, cols = SCHEMA[col].cols) {
  if (!list.length) return `<div class="card">${emptyState(`Aún no hay ${SCHEMA[col].label.toLowerCase()}`, canEdit(col) ? `Crea el primero con «${nuevo(col)}» o impórtalos desde Excel.` : '')}</div>`;
  const numCols = ['monto','honorarios'];
  return `<div class="tblw"><table class="tbl stack"><thead><tr>${cols.map(k => `<th class="${numCols.includes(k) ? 'num' : ''}">${colLabel(col, k)}</th>`).join('')}<th></th></tr></thead><tbody>
   ${list.map(r => `<tr>${cols.map((k, i) => `<td class="${i === 0 ? 'first' : ''} ${numCols.includes(k) ? 'num' : ''}" data-l="${esc(colLabel(col, k))}">${cell(col, k, r)}</td>`).join('')}
   <td class="act"><button class="btn sm" data-act="ficha" data-col="${col}" data-id="${r.id}">Abrir ficha</button>${canEdit(col) ? ` <button class="btn sm ghost" data-act="edit" data-col="${col}" data-id="${r.id}" aria-label="Editar">${ic('edit')}</button> <button class="btn sm ghost danger" data-act="del" data-col="${col}" data-id="${r.id}" aria-label="Eliminar">${ic('trash')}</button>` : ''}</td></tr>`).join('')}
  </tbody></table></div>`;
}
const byDate = k => (a, b) => String(a[k] || '9999').localeCompare(String(b[k] || '9999'));
const byCreated = (a, b) => String(b.creado || '').localeCompare(String(a.creado || ''));

/* ---------- Genérico ---------- */
function viewGeneric(col, sec) {
  const sc = SCHEMA[col];
  let list = filterQ(col, rows(col).slice());
  list.sort(col === 'compras' || col === 'documentos' ? (a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')) : (a, b) => String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es'));
  return head(sec, sc.label, sc.sub, stdActions(col)) +
    `<div class="toolbar">${searchBox(col, `Buscar en ${sc.label.toLowerCase()}…`)}<span class="count">${list.length} ${list.length === 1 ? sc.one : sc.label.toLowerCase()}</span></div>` + table(col, list);
}

/* ---------- Panel ---------- */
function viewPanel() {
  const h = new Date().getHours(); const saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  const d = new Date(); const fecha = `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
  const obras = rows('obras'), activas = obras.filter(o => !['Finalizada'].includes(o.estado));
  const enObra = obras.filter(o => o.estado === 'En obra');
  const tareas = rows('tareas'), pend = tareas.filter(t => t.estado !== 'Hecha'), late = pend.filter(isLate);
  const mias = pend.filter(t => t.responsable === S.me.id);
  const t7 = addDays(7);
  const semana = events().filter(e => e.d >= today() && e.d <= t7).sort((a, b) => (a.d + (a.t || '')).localeCompare(b.d + (b.t || '')));
  const visitas7 = semana.filter(e => e.kind === 'visita').length;
  let finK = '';
  if (canFinance()) {
    const f = finTotals(); const mes = today().slice(0, 7);
    const cobMes = sum(S.data.finanzas.filter(x => x.estado === 'Cobrado' && String(x.fecha).startsWith(mes)), x => x.monto);
    finK = `<div class="kpi"><span>Cobrado en ${MESES[d.getMonth()]}</span><b>${money(cobMes)}</b><small>Por cobrar: ${money(f.pend)}</small></div>`;
  } else finK = `<div class="kpi"><span>Documentos</span><b>${rows('documentos').length}</b><small>en tus obras</small></div>`;
  const urgentes = pend.filter(t => isLate(t) || t.prioridad === 'Urgente' || (t.vence && t.vence <= addDays(3))).sort(byDate('vence')).slice(0, 7);
  const pil = PILARES[(new Date().getDate()) % PILARES.length];
  return `<header class="sec-head"><div><div class="eyebrow" style="margin-bottom:10px">${esc(S.settings.nombre || 'NOZ arquitectos')} · ${fecha}</div><h1>${saludo}, ${esc(S.me.alias || aliasFrom(S.me.nombre))}</h1><p>Esto es lo que toca hoy en el estudio.</p></div>
   <div class="sec-actions">${canEdit('tareas') ? `<button class="btn" data-act="new" data-col="tareas">${ic('plus')} Tarea</button>` : ''}${canEdit('visitas') ? `<button class="btn" data-act="new" data-col="visitas">${ic('plus')} Visita</button>` : ''}${canEdit('obras') ? `<button class="btn pri" data-act="new" data-col="obras">${ic('plus')} Nueva obra</button>` : ''}</div></header>
  <div class="kpis">
   <div class="kpi hl"><i class="tick"></i><span>Obras activas</span><b>${activas.length}</b><small>${enObra.length} en ejecución · ${Math.round(sum(enObra, o => o.superficie)).toLocaleString('es-PE')} m²</small></div>
   <div class="kpi"><span>Tareas pendientes</span><b>${pend.length}</b><small>${late.length ? `<span class="late">${late.length} atrasada${late.length > 1 ? 's' : ''}</span>` : 'ninguna atrasada'} · ${mias.length} tuyas</small></div>
   <div class="kpi"><span>Visitas en 7 días</span><b>${visitas7}</b><small>${semana.length} eventos en la semana</small></div>
   ${finK}
  </div>
  <div class="grid2">
   <div class="stackv">
    <section class="card"><div class="card-h"><h2>Obras en curso</h2><button class="btn sm ghost" data-act="nav" data-sec="obras">Ver todas ${ic('right')}</button></div>
     ${activas.length ? `<div class="rows">${activas.sort(byDate('entrega')).map(o => { const p = progress(o.id); return `<div class="row" data-act="ficha" data-col="obras" data-id="${o.id}">
      <div class="grow"><b>${esc(o.nombre)}</b><small><span class="mono">${esc(o.codigo || '')}</span> · ${esc(o.etapa || '')} · entrega ${fmtDate(o.entrega)}</small></div>
      <div style="width:120px" class="prog"><div class="bar ${p.p === 100 ? 'ok' : ''}"><i style="width:${p.p}%"></i></div><span>${p.p}%</span></div>${badge(o.estado)}</div>`; }).join('')}</div>` : emptyState('Aún no hay obras en curso', 'Crea la primera con «Nueva obra». Lo que prometemos es lo que construimos.')}
    </section>
    <section class="card"><div class="card-h"><h2>Requiere atención</h2><button class="btn sm ghost" data-act="nav" data-sec="tareas">Ver tareas ${ic('right')}</button></div>
     ${urgentes.length ? `<div class="rows">${urgentes.map(t => `<div class="row" data-act="ficha" data-col="tareas" data-id="${t.id}"><div class="grow"><b>${esc(t.titulo)}</b><small>${esc(obraShort(t.obra))}${t.responsable ? ' · ' + esc(mname(t.responsable)) : ''}</small></div><span class="nowrap small ${isLate(t) ? 'late' : 'muted'}">${fmtDate(t.vence)}</span>${isLate(t) ? badge('Atrasada') : `<span class="prio ${esc(t.prioridad)}">${esc(t.prioridad)}</span>`}</div>`).join('')}</div>` : emptyState('Todo al día', 'No hay tareas atrasadas ni urgentes.')}
    </section>
   </div>
   <div class="stackv"><section class="card"><div class="card-h"><h2>Esta semana</h2><button class="btn sm ghost" data-act="nav" data-sec="agenda">Agenda ${ic('right')}</button></div>
    ${semana.length ? `<div class="rows">${semana.map(e => { const dd = parseISO(e.d); return `<div class="row" data-act="ficha" data-col="${e.col}" data-id="${e.id}">
      <div class="date-tag"><b>${dd.getDate()}</b><small>${MES3[dd.getMonth()]}</small></div><div class="grow"><b>${esc(e.label)}</b><small>${e.kind === 'visita' ? 'Visita' : e.kind === 'tarea' ? 'Vence tarea' : 'Entrega de obra'}${e.t ? ' · ' + esc(e.t) : ''}${e.sub ? ' · ' + esc(e.sub) : ''}</small></div><i class="kind k-${e.kind}"></i></div>`; }).join('')}</div>` : emptyState('Semana libre', 'No hay visitas, entregas ni vencimientos en los próximos 7 días.')}
   </section>
   <section class="card motto"><div class="eyebrow">Cómo trabajamos en NOZ</div><p>${esc(pil[0])}</p><small>${esc(pil[1])}</small></section></div>
  </div>`;
}

/* ---------- Obras ---------- */
function viewObras() {
  const v = S.ui.view.obras || 'lista';
  let list = filterQ('obras', rows('obras').slice()).sort((a, b) => String(a.codigo || '').localeCompare(String(b.codigo || '')));
  const all = rows('obras'); const c = s => all.filter(o => o.estado === s);
  const m2 = Math.round(sum(c('En obra'), o => o.superficie));
  const seg = [['lista','list','Lista'],['tablero','kanban','Tablero'],['cronograma','gantt','Cronograma'],['tarjetas','cards','Tarjetas']].map(([id, i, l]) => `<button class="${v === id ? 'on' : ''}" data-act="view" data-col="obras" data-v="${id}">${ic(i)}${l}</button>`).join('');
  let body;
  if (v === 'tablero') body = kanban('obras', 'estado', OPT.estadoObra, list, o => `<b>${esc(o.nombre)}</b><div class="meta"><span class="mono">${esc(o.codigo || '')}</span><span>${fmtDate(o.entrega)}</span></div><div class="prog"><div class="bar"><i style="width:${progress(o.id).p}%"></i></div><span>${progress(o.id).p}%</span></div>`);
  else if (v === 'cronograma') body = gantt(list);
  else if (v === 'tarjetas') body = obraCards(list);
  else body = table('obras', list);
  return head('obras', 'Proyectos y obras', SCHEMA.obras.sub, stdActions('obras')) +
   `<div class="kpis"><div class="kpi"><span>En obra</span><b>${c('En obra').length}</b><small>${m2.toLocaleString('es-PE')} m² en ejecución</small></div><div class="kpi"><span>Diseño</span><b>${c('Diseño').length}</b><small>anteproyecto y proyecto</small></div><div class="kpi"><span>Licitación</span><b>${c('Licitación').length}</b><small>comparando ofertas</small></div><div class="kpi"><span>Finalizadas</span><b>${c('Finalizada').length}</b><small>${c('En pausa').length} en pausa</small></div></div>
   <div class="toolbar"><div class="seg">${seg}</div>${searchBox('obras', 'Buscar por código, nombre, cliente o ubicación…')}<span class="count">${list.length} obras</span></div>${body}`;
}
function kanban(col, field, opts, list, cardFn) {
  const ed = canEdit(col);
  return `<div class="kanban">${opts.map(o => { const items = list.filter(r => (r[field] || opts[0]) === o); return `<div class="kcol" data-drop="${col}" data-field="${field}" data-val="${esc(o)}"><h3><span>${badge(o)}</span><span class="muted small">${items.length}</span></h3>
   ${items.map(r => `<div class="kcard" ${ed ? 'draggable="true"' : ''} data-drag="${r.id}" data-act="ficha" data-col="${col}" data-id="${r.id}">${cardFn(r)}</div>`).join('')}
   ${ed ? `<button class="btn sm ghost" data-act="new" data-col="${col}" data-preset='${esc(JSON.stringify({ [field]:o }))}'>${ic('plus')} Añadir</button>` : ''}</div>`; }).join('')}</div>`;
}
function gantt(list) {
  const items = list.filter(o => o.inicio && o.entrega);
  if (!items.length) return `<div class="card">${emptyState('Sin fechas', 'Agrega fecha de inicio y entrega a las obras para verlas en el cronograma.')}</div>`;
  let a = parseISO(items.reduce((m, o) => o.inicio < m ? o.inicio : m, items[0].inicio)), b = parseISO(items.reduce((m, o) => o.entrega > m ? o.entrega : m, items[0].entrega));
  const t = new Date(); if (t < a) a = t; if (t > b) b = t;
  a = new Date(a.getFullYear(), a.getMonth(), 1); b = new Date(b.getFullYear(), b.getMonth() + 1, 1);
  const span = b - a; const pct = d => ((parseISO(d) - a) / span * 100);
  const months = []; for (let d = new Date(a); d < b; d.setMonth(d.getMonth() + 1)) months.push(new Date(d));
  const showEvery = months.length > 14 ? 2 : 1;
  const mh = months.map((m, i) => `<span style="left:${(m - a) / span * 100}%">${i % showEvery === 0 ? MES3[m.getMonth()] + (m.getMonth() === 0 || i === 0 ? ' ' + String(m.getFullYear()).slice(2) : '') : ''}</span>`).join('');
  const grid = months.map(m => `<i class="g-grid" style="left:${(m - a) / span * 100}%"></i>`).join('');
  const tp = (t - a) / span * 100;
  return `<div class="gantt"><div class="g-in"><div class="g-head"><div style="padding:9px 12px;border-right:1px solid var(--line)">Obra</div><div class="g-months">${mh}</div></div>
   ${items.sort(byDate('inicio')).map(o => { const l = pct(o.inicio), w = Math.max(1.5, pct(o.entrega) - l); return `<div class="g-row"><div class="g-name" data-act="ficha" data-col="obras" data-id="${o.id}"><b>${esc(o.nombre)}</b><small>${fmtDate(o.inicio)} → ${fmtDate(o.entrega)}</small></div>
   <div class="g-track">${grid}<div class="g-bar st-${esc(String(o.estado || '').replace(/\s/g, '-'))}" style="left:${l}%;width:${w}%" data-act="ficha" data-col="obras" data-id="${o.id}" title="${esc(o.estado)}">${esc(o.etapa || o.estado || '')}</div><i class="g-today" style="left:${tp}%"></i></div></div>`; }).join('')}
  </div></div>`;
}
function plateSvg(seed) {
  let s = [...String(seed)].reduce((a, c) => a + c.charCodeAt(0), 7) % 2147483647 || 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const x = 40 + rnd() * 30, w = 120 + rnd() * 60, y = 22, h = 52; const cx = x + w * (.35 + rnd() * .3), cy = y + h * (.4 + rnd() * .3);
  return `<svg viewBox="0 0 300 92" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="var(--ink-3)" stroke-width="1.4"><rect x="${x}" y="${y}" width="${w}" height="${h}"/><path d="M${cx} ${y}V${y + h}M${x} ${cy}H${cx}"/><path d="M${x + w + 10} ${y}V${y + h}" stroke="var(--accent)" stroke-dasharray="2 3"/></g><rect x="${x + w + 30}" y="${y + 10}" width="${40 + rnd() * 40}" height="${h - 20}" fill="var(--line)"/></svg>`;
}
function obraCards(list) {
  if (!list.length) return `<div class="card">${emptyState('Sin obras', '')}</div>`;
  return `<div class="ocards">${list.map(o => { const p = progress(o.id); return `<article class="ocard" data-act="ficha" data-col="obras" data-id="${o.id}"><div class="plate">${plateSvg(o.id)}<span class="mono">${esc(o.codigo || '')}</span></div>
   <div class="body"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><h3>${esc(o.nombre)}</h3>${badge(o.estado)}</div>
   <dl><dt>Cliente</dt><dd>${esc(refLabel('clientes', o.cliente) || '—')}</dd><dt>Tipología</dt><dd>${esc(o.tipologia || '—')}</dd><dt>Etapa</dt><dd>${esc(o.etapa || '—')}</dd><dt>Superficie</dt><dd>${o.superficie ? num(o.superficie).toLocaleString('es-PE') + ' m²' : '—'}</dd><dt>Entrega</dt><dd>${fmtDate(o.entrega)}</dd></dl>
   <div class="prog"><div class="bar ${p.p === 100 ? 'ok' : ''}"><i style="width:${p.p}%"></i></div><span>${p.d}/${p.t} tareas</span></div></div></article>`; }).join('')}</div>`;
}

/* ---------- Tareas ---------- */
function viewTareas() {
  const v = S.ui.view.tareas || 'lista';
  let all = rows('tareas'); if (S.ui.mias) all = all.filter(t => t.responsable === S.me.id);
  const F = { pendientes:['Pendientes', t => t.estado !== 'Hecha'], 'Por hacer':['Por hacer', t => t.estado === 'Por hacer'], 'En curso':['En curso', t => t.estado === 'En curso'],
    'En revisión':['En revisión', t => t.estado === 'En revisión'], atrasadas:['Atrasadas', isLate], 'Hecha':['Hechas', t => t.estado === 'Hecha'], todas:['Todas', () => true] };
  const ft = F[S.ui.ft] ? S.ui.ft : 'pendientes';
  const chips = Object.entries(F).map(([k, [l, fn]]) => `<button class="chip ${ft === k ? 'on' : ''}" data-act="ft" data-v="${esc(k)}">${l}<em>${all.filter(fn).length}</em></button>`).join('');
  let list = filterQ('tareas', all.filter(v === 'tablero' ? () => true : F[ft][1]));
  const prioN = { Urgente:0, Alta:1, Media:2, Baja:3 };
  list.sort((a, b) => String(a.vence || '9999').localeCompare(String(b.vence || '9999')) || (prioN[a.prioridad] ?? 9) - (prioN[b.prioridad] ?? 9));
  const seg = [['lista','list','Lista'],['tablero','kanban','Tablero']].map(([id, i, l]) => `<button class="${v === id ? 'on' : ''}" data-act="view" data-col="tareas" data-v="${id}">${ic(i)}${l}</button>`).join('');
  const body = v === 'tablero' ? kanban('tareas', 'estado', OPT.estadoTarea, list, t => `<b class="${t.estado === 'Hecha' ? 'done-t' : ''}">${esc(t.titulo)}</b><div class="meta"><span>${esc(obraShort(t.obra))}</span><span class="${isLate(t) ? 'late' : ''}">${fmtDate(t.vence)}</span></div><div class="meta"><span class="prio ${esc(t.prioridad)}">${esc(t.prioridad || '')}</span>${t.responsable ? avatar(member(t.responsable), 'sm') : ''}</div>`) : table('tareas', list);
  return head('tareas', 'Tareas y entregables', SCHEMA.tareas.sub, stdActions('tareas')) +
   `${v === 'lista' ? `<div class="chips">${chips}</div>` : ''}<div class="toolbar"><div class="seg">${seg}</div>${searchBox('tareas', 'Buscar tarea, obra o responsable…')}<button class="chip ${S.ui.mias ? 'on' : ''}" data-act="mias">Solo mías</button><span class="count">${list.length} tareas</span></div>${body}`;
}

/* ---------- Agenda ---------- */
function events() {
  const ev = [];
  rows('visitas').forEach(v => v.fecha && ev.push({ d:v.fecha, t:v.hora, label:v.titulo, sub:obraShort(v.obra), kind:'visita', col:'visitas', id:v.id }));
  rows('tareas').filter(t => t.vence && t.estado !== 'Hecha').forEach(t => ev.push({ d:t.vence, label:t.titulo, sub:obraShort(t.obra), kind:'tarea', col:'tareas', id:t.id }));
  rows('obras').filter(o => o.entrega && o.estado !== 'Finalizada').forEach(o => ev.push({ d:o.entrega, label:'Entrega: ' + o.nombre, kind:'entrega', col:'obras', id:o.id }));
  return ev;
}
function viewAgenda() {
  const base = S.ui.cal ? parseISO(S.ui.cal + '-01') : new Date(); const y = base.getFullYear(), m = base.getMonth();
  const first = new Date(y, m, 1); const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
  const ev = events(); const byDay = {}; ev.forEach(e => (byDay[e.d] = byDay[e.d] || []).push(e));
  Object.values(byDay).forEach(l => l.sort((a, b) => (a.t || '99').localeCompare(b.t || '99')));
  let cells = ''; const td = today();
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const iso = isoLocal(d); const l = byDay[iso] || [];
    if (i >= 35 && d.getMonth() !== m) break;
    cells += `<div class="cal-d ${d.getMonth() !== m ? 'out' : ''} ${iso === td ? 'today' : ''} ${iso === S.ui.calSel ? 'sel' : ''}" data-act="day" data-d="${iso}"><span class="n">${d.getDate()}</span>
     ${l.slice(0, 3).map(e => `<span class="ev ${e.kind}">${e.t ? esc(e.t) + ' ' : ''}${esc(e.label)}</span>`).join('')}${l.length > 3 ? `<span class="ev-more">+${l.length - 3} más</span>` : ''}
     <span class="dots">${l.slice(0, 4).map(e => `<i class="k-${e.kind}"></i>`).join('')}</span></div>`;
  }
  const sel = byDay[S.ui.calSel] || []; const sd = parseISO(S.ui.calSel);
  const prox = rows('visitas').filter(v => v.fecha >= td).sort((a, b) => (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')));
  return head('agenda', 'Agenda y visitas', 'Reuniones, visitas de obra, entregas y vencimientos de todas las obras en un solo calendario.', stdActions('visitas')) +
  `<div class="grid2"><section class="cal"><div class="cal-h"><h2>${MESES[m]} ${y}</h2><button class="ibtn" data-act="cal" data-n="-1" aria-label="Mes anterior">${ic('left')}</button><button class="btn sm" data-act="cal" data-n="0">Hoy</button><button class="ibtn" data-act="cal" data-n="1" aria-label="Mes siguiente">${ic('right')}</button></div>
   <div class="cal-g">${['lun','mar','mié','jue','vie','sáb','dom'].map(x => `<div class="dow">${x}</div>`).join('')}${cells}</div>
   <div style="display:flex;gap:14px;padding:10px 14px;font-size:12.5px;color:var(--ink-2);flex-wrap:wrap;border-top:1px solid var(--line)"><span style="display:flex;gap:6px;align-items:center"><i class="kind k-visita"></i>Visitas y reuniones</span><span style="display:flex;gap:6px;align-items:center"><i class="kind k-tarea"></i>Vencimiento de tareas</span><span style="display:flex;gap:6px;align-items:center"><i class="kind k-entrega"></i>Entregas de obra</span></div></section>
   <section class="card"><div class="card-h"><h2 style="text-transform:capitalize">${DIAS[sd.getDay()]} ${sd.getDate()} de ${MESES[sd.getMonth()]}</h2>${canEdit('visitas') ? `<button class="btn sm pri" data-act="new" data-col="visitas" data-preset='${esc(JSON.stringify({ fecha:S.ui.calSel }))}'>${ic('plus')} Visita</button>` : ''}</div>
    ${sel.length ? `<div class="rows">${sel.map(e => `<div class="row" data-act="ficha" data-col="${e.col}" data-id="${e.id}"><i class="kind k-${e.kind}"></i><div class="grow"><b>${esc(e.label)}</b><small>${e.t ? esc(e.t) + ' · ' : ''}${e.kind === 'visita' ? 'Visita' : e.kind === 'tarea' ? 'Vence tarea' : 'Entrega'}${e.sub ? ' · ' + esc(e.sub) : ''}</small></div></div>`).join('')}</div>` : emptyState('Día libre', 'Toca otro día del calendario o agenda una visita.')}
    <h3 style="margin:18px 0 6px">Próximas visitas</h3>
    ${prox.length ? `<div class="rows">${prox.slice(0, 6).map(v => { const dd = parseISO(v.fecha); return `<div class="row" data-act="ficha" data-col="visitas" data-id="${v.id}"><div class="date-tag"><b>${dd.getDate()}</b><small>${MES3[dd.getMonth()]}</small></div><div class="grow"><b>${esc(v.titulo)}</b><small>${esc(v.hora || '')}${v.lugar ? ' · ' + esc(v.lugar) : ''}</small></div></div>`; }).join('')}</div>` : emptyState('Sin visitas próximas', '')}
   </section></div>`;
}

/* ---------- Finanzas ---------- */
function finTotals() {
  const obras = S.data.obras; const fin = S.data.finanzas;
  const pact = sum(obras, o => o.honorarios); const cob = sum(fin.filter(x => x.estado === 'Cobrado'), x => x.monto);
  const gastos = sum(S.data.compras.filter(c => c.estado !== 'Cotizando'), c => c.monto);
  return { pact, cob, pend:Math.max(0, pact - cob), gastos, prog:sum(fin.filter(x => x.estado === 'Por cobrar'), x => x.monto) };
}
function viewFinanzas() {
  const f = finTotals(); const fin = S.data.finanzas;
  const obras = S.data.obras.filter(o => num(o.honorarios) || fin.some(x => x.obra === o.id)).map(o => {
    const cob = sum(fin.filter(x => x.obra === o.id && x.estado === 'Cobrado'), x => x.monto); const h = num(o.honorarios);
    return { o, h, cob, pend:Math.max(0, h - cob), p:h ? Math.min(100, Math.round(cob / h * 100)) : 0, gas:sum(S.data.compras.filter(c => c.obra === o.id && c.estado !== 'Cotizando'), c => c.monto) };
  }).sort((a, b) => b.pend - a.pend);
  const list = filterQ('finanzas', fin.slice()).sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
  return head('finanzas', 'Finanzas y honorarios', 'Cuánto se pactó, cuánto se cobró y cuánto falta por cobrar en cada obra.', stdActions('finanzas').replace('Nuevo cobro', 'Registrar cobro')) +
  `<div class="kpis"><div class="kpi hl"><i class="tick"></i><span>Por cobrar</span><b>${money(f.pend)}</b><small>${f.pact ? Math.round(f.pend / f.pact * 100) : 0}% de lo pactado</small></div>
   <div class="kpi"><span>Cobrado</span><b>${money(f.cob)}</b><small>de ${money(f.pact)} pactados</small></div>
   <div class="kpi"><span>Cuotas programadas</span><b>${money(f.prog)}</b><small>registradas como «Por cobrar»</small></div>
   <div class="kpi"><span>Compras y pedidos</span><b>${money(f.gastos)}</b><small>pedidos, recibidos y pagados</small></div></div>
  <section class="card" style="margin-bottom:16px"><div class="card-h"><h2>Honorarios por obra</h2><span class="muted small">Ordenado por lo que falta cobrar</span></div>
   ${obras.length ? `<div style="overflow-x:auto"><table class="tbl stack"><thead><tr><th>Obra</th><th class="num">Pactado</th><th class="num">Cobrado</th><th class="num">Por cobrar</th><th style="width:22%">Avance de cobro</th><th class="num">Compras</th></tr></thead><tbody>
   ${obras.map(x => `<tr><td class="first" data-l="Obra"><b class="lnk" data-act="ficha" data-col="obras" data-id="${x.o.id}">${esc(x.o.nombre)}</b><small class="mono">${esc(x.o.codigo || '')}</small></td><td class="num" data-l="Pactado">${money(x.h)}</td><td class="num" data-l="Cobrado">${money(x.cob)}</td><td class="num" data-l="Por cobrar"><b>${money(x.pend)}</b></td><td data-l="Avance"><div class="prog"><div class="bar ${x.p === 100 ? 'ok' : ''}"><i style="width:${x.p}%"></i></div><span>${x.p}%</span></div></td><td class="num" data-l="Compras">${money(x.gas)}</td></tr>`).join('')}
   </tbody></table></div>` : emptyState('Sin honorarios', 'Indica los honorarios pactados en la ficha de cada obra.')}</section>
  <div class="card-h"><h2>Cobros registrados</h2></div><div class="toolbar">${searchBox('finanzas', 'Buscar cobro, obra o comprobante…')}<span class="count">${list.length} movimientos</span></div>${table('finanzas', list)}`;
}

/* ---------- Equipo ---------- */
function inviteLink() { return S.mode === 'firebase' ? `${location.origin}${location.pathname}?invitacion=${encodeURIComponent(WS_ID)}` : `https://tu-dominio/?invitacion=${WS_ID}`; }
function viewEquipo() {
  const pend = S.members.filter(m => m.estado === 'pendiente'); const ok = approved();
  return head('equipo', 'Equipo', 'Invita a tu equipo, aprueba quién entra, asígnale rol y obras, y menciónalo con @Nombre en obras y tareas.') +
  `<div class="grid2"><div class="stackv">
   <section class="card"><h2>Enlace de invitación</h2><p class="muted" style="margin:0 0 10px">Compártelo por WhatsApp o correo. Quien lo abra entra con su Gmail y queda <b>pendiente</b> hasta que lo apruebes aquí.</p>
    <div class="invite"><code>${esc(inviteLink())}</code><button class="btn" data-act="copy" data-v="${esc(inviteLink())}">${ic('link')} Copiar</button></div>
    ${S.mode === 'demo' ? '<p class="small muted" style="margin:8px 0 0">En modo demostración el enlace es de ejemplo. Con Firebase activado será el de tu sitio.</p>' : ''}</section>
   ${pend.length ? `<section class="card"><h2>Solicitudes pendientes (${pend.length})</h2><div class="rows">${pend.map(m => `<div class="row" style="cursor:default">${avatar(m)}<div class="grow"><b>${esc(m.nombre)}</b><small>${esc(m.email || '')}</small></div><button class="btn sm pri" data-act="approve" data-id="${m.id}">Aprobar</button><button class="btn sm ghost danger" data-act="reject" data-id="${m.id}">Rechazar</button></div>`).join('')}</div></section>` : ''}
   <section class="card"><h2>Miembros (${ok.length})</h2><div class="tblw" style="border:0"><table class="tbl stack"><thead><tr><th>Persona</th><th>Mención</th><th>Rol</th><th>Obras asignadas</th><th></th></tr></thead><tbody>
    ${ok.map(m => `<tr><td class="first" data-l="Persona"><span style="display:flex;gap:10px;align-items:center">${avatar(m)}<span><b>${esc(m.nombre)}</b><small>${esc(m.email || '')}</small></span></span></td><td data-l="Mención"><span class="mention">@${esc(m.alias)}</span></td><td data-l="Rol">${ROLES[m.rol] || esc(m.rol)}</td>
    <td data-l="Obras">${m.rol === 'titular' || m.rol === 'admin' || m.rol === 'arquitecto' ? '<span class="muted">Todas</span>' : `${(m.obras || []).length} obra${(m.obras || []).length === 1 ? '' : 's'}`}</td>
    <td class="act">${m.rol !== 'titular' ? `<button class="btn sm" data-act="member" data-id="${m.id}">Editar</button>` : '<button class="btn sm" data-act="member" data-id="' + m.id + '">Alias</button>'}${S.mode === 'demo' && m.id !== S.me.id ? ` <button class="btn sm ghost" data-act="as" data-id="${m.id}" title="Ver el sistema como esta persona">${ic('eye')} Ver como</button>` : ''}</td></tr>`).join('')}
   </tbody></table></div></section></div>
   <section class="card"><h2>Qué ve cada rol</h2><div class="rows">${Object.entries(ROLE_HELP).map(([k, v]) => `<div class="row" style="cursor:default;align-items:flex-start"><div class="grow"><b>${ROLES[k]}</b><small style="white-space:normal">${v}</small></div></div>`).join('')}
    <div class="row" style="cursor:default;align-items:flex-start"><div class="grow"><b>Vistas con PIN</b><small style="white-space:normal">Además de los roles, el titular puede pedir un PIN para abrir secciones sensibles (por ejemplo Finanzas) en un equipo compartido. Usa «Restringir con PIN» arriba de cada sección.</small></div></div></div></section></div>`;
}

/* ---------- Notificaciones al celular (Web Push) ---------- */
S.openAviso = new URLSearchParams(location.search).get('aviso');
function openPendingAviso() {
  const a = S.openAviso && byId('avisos', S.openAviso); if (!a || !byId(a.col, a.refId)) return;
  S.openAviso = null; history.replaceState(null, '', location.pathname + location.search.replace(/[?&]aviso=[^&]*/, '').replace(/^&/, '?'));
  if (!a.leido) db.update('avisos', a.id, { leido:true }); openFicha(a.col, a.refId);
}
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data?.aviso) { S.openAviso = e.data.aviso; openPendingAviso(); } });
const Push = {
  key: window.NOZ_VAPID_PUBLIC || '', url: window.NOZ_PUSH_URL || '',
  ready() { return S.mode === 'firebase' && !!this.key && !!this.url; },
  supported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; },
  standaloneNeeded() { return /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches; },
  async sub() { const r = await navigator.serviceWorker.ready; return r.pushManager.getSubscription(); },
  async id(endpoint) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint)); return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''); },
  async state() {
    if (!this.ready()) return 'off';
    if (this.standaloneNeeded()) return 'ios';
    if (!this.supported()) return 'unsupported';
    if (Notification.permission === 'denied') return 'denied';
    try { return (await this.sub()) ? 'on' : 'idle'; } catch { return 'idle'; }
  },
  async enable() {
    if (await Notification.requestPermission() !== 'granted') { toast('Permiso de notificaciones no concedido'); return renderPushCard(); }
    const r = await navigator.serviceWorker.ready;
    const k = Uint8Array.from(atob(this.key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const sub = (await r.pushManager.getSubscription()) || await r.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:k });
    const j = sub.toJSON();
    await Fire.F.setDoc(Fire.ref('push', await this.id(j.endpoint)), { uid:S.me.id, endpoint:j.endpoint, p256dh:j.keys.p256dh, auth:j.keys.auth, equipo:navigator.userAgent.slice(0, 120), creado:nowISO() });
    toast('Notificaciones activadas en este dispositivo'); renderPushCard();
  },
  async disable() {
    const sub = await this.sub(); if (sub) { try { await Fire.F.deleteDoc(Fire.ref('push', await this.id(sub.endpoint))); } catch {} await sub.unsubscribe(); }
    toast('Notificaciones desactivadas en este dispositivo'); renderPushCard();
  },
  async send(avisoId) {
    if (!this.ready()) return;
    try { const t = await Fire.auth.currentUser.getIdToken(); fetch(this.url, { method:'POST', headers:{ 'Content-Type':'application/json', Authorization:'Bearer ' + t }, body:JSON.stringify({ ws:WS_ID, aviso:avisoId }) }).catch(() => {}); } catch {}
  },
};
async function renderPushCard() {
  const box = $('#pushcard'); if (!box) return;
  const st = await Push.state();
  const msg = { off:'Todavía no está conectado el servicio que envía las notificaciones.', ios:'En iPhone y iPad primero agrega NOZ a la pantalla de inicio (Safari → Compartir → Agregar a inicio) y ábrela desde ese ícono.', unsupported:'Este navegador no permite notificaciones. Usa Safari (iPhone) o Chrome (Android).', denied:'Bloqueaste las notificaciones. Actívalas en Ajustes del teléfono → Notificaciones → NOZ.', idle:'Recibe en este dispositivo los avisos cuando te asignen una tarea, completen una que creaste o te mencionen con @.', on:'Activadas en este dispositivo.' }[st];
  box.innerHTML = `<h2>Notificaciones en este celular</h2><p class="muted small" style="margin:6px 0 12px">${msg}</p>
    ${st === 'idle' ? `<button class="btn pri" data-act="push-on">${ic('bell')} Activar notificaciones</button>` : ''}${st === 'on' ? `<div class="sec-actions"><button class="btn pri" data-act="push-test">${ic('bell')} Enviarme una prueba</button><button class="btn" data-act="push-off">Desactivar</button></div>` : ''}`;
}

/* ---------- Ajustes ---------- */
function viewAjustes() {
  const r = S.settings.restringidas || [];
  return head('ajustes', 'Ajustes', 'Datos del estudio, PIN de vistas restringidas, copias de seguridad e instalación como app.') +
  `<div class="set-grid">
   <section class="card"><h2>Estudio</h2><form class="form" data-form="settings" style="margin-top:12px">
    <label class="fld wide"><span>Nombre del estudio</span><input name="nombre" value="${esc(S.settings.nombre || 'NOZ Arquitectos')}"></label>
    <label class="fld"><span>Moneda</span><select name="moneda">${['S/','US$','$','€','MXN','COP','CLP'].map(x => `<option ${S.settings.moneda === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <div class="fld" style="justify-content:flex-end"><button class="btn pri">Guardar</button></div></form></section>
   <section class="card"><h2>PIN y secciones restringidas</h2><p class="muted small" style="margin:6px 0 12px">${S.settings.pinHash ? 'Hay un PIN configurado.' : 'Todavía no hay PIN.'} Las secciones marcadas piden el PIN una vez por sesión en cada dispositivo.</p>
    <div class="checks" style="margin-bottom:12px">${SECTIONS.filter(s => s.id !== 'panel').map(s => `<label><input type="checkbox" data-act="rtoggle" data-sec="${s.id}" ${r.includes(s.id) ? 'checked' : ''}>${s.l}</label>`).join('')}</div>
    <button class="btn" data-act="setpin">${ic('lock')} ${S.settings.pinHash ? 'Cambiar PIN' : 'Crear PIN'}</button></section>
   <section class="card"><h2>Copias de seguridad</h2><p class="muted small" style="margin:6px 0 12px">Descarga todo el espacio en un archivo Excel (una hoja por sección) o en JSON para restaurarlo.</p>
    <div class="sec-actions"><button class="btn" data-act="backup-xlsx">${ic('down')} Todo en Excel</button><button class="btn" data-act="backup-json">${ic('down')} Copia JSON</button>
    ${S.mode === 'demo' ? `<button class="btn danger" data-act="reset">Restablecer datos de ejemplo</button>` : ''}</div></section>
   <section class="card" id="pushcard"></section>
   <section class="card"><h2>Instalar como app</h2><p class="muted small" style="margin:6px 0 12px">En iPhone: abre el sistema en Safari, toca Compartir y luego «Agregar a inicio». En Android o computadora: usa el botón de instalar del navegador${S.install ? ' o el de abajo' : ''}.</p>
    ${S.install ? `<button class="btn pri" data-act="install">Instalar NOZ</button>` : ''}
    <p class="small muted" style="margin:10px 0 0">Conexión: <b>${S.mode === 'firebase' ? 'Firebase (Google + base de datos en la nube)' : 'Modo demostración (solo este navegador)'}</b></p></section>
  </div>`;
}

/* ---------- PIN ---------- */
const isLocked = sec => (S.settings.restringidas || []).includes(sec) && !!S.settings.pinHash && !S.unlocked.has(sec);
function lockView(sec) {
  const l = SECTIONS.find(s => s.id === sec).l;
  return `<div class="card lockcard"><div class="ring">${ic('lock')}</div><h2>${esc(l)} está restringida</h2><p class="muted" style="margin:0">Ingresa el PIN del titular para ver esta sección en este dispositivo.</p>
   <form data-form="unlock" data-sec="${sec}" style="display:grid;gap:10px;justify-items:center"><input class="pin" id="pin-${sec}" name="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="••••" aria-label="PIN"><button class="btn pri">Desbloquear</button><span class="small late" id="pinerr"></span></form></div>`;
}
function setUnlocked() { sstore.set('noz-unlocked', [...S.unlocked]); }
function openPinSetup(after) {
  const need = !!S.settings.pinHash;
  modal(`${need ? 'Cambiar' : 'Crear'} PIN`, `<form class="form" id="mform" style="grid-template-columns:minmax(0,1fr)">${need ? '<label class="fld"><span>PIN actual</span><input name="old" type="password" inputmode="numeric" maxlength="8" required></label>' : ''}
    <label class="fld"><span>Nuevo PIN (4 a 8 números)</span><input name="pin" type="password" inputmode="numeric" pattern="\\d{4,8}" maxlength="8" required></label>
    <label class="fld"><span>Repite el PIN</span><input name="pin2" type="password" inputmode="numeric" maxlength="8" required></label><span class="small late" id="perr"></span></form>`,
    async fd => {
      if (need && await sha(fd.get('old') + WS_ID) !== S.settings.pinHash) { $('#perr').textContent = 'El PIN actual no es correcto.'; return false; }
      if (!/^\d{4,8}$/.test(fd.get('pin'))) { $('#perr').textContent = 'Usa entre 4 y 8 números.'; return false; }
      if (fd.get('pin') !== fd.get('pin2')) { $('#perr').textContent = 'Los PIN no coinciden.'; return false; }
      await db.saveSettings({ pinHash:await sha(fd.get('pin') + WS_ID) }); toast('PIN guardado'); if (after) after(); return true;
    }, 'Guardar PIN', 'sm');
}

/* ================= Modal, formulario y ficha ================= */
let modalSubmit = null;
function modal(title, body, onSubmit, okLabel = 'Guardar', size = '', danger = false) {
  closeModal(); modalSubmit = onSubmit;
  const m = document.createElement('div'); m.className = 'scrim'; m.id = 'modal';
  m.innerHTML = `<div class="modal ${size}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-h"><h2>${esc(title)}</h2><button class="ibtn" data-act="mclose" aria-label="Cerrar">${ic('x')}</button></div>
   <div class="modal-b">${body}</div>${onSubmit ? `<div class="modal-f"><button class="btn" data-act="mclose">Cancelar</button><button class="btn ${danger ? 'dark' : 'pri'}" data-act="mok">${esc(okLabel)}</button></div>` : ''}</div>`;
  document.body.appendChild(m);
  const f = m.querySelector('input:not([type=checkbox]):not([type=hidden]),select,textarea'); if (f && matchMedia('(min-width:700px)').matches) f.focus();
}
function closeModal() { const m = $('#modal'); if (m) m.remove(); modalSubmit = null; }
async function submitModal() {
  if (!modalSubmit) return closeModal();
  const form = $('#mform'); if (form && !form.reportValidity()) return;
  const r = await modalSubmit(form ? new FormData(form) : null, form); if (r !== false) closeModal();
}
function confirmBox(title, text, fn, ok = 'Eliminar') { modal(title, `<p style="margin:0">${text}</p>`, async () => { await fn(); return true; }, ok, 'sm', true); }

function fieldInput(f, v) {
  const n = `name="${f.k}" id="f_${f.k}"`; const rq = f.req ? 'required' : '';
  switch (f.t) {
    case 'textarea': return `<textarea ${n} ${rq}>${esc(v)}</textarea>`;
    case 'select': return `<select ${n} ${rq}><option value="">—</option>${f.o.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    case 'ref': { const opts = rows(f.ref).slice().sort((a, b) => refLabel(f.ref, a.id).localeCompare(refLabel(f.ref, b.id), 'es')); return `<select ${n} ${rq}><option value="">—</option>${opts.map(o => `<option value="${o.id}" ${o.id === v ? 'selected' : ''}>${esc(refLabel(f.ref, o.id))}</option>`).join('')}</select>`; }
    case 'member': return `<select ${n} ${rq}><option value="">—</option>${approved().map(m => `<option value="${m.id}" ${m.id === v ? 'selected' : ''}>${esc(m.nombre)}</option>`).join('')}</select>`;
    case 'members': return `<div class="checks">${approved().map(m => `<label><input type="checkbox" name="${f.k}" value="${m.id}" ${(v || []).includes(m.id) ? 'checked' : ''}>${avatar(m, 'sm')}${esc(m.alias)}</label>`).join('') || '<span class="muted small">Aún no hay miembros.</span>'}</div>`;
    case 'money': case 'number': return `<input ${n} ${rq} type="number" step="any" inputmode="decimal" value="${esc(v)}">`;
    case 'date': case 'time': case 'email': case 'tel': return `<input ${n} ${rq} type="${f.t}" value="${esc(v)}">`;
    case 'url': return `<input ${n} ${rq} type="url" placeholder="https://drive.google.com/…" value="${esc(v)}">`;
    default: return `<input ${n} ${rq} value="${esc(v)}" ${f.ph ? `placeholder="${esc(f.ph)}"` : ''}>`;
  }
}
function nextCode() {
  const y = new Date().getFullYear(); const pre = `NOZ-${y}-`;
  const max = S.data.obras.map(o => String(o.codigo || '')).filter(c => c.startsWith(pre)).map(c => parseInt(c.slice(pre.length)) || 0).reduce((a, b) => Math.max(a, b), 0);
  return pre + String(max + 1).padStart(2, '0');
}
function defaults(col) {
  const d = { ...(SCHEMA[col].def || {}) };
  if (col === 'tareas') d.responsable = S.me.id;
  if (['visitas','compras','documentos','finanzas'].includes(col)) d.fecha = today();
  if (col === 'visitas') d.asistentes = [S.me.id];
  return d;
}
function openForm(col, id, preset = {}) {
  const sc = SCHEMA[col]; const r = id ? byId(col, id) : { ...defaults(col), ...preset };
  if (!r) return;
  const fields = sc.fields.filter(f => !f.fin || canFinance());
  modal(id ? `Editar ${sc.one}` : nuevo(col), `<form class="form" id="mform">${fields.map(f => `<label class="fld ${f.wide ? 'wide' : ''}"><span>${esc(f.l)}${f.req ? ' *' : ''}</span>${fieldInput(f, r[f.k] ?? '')}</label>`).join('')}</form>`,
    async fd => {
      const v = {};
      fields.forEach(f => { if (f.t === 'members') v[f.k] = fd.getAll(f.k); else if (f.t === 'money' || f.t === 'number') { const x = fd.get(f.k); v[f.k] = x === '' ? '' : num(x); } else v[f.k] = String(fd.get(f.k) ?? '').trim(); });
      if (col === 'obras' && !v.codigo) v.codigo = id ? (r.codigo || nextCode()) : nextCode();
      if (id) { await db.update(col, id, v); notifyAssign(col, { ...r, ...v }, r); toast('Cambios guardados'); }
      else { const o = { id:newId(), creado:nowISO(), creadoPor:S.me.id, ...v }; await db.add(col, o); notifyAssign(col, o, null); toast(`${sc.one[0].toUpperCase() + sc.one.slice(1)} ${FEM.has(col) ? 'creada' : 'creado'}`); }
      return true;
    }, id ? 'Guardar cambios' : 'Crear');
}
function notifyAssign(col, r, prev) {
  if (col !== 'tareas') return;
  if (r.responsable && r.responsable !== S.me.id && !(prev && prev.responsable === r.responsable))
    notify(r.responsable, `${S.me.alias} te asignó la tarea «${r.titulo}»`, 'tareas', r.id);
  if (prev && prev.estado !== 'Hecha' && r.estado === 'Hecha') {
    const para = new Set([r.creadoPor, r.responsable].filter(x => x && x !== S.me.id));
    para.forEach(u => notify(u, `${S.me.alias} completó la tarea «${r.titulo}»`, 'tareas', r.id));
  }
}
// Crea el aviso dentro de la app y, si hay enviador configurado, lo manda al celular.
async function notify(para, texto, col, refId) {
  const a = { id:newId(), para, de:S.me.id, texto, col, refId, fecha:nowISO(), leido:false };
  await db.add('avisos', a);
  Push.send(a.id);
}

/* ---------- Ficha ---------- */
function openFicha(col, id) { S.ficha = { col, id }; S.ui.draft = ''; delete Fotos.cache[Fotos.key(col, id)]; renderFicha(true); }
function closeFicha() { S.ficha = null; $('#drawer').innerHTML = ''; }
function renderFicha(force) {
  const box = $('#drawer'); if (!box) return;
  if (!S.ficha) { box.innerHTML = ''; return; }
  const a = document.activeElement; if (!force && a && box.contains(a) && /TEXTAREA|INPUT/.test(a.tagName)) { S.fichaDirty = true; return; }
  const { col, id } = S.ficha; const r = byId(col, id); if (!r) return closeFicha();
  const sc = SCHEMA[col]; const ed = canEdit(col);
  const fields = sc.fields.filter(f => (!f.fin || canFinance()) && f.k !== 'notas' && f.k !== (col === 'obras' ? 'nombre' : '_'));
  const cartela = fields.filter(f => !['titulo','nombre','descripcion','concepto'].includes(f.k)).map(f => `<div class="${f.wide || f.t === 'members' ? 'wide' : ''}"><span>${esc(f.l)}</span>${cell(col, f.k, r)}</div>`).join('');
  let extra = '';
  if (col === 'obras') {
    const p = progress(id);
    if (canFinance()) { const cob = sum(S.data.finanzas.filter(x => x.obra === id && x.estado === 'Cobrado'), x => x.monto); const h = num(r.honorarios);
      extra += `<section><div class="sub-h"><h3>Honorarios</h3>${canEdit('finanzas') ? `<button class="btn sm" data-act="new" data-col="finanzas" data-preset='${esc(JSON.stringify({ obra:id }))}'>${ic('plus')} Registrar cobro</button>` : ''}</div><div class="fin3"><div><span>Pactado</span><b>${money(h)}</b></div><div><span>Cobrado</span><b>${money(cob)}</b></div><div><span>Por cobrar</span><b>${money(Math.max(0, h - cob))}</b></div></div></section>`; }
    extra += related('tareas', S.data.tareas.filter(t => t.obra === id).sort(byDate('vence')), t => `<b class="${t.estado === 'Hecha' ? 'done-t' : ''}">${esc(t.titulo)}</b><small>${esc(mname(t.responsable))} · ${fmtDate(t.vence)}</small>`, t => isLate(t) ? badge('Atrasada') : badge(t.estado), { obra:id }, `Tareas · ${p.d}/${p.t} hechas`);
    extra += related('visitas', S.data.visitas.filter(v => v.obra === id).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))), v => `<b>${esc(v.titulo)}</b><small>${fmtDate(v.fecha)} ${esc(v.hora || '')}</small>`, v => esc(v.tipo || ''), { obra:id });
    extra += related('documentos', S.data.documentos.filter(d => d.obra === id), d => `<b>${esc(d.nombre)}</b><small>${esc(d.categoria || '')} · ${esc(d.version || '')}</small>`, d => d.enlace ? `<a class="btn sm" href="${esc(safeUrl(d.enlace))}" target="_blank" rel="noopener" data-stop="1">${ic('ext')}</a>` : '', { obra:id });
    extra += related('compras', S.data.compras.filter(c => c.obra === id), c => `<b>${esc(c.descripcion)}</b><small>${esc(refLabel('proveedores', c.proveedor))} · ${money(c.monto)}</small>`, c => badge(c.estado), { obra:id });
  }
  if (col === 'clientes') extra += related('obras', S.data.obras.filter(o => o.cliente === id), o => `<b>${esc(o.nombre)}</b><small class="mono">${esc(o.codigo || '')}</small>`, o => badge(o.estado), { cliente:id });
  if (col === 'proveedores') extra += related('compras', S.data.compras.filter(c => c.proveedor === id), c => `<b>${esc(c.descripcion)}</b><small>${esc(obraShort(c.obra))} · ${money(c.monto)}</small>`, c => badge(c.estado), { proveedor:id });
  const withComments = col === 'obras' || col === 'tareas';
  const cm = (r.comentarios || []);
  const comments = withComments ? `<section><div class="sub-h"><h3>Comentarios</h3><span class="muted small">Escribe @ para mencionar</span></div><div class="comments">
    ${cm.map(c => `<div class="cmt">${avatar(member(c.autor), 'sm')}<div class="bub"><small><b>${esc(mname(c.autor) || 'Alguien')}</b> · ${fmtWhen(c.fecha)}</small><p>${mentionHtml(c.texto)}</p></div></div>`).join('') || '<p class="muted small" style="margin:0">Sin comentarios todavía.</p>'}
    ${canComment() ? `<form data-form="comment" class="cbox" style="display:grid;gap:8px"><div class="mpop" id="mpop" hidden></div><textarea class="inp" name="t" data-mention="1" rows="2" placeholder="Escribe un comentario… usa @Nombre para avisar a alguien">${esc(S.ui.draft)}</textarea><div style="display:flex;justify-content:flex-end"><button class="btn sm pri">Comentar</button></div></form>` : ''}</div></section>` : '';
  box.innerHTML = `<div class="drawer-scrim" data-act="fclose"></div><aside class="drawer" role="dialog" aria-label="Ficha"><div class="drawer-h"><div class="t"><small>${esc(sc.one[0].toUpperCase() + sc.one.slice(1))}${r.codigo ? ' · <span class="mono">' + esc(r.codigo) + '</span>' : ''}</small><h2 style="font-size:22px;margin-top:2px">${esc(sc.title(r))}</h2></div>
   ${ed ? `<button class="btn sm" data-act="edit" data-col="${col}" data-id="${id}">${ic('edit')} Editar</button>` : ''}<button class="ibtn" data-act="fclose" aria-label="Cerrar">${ic('x')}</button></div>
   <div class="drawer-b"><div class="cartela">${cartela}</div>${r.notas ? `<section><h3 style="margin-bottom:6px">Notas</h3><p style="margin:0;white-space:pre-wrap">${mentionHtml(r.notas)}</p></section>` : ''}${extra}${Fotos.box(col, id)}${comments}
   ${ed ? `<div><button class="btn sm ghost danger" data-act="del" data-col="${col}" data-id="${id}">${ic('trash')} Eliminar ${sc.one}</button></div>` : ''}</div></aside>`;
  S.fichaDirty = false;
}
function related(col, list, main, right, preset, title) {
  return `<section><div class="sub-h"><h3>${title || SCHEMA[col].label} <span class="muted small">(${list.length})</span></h3>${canEdit(col) ? `<button class="btn sm" data-act="new" data-col="${col}" data-preset='${esc(JSON.stringify(preset))}'>${ic('plus')} Añadir</button>` : ''}</div>
  ${list.length ? `<div class="rows">${list.map(x => `<div class="row" data-act="ficha" data-col="${col}" data-id="${x.id}"><div class="grow">${main(x)}</div>${right(x)}</div>`).join('')}</div>` : '<p class="muted small" style="margin:0">Nada por ahora.</p>'}</section>`;
}
function mentionHtml(t) {
  const al = new Set(S.members.map(m => norm(m.alias)));
  return esc(t).replace(/@([\p{L}\p{N}_]+)/gu, (m0, a) => al.has(norm(a)) ? `<span class="mention">@${a}</span>` : m0);
}
async function addComment(text) {
  const { col, id } = S.ficha; const r = byId(col, id); if (!r || !text.trim()) return;
  const c = { id:newId(), autor:S.me.id, texto:text.trim(), fecha:nowISO() };
  S.ui.draft = '';
  await db.update(col, id, { comentarios:[...(r.comentarios || []), c] });
  const tags = new Set([...text.matchAll(/@([\p{L}\p{N}_]+)/gu)].map(x => norm(x[1])));
  const to = S.members.filter(m => tags.has(norm(m.alias)) && m.id !== S.me.id && m.estado === 'aprobado');
  const name = SCHEMA[col].title(r);
  for (const m of to) await notify(m.id, `${S.me.alias} te mencionó en «${name}»: ${text.trim().slice(0, 90)}`, col, id);
  if (to.length) toast(`Aviso enviado a ${to.map(m => '@' + m.alias).join(', ')}`);
  renderFicha(true);
}

/* ================= Importar / Exportar ================= */
let xlsxP = null;
function loadXLSX() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return xlsxP || (xlsxP = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = () => ok(window.XLSX); s.onerror = () => { xlsxP = null; no(new Error('No se pudo cargar el lector de Excel')); }; document.head.appendChild(s); }));
}
function exportRowsOf(col) {
  const sc = SCHEMA[col]; const fields = sc.fields.filter(f => !f.fin || canFinance());
  return rows(col).map(r => Object.fromEntries(fields.map(f => { const v = r[f.k];
    let out = f.t === 'ref' ? refLabel(f.ref, v) : f.t === 'member' ? mname(v) : f.t === 'members' ? (v || []).map(mname).join(', ') : f.t === 'date' ? (v ? fmtDate(v) : '') : (v ?? '');
    return [f.l, out]; })));
}
function download(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function toCSV(list) {
  if (!list.length) return '';
  const h = Object.keys(list[0]); const q = v => { const s = String(v ?? ''); return /[";\n,]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return '﻿' + [h.map(q).join(';'), ...list.map(r => h.map(k => q(r[k])).join(';'))].join('\r\n');
}
function openExport(col) {
  modal(`Exportar ${SCHEMA[col].label.toLowerCase()}`, `<p style="margin:0 0 14px" class="muted">${rows(col).length} registros. El archivo abre directamente en Excel o Google Sheets.</p><div class="sec-actions"><button class="btn pri" data-act="xls" data-col="${col}">${ic('down')} Excel (.xlsx)</button><button class="btn" data-act="csv" data-col="${col}">${ic('down')} CSV</button><button class="btn ghost" data-act="tpl" data-col="${col}">Plantilla vacía para importar</button></div>`, null, '', 'sm');
}
async function exportXLSX(col, template) {
  try { const X = await loadXLSX(); const wb = X.utils.book_new();
    const data = template ? [Object.fromEntries(SCHEMA[col].fields.filter(f => !f.fin || canFinance()).map(f => [f.l, '']))] : exportRowsOf(col);
    X.utils.book_append_sheet(wb, X.utils.json_to_sheet(data), SCHEMA[col].label.slice(0, 30));
    X.writeFile(wb, `NOZ-${col}${template ? '-plantilla' : ''}-${today()}.xlsx`); toast('Archivo descargado');
  } catch (e) { toast(e.message); }
}
function pickImport(col) {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.xlsx,.xls,.csv';
  i.onchange = async () => { const file = i.files[0]; if (!file) return;
    try { const X = await loadXLSX(); const wb = X.read(await file.arrayBuffer(), { type:'array', cellDates:true });
      const raw = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval:'', raw:true }); previewImport(col, raw);
    } catch (e) { toast('No se pudo leer el archivo: ' + e.message); } };
  i.click();
}
function toISODate(v) {
  if (!v) return ''; if (v instanceof Date) return isoLocal(v);
  if (typeof v === 'number') return isoLocal(new Date(Math.round((v - 25569) * 864e5) + new Date().getTimezoneOffset() * 6e4));
  const s = String(v).trim(); let m;
  if ((m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/))) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10); return '';
}
function mapImport(col, raw) {
  const fields = SCHEMA[col].fields.filter(f => !f.fin || canFinance());
  const findRef = (rc, v) => { const n = norm(v); if (!n) return ''; const r = S.data[rc].find(x => norm(refLabel(rc, x.id)) === n || norm(x.nombre) === n || norm(x.codigo) === n || norm(x.titulo) === n); return r ? r.id : ''; };
  const findMem = v => { const n = norm(v); const m = S.members.find(x => norm(x.nombre) === n || norm(x.alias) === n || norm(x.email) === n); return m ? m.id : ''; };
  return raw.map(row => {
    const keys = Object.keys(row); const o = {};
    fields.forEach(f => { const k = keys.find(k => norm(k) === norm(f.l) || norm(k) === norm(f.k)); if (k === undefined) return; const v = row[k];
      if (f.t === 'ref') o[f.k] = findRef(f.ref, v); else if (f.t === 'member') o[f.k] = findMem(v);
      else if (f.t === 'members') o[f.k] = String(v).split(/[,;]/).map(findMem).filter(Boolean);
      else if (f.t === 'date') o[f.k] = toISODate(v); else if (f.t === 'money' || f.t === 'number') o[f.k] = v === '' ? '' : num(v);
      else if (f.t === 'select') { const opt = f.o.find(x => norm(x) === norm(v)); o[f.k] = opt || String(v).trim(); }
      else o[f.k] = String(v).trim(); });
    return o;
  }).filter(o => fields.filter(f => f.req && f.t !== 'ref').every(f => o[f.k]));
}
function previewImport(col, raw) {
  const list = mapImport(col, raw); const sc = SCHEMA[col]; const cols = sc.fields.filter(f => !f.fin || canFinance()).slice(0, 4);
  modal(`Importar ${sc.label.toLowerCase()}`, list.length ? `<p style="margin:0 0 10px">Se encontraron <b>${list.length}</b> filas válidas de ${raw.length}. Las columnas se reconocen por su título (por ejemplo «${esc(cols[0].l)}»).</p>
   <div style="overflow-x:auto"><table class="tbl"><thead><tr>${cols.map(f => `<th>${esc(f.l)}</th>`).join('')}</tr></thead><tbody>${list.slice(0, 5).map(o => `<tr>${cols.map(f => `<td>${cell(col, f.k, o)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${list.length > 5 ? `<p class="small muted">y ${list.length - 5} más…</p>` : ''}`
   : `<p style="margin:0">No se encontraron filas válidas. Descarga la plantilla desde «Exportar» para ver los títulos de columna esperados.</p>`,
   list.length ? async () => { let n = 0; const items = list.map(o => { const x = { id:newId(), creado:nowISO(), creadoPor:S.me.id, ...defaults(col), ...o }; if (col === 'obras' && !x.codigo) { x.codigo = nextCode().replace(/\d+$/, d => String(+d + n).padStart(2, '0')); n++; } return x; }); await db.addMany(col, items); toast(`${items.length} registros importados`); return true; } : null, `Importar ${list.length}`);
}
async function backupXLSX() {
  try { const X = await loadXLSX(); const wb = X.utils.book_new();
    Object.keys(SCHEMA).forEach(col => { if (col === 'finanzas' && !canFinance()) return; const d = exportRowsOf(col); X.utils.book_append_sheet(wb, X.utils.json_to_sheet(d.length ? d : [{}]), SCHEMA[col].label.slice(0, 30)); });
    X.writeFile(wb, `NOZ-respaldo-${today()}.xlsx`); toast('Respaldo descargado');
  } catch (e) { toast(e.message); }
}
function backupJSON() { download(`NOZ-respaldo-${today()}.json`, new Blob([JSON.stringify({ exportado:nowISO(), settings:{ ...S.settings, pinHash:undefined }, members:S.members, data:S.data }, null, 1)], { type:'application/json' })); }

/* ================= Búsqueda global ================= */
function globalSearch(q) {
  const box = $('#gres'); q = norm(q);
  if (!q) { box.hidden = true; return; }
  const res = [];
  [['obras','obras'],['clientes','clientes'],['tareas','tareas'],['visitas','agenda'],['proveedores','proveedores'],['documentos','documentos'],['compras','compras']].forEach(([col, sec]) => {
    if (!canSee(sec)) return;
    rows(col).forEach(r => { const t = SCHEMA[col].title(r); if (norm(t).includes(q) || norm(r.codigo).includes(q) || norm(r.ubicacion).includes(q)) res.push({ col, r, t }); });
  });
  box.hidden = false;
  box.innerHTML = res.length ? res.slice(0, 14).map(x => `<button data-act="ficha" data-col="${x.col}" data-id="${x.r.id}">${ic(x.col === 'visitas' ? 'agenda' : x.col)}<span>${esc(x.t)}</span><small>${SCHEMA[x.col].one}</small></button>`).join('') : '<div class="empty" style="padding:14px">Sin resultados</div>';
}

/* ================= Eventos ================= */
function toast(t) { const o = $('.toast'); if (o) o.remove(); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2800); }
function nav(sec) { S.ui.sec = sec; store.set('noz-sec', sec); $('#side')?.classList.remove('open'); S.ui.notif = false; window.scrollTo(0, 0); render(); }
function setTheme() {
  const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const nx = cur === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = nx; store.set('noz-theme', nx);
}

document.addEventListener('click', async e => {
  if (e.target.closest('[data-stop]')) return;
  const el = e.target.closest('[data-act]');
  if (!e.target.closest('.gsearch')) { const g = $('#gres'); if (g) g.hidden = true; }
  if (!el) { if (S.ui.notif && !e.target.closest('#notif')) { S.ui.notif = false; renderTopBits(); } return; }
  const { act, col, id, sec } = el.dataset;
  switch (act) {
    case 'login': return Fire.login();
    case 'demo': return Demo.start();
    case 'logout': closeFicha(); return DB.logout();
    case 'nav': closeFicha(); return nav(sec);
    case 'menu': return $('#side').classList.toggle('open');
    case 'theme': return setTheme();
    case 'bell': S.ui.notif = !S.ui.notif; return renderTopBits();
    case 'readall': myAvisos().filter(a => !a.leido).forEach(a => db.update('avisos', a.id, { leido:true })); return;
    case 'aviso': { const a = byId('avisos', id); S.ui.notif = false; if (a && !a.leido) db.update('avisos', id, { leido:true }); renderTopBits(); if (a && byId(a.col, a.refId)) openFicha(a.col, a.refId); return; }
    case 'new': { let p = {}; try { p = JSON.parse(el.dataset.preset || '{}'); } catch {} return openForm(col, null, p); }
    case 'edit': return openForm(col, id);
    case 'del': { const r = byId(col, id); return confirmBox(`Eliminar ${SCHEMA[col].one}`, `¿Eliminar «${esc(SCHEMA[col].title(r))}»? Esta acción no se puede deshacer.`, async () => { await db.remove(col, id); if (S.ficha && S.ficha.id === id) closeFicha(); toast('Eliminado'); }); }
    case 'ficha': $('#gres') && ($('#gres').hidden = true); return openFicha(col, id);
    case 'fclose': return closeFicha();
    case 'mclose': return closeModal();
    case 'mok': return submitModal();
    case 'view': S.ui.view[col] = el.dataset.v; store.set('noz-view', S.ui.view); return render();
    case 'ft': S.ui.ft = el.dataset.v; return render();
    case 'mias': S.ui.mias = !S.ui.mias; return render();
    case 'done': { const t = byId('tareas', id); const prev = { ...t }; const estado = t.estado === 'Hecha' ? 'Por hacer' : 'Hecha'; notifyAssign('tareas', { ...prev, estado }, prev); return db.update('tareas', id, { estado }); }
    case 'cal': { const n = +el.dataset.n; const b = S.ui.cal ? parseISO(S.ui.cal + '-01') : new Date(); const d = n ? new Date(b.getFullYear(), b.getMonth() + n, 1) : new Date(); S.ui.cal = isoLocal(d).slice(0, 7); if (!n) S.ui.calSel = today(); return render(); }
    case 'day': S.ui.calSel = el.dataset.d; return render();
    case 'export': return openExport(col);
    case 'xls': closeModal(); return exportXLSX(col);
    case 'tpl': closeModal(); return exportXLSX(col, true);
    case 'csv': closeModal(); download(`NOZ-${col}-${today()}.csv`, new Blob([toCSV(exportRowsOf(col))], { type:'text/csv;charset=utf-8' })); return toast('Archivo descargado');
    case 'import': return pickImport(col);
    case 'backup-xlsx': return backupXLSX();
    case 'backup-json': return backupJSON();
    case 'reset': return confirmBox('Restablecer demostración', 'Se borrarán los cambios hechos en este navegador y volverán los datos de ejemplo.', async () => Demo.reset(), 'Restablecer');
    case 'restrict': {
      const r = new Set(S.settings.restringidas || []);
      if (r.has(sec)) { r.delete(sec); await db.saveSettings({ restringidas:[...r] }); return toast('Restricción quitada'); }
      const go = async () => { r.add(sec); S.unlocked.add(sec); setUnlocked(); await db.saveSettings({ restringidas:[...r] }); toast('Sección restringida con PIN'); };
      return S.settings.pinHash ? go() : openPinSetup(go);
    }
    case 'rtoggle': {
      e.preventDefault(); const r = new Set(S.settings.restringidas || []);
      const go = async () => { r.has(sec) ? r.delete(sec) : (r.add(sec), S.unlocked.add(sec), setUnlocked()); await db.saveSettings({ restringidas:[...r] }); };
      return S.settings.pinHash ? go() : openPinSetup(go);
    }
    case 'relock': S.unlocked.delete(sec); setUnlocked(); return render();
    case 'setpin': return openPinSetup();
    case 'copy': try { await navigator.clipboard.writeText(el.dataset.v); toast('Enlace copiado'); } catch { toast('Copia el enlace manualmente'); } return;
    case 'approve': return openMember(id, true);
    case 'member': return openMember(id);
    case 'reject': { const m = member(id); return confirmBox('Rechazar solicitud', `¿Rechazar el acceso de ${esc(m.nombre)}?`, () => db.setMember(id, { estado:'rechazado', rol:'pendiente' }), 'Rechazar'); }
    case 'as': { const m = member(id); if (!m) return; S.me = m; Demo.save(); closeFicha(); if (!canSee(S.ui.sec)) S.ui.sec = 'panel'; toast(`Ahora ves el sistema como ${m.nombre}`); return render(); }
    case 'push-on': return Push.enable().catch(e => { console.error(e); toast('No se pudo activar: ' + (e.message || e)); });
    case 'push-test': notify(S.me.id, 'Prueba: las notificaciones de NOZ llegan a este celular.', 'tareas', ''); return toast('Prueba enviada. Llega en unos segundos.');
    case 'push-off': return Push.disable().catch(e => toast('No se pudo desactivar: ' + (e.message || e)));
    case 'install': if (S.install) { S.install.prompt(); S.install = null; } return;
    case 'mpick': { const ta = $('textarea[data-mention]'); if (!ta) return; const pos = ta.selectionStart; const before = ta.value.slice(0, pos).replace(/@[\p{L}\p{N}_]*$/u, '@' + el.dataset.v + ' '); ta.value = before + ta.value.slice(pos); S.ui.draft = ta.value; $('#mpop').hidden = true; ta.focus(); ta.setSelectionRange(before.length, before.length); return; }
  }
});
function openMember(id, approving) {
  const m = member(id); if (!m) return;
  const tit = m.rol === 'titular';
  modal(approving ? `Aprobar a ${m.nombre}` : `Editar a ${m.nombre}`, `<form class="form" id="mform">
   <label class="fld"><span>Nombre para menciones (sin espacios)</span><input name="alias" value="${esc(m.alias)}" pattern="[\\p{L}\\p{N}_]+" required></label>
   ${tit ? '' : `<label class="fld"><span>Rol</span><select name="rol">${Object.keys(ROLE_HELP).map(r => `<option value="${r}" ${(m.rol === r || (approving && r === 'colaborador')) ? 'selected' : ''}>${ROLES[r]}</option>`).join('')}</select></label>
   <div class="fld wide"><span>Obras asignadas (para colaboradores e invitados)</span><div class="checks">${S.data.obras.map(o => `<label><input type="checkbox" name="obras" value="${o.id}" ${(m.obras || []).includes(o.id) ? 'checked' : ''}>${esc(o.nombre)}</label>`).join('')}</div></div>`}
   ${tit || approving ? '' : `<div class="fld wide"><button type="button" class="btn sm ghost danger" data-act="mremove" data-id="${m.id}" style="justify-self:start">${ic('trash')} Quitar del equipo</button></div>`}</form>`,
   async fd => {
     const alias = fd.get('alias').trim(); if (S.members.some(x => x.id !== id && norm(x.alias) === norm(alias))) { toast('Ese nombre de mención ya está en uso'); return false; }
     const p = { alias }; if (!tit) { p.rol = fd.get('rol'); p.obras = fd.getAll('obras'); } if (approving) p.estado = 'aprobado';
     await db.setMember(id, p); toast(approving ? 'Acceso aprobado' : 'Cambios guardados'); return true;
   }, approving ? 'Aprobar acceso' : 'Guardar');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-act="mremove"]'); if (!b) return; const m = member(b.dataset.id); closeModal(); confirmBox('Quitar del equipo', `${esc(m.nombre)} dejará de tener acceso al espacio.`, () => db.removeMember(m.id), 'Quitar'); });

document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.q) { S.ui.q[t.dataset.q] = t.value; render(); return; }
  if (t.id === 'gq') return globalSearch(t.value);
  if (t.dataset.mention) {
    S.ui.draft = t.value; const pop = $('#mpop'); const m = t.value.slice(0, t.selectionStart).match(/@([\p{L}\p{N}_]*)$/u);
    if (!m) { pop.hidden = true; return; }
    const q = norm(m[1]); const list = approved().filter(x => norm(x.alias).startsWith(q) || norm(x.nombre).includes(q)).slice(0, 6);
    pop.hidden = !list.length; pop.innerHTML = list.map(x => `<button type="button" data-act="mpick" data-v="${esc(x.alias)}">${avatar(x, 'sm')}<span><b>@${esc(x.alias)}</b> <span class="muted small">${esc(x.nombre)}</span></span></button>`).join('');
  }
});
document.addEventListener('focusout', e => { if (S.fichaDirty && e.target.closest && e.target.closest('#drawer')) setTimeout(() => { if (!$('#drawer')?.contains(document.activeElement)) renderFicha(); }, 150); });
document.addEventListener('submit', async e => {
  const f = e.target; e.preventDefault();
  if (f.id === 'mform') return submitModal();
  const kind = f.dataset.form; const fd = new FormData(f);
  if (kind === 'unlock') {
    const sec = f.dataset.sec;
    if (await sha(String(fd.get('pin')) + WS_ID) === S.settings.pinHash) { S.unlocked.add(sec); setUnlocked(); render(); }
    else { const p = f.querySelector('.pin'); p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); p.value = ''; $('#pinerr').textContent = 'PIN incorrecto'; }
  }
  if (kind === 'settings') { await db.saveSettings({ nombre:String(fd.get('nombre')).trim() || 'NOZ Arquitectos', moneda:fd.get('moneda') }); toast('Ajustes guardados'); }
  if (kind === 'comment') { const t = fd.get('t'); await addComment(String(t)); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#modal')) closeModal(); else if (S.ficha) closeFicha(); else if (S.ui.notif) { S.ui.notif = false; renderTopBits(); } }
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && e.target.dataset && e.target.dataset.mention) e.target.form.requestSubmit();
});
// Arrastrar tarjetas en el tablero
document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-drag]'); if (c) { e.dataTransfer.setData('text/plain', c.dataset.drag); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const col = e.target.closest && e.target.closest('[data-drop]'); if (col) { e.preventDefault(); document.querySelectorAll('.kcol.over').forEach(x => x !== col && x.classList.remove('over')); col.classList.add('over'); } });
document.addEventListener('dragleave', e => { const col = e.target.closest && e.target.closest('[data-drop]'); if (col && !col.contains(e.relatedTarget)) col.classList.remove('over'); });
document.addEventListener('drop', e => { const col = e.target.closest && e.target.closest('[data-drop]'); if (!col) return; e.preventDefault(); col.classList.remove('over'); const id = e.dataTransfer.getData('text/plain'); const r = byId(col.dataset.drop, id); if (r && r[col.dataset.field] !== col.dataset.val) { const prev = { ...r }, p = { [col.dataset.field]:col.dataset.val }; notifyAssign(col.dataset.drop, { ...prev, ...p }, prev); db.update(col.dataset.drop, id, p); } });
function afterRender() {}

/* ================= Datos de ejemplo ================= */
function seed() {
  const d = addDays; const ts = n => new Date(Date.now() - n * 36e5).toISOString();
  const M = [
    { id:'u_diego', nombre:'Diego Bendezú', alias:'Diego', email:'titular@noz.pe', rol:'titular', estado:'aprobado', obras:[] },
    { id:'u_lucia', nombre:'Lucía Ramos', alias:'Lucía', email:'lucia@ejemplo.com', rol:'arquitecto', estado:'aprobado', obras:[] },
    { id:'u_mateo', nombre:'Mateo Quispe', alias:'Mateo', email:'mateo@ejemplo.com', rol:'colaborador', estado:'aprobado', obras:['o1','o4'] },
    { id:'u_carla', nombre:'Carla Mendoza', alias:'Carla', email:'carla@ejemplo.com', rol:'pendiente', estado:'pendiente', obras:[] },
  ];
  const y = new Date().getFullYear();
  const C = [
    { id:'c1', nombre:'Familia Rivas Olaechea', tipo:'Persona', documento:'DNI 40512233', telefono:'987 555 012', email:'rivas.familia@ejemplo.com', direccion:'Av. El Polo 540, Surco' },
    { id:'c2', nombre:'Inmobiliaria Altura S.A.C.', tipo:'Empresa', documento:'RUC 20555123401', telefono:'01 555 0190', email:'proyectos@altura-ejemplo.pe', direccion:'Calle Las Begonias 415, San Isidro' },
    { id:'c3', nombre:'Kallpa Consultores S.A.C.', tipo:'Empresa', documento:'RUC 20601234567', telefono:'01 555 0144', email:'admin@kallpa-ejemplo.pe' },
    { id:'c4', nombre:'Ana Lucía Paredes', tipo:'Persona', documento:'DNI 09876543', telefono:'999 555 321', email:'alparedes@ejemplo.com', direccion:'Jr. Domeyer 210, Barranco' },
    { id:'c5', nombre:'Patio Café E.I.R.L.', tipo:'Empresa', documento:'RUC 20609998881', telefono:'955 555 640', email:'hola@patiocafe-ejemplo.pe' },
    { id:'c6', nombre:'Jorge Valdivia', tipo:'Persona', telefono:'944 555 870', email:'jvaldivia@ejemplo.com' },
  ];
  const O = [
    { id:'o1', codigo:`NOZ-${y}-01`, nombre:'Casa de playa Asia', cliente:'c1', tipologia:'Vivienda unifamiliar', etapa:'Ejecución', estado:'En obra', ubicacion:'Asia, Cañete', superficie:320, honorarios:48000, inicio:d(-170), entrega:d(95), equipo:['u_diego','u_mateo'], notas:'Estructura de concreto y cerramientos de madera. Cliente pide terraza techada adicional.' },
    { id:'o2', codigo:`NOZ-${y}-02`, nombre:'Edificio Los Álamos', cliente:'c2', tipologia:'Vivienda multifamiliar', etapa:'Proyecto ejecutivo', estado:'Diseño', ubicacion:'Miraflores, Lima', superficie:2400, honorarios:120000, inicio:d(-60), entrega:d(210), equipo:['u_diego','u_lucia'] },
    { id:'o3', codigo:`NOZ-${y}-03`, nombre:'Oficinas Kallpa', cliente:'c3', tipologia:'Oficinas', etapa:'Licitación', estado:'Licitación', ubicacion:'San Isidro, Lima', superficie:450, honorarios:36000, inicio:d(-45), entrega:d(70), equipo:['u_lucia'] },
    { id:'o4', codigo:`NOZ-${y}-04`, nombre:'Remodelación casa Barranco', cliente:'c4', tipologia:'Remodelación', etapa:'Ejecución', estado:'En obra', ubicacion:'Barranco, Lima', superficie:180, honorarios:22000, inicio:d(-120), entrega:d(22), equipo:['u_mateo'] },
    { id:'o5', codigo:`NOZ-${y}-05`, nombre:'Café Patio Surco', cliente:'c5', tipologia:'Comercial', etapa:'Entrega', estado:'Finalizada', ubicacion:'Surco, Lima', superficie:95, honorarios:12000, inicio:d(-270), entrega:d(-130), equipo:['u_lucia'] },
    { id:'o6', codigo:`NOZ-${y}-06`, nombre:'Casa de campo Cieneguilla', cliente:'c6', tipologia:'Vivienda unifamiliar', etapa:'Anteproyecto', estado:'En pausa', ubicacion:'Cieneguilla', superficie:260, honorarios:30000, inicio:d(-90), entrega:d(150), equipo:['u_diego'] },
  ];
  O[0].comentarios = [{ id:'k1', autor:'u_diego', texto:'@Mateo confirma con el carpintero las medidas finales de la celosía antes del viernes.', fecha:ts(20) }, { id:'k2', autor:'u_mateo', texto:'Listo, coordinado para el jueves en obra.', fecha:ts(5) }];
  const T = [
    ['Revisión de armadura de losa 2.º piso','o1','u_mateo',-2,'Urgente','En curso'],['Planos de carpintería de madera','o1','u_diego',4,'Alta','Por hacer'],
    ['Compatibilizar instalaciones sanitarias','o2','u_lucia',6,'Alta','En curso'],['Modelo 3D para presentación al cliente','o2','u_diego',12,'Media','Por hacer'],
    ['Expediente municipal de licencia','o2','u_lucia',20,'Alta','Por hacer'],['Cuadro comparativo de contratistas','o3','u_lucia',1,'Urgente','En revisión'],
    ['Detalle de mobiliario de recepción','o3','u_diego',9,'Media','Por hacer'],['Lista de acabados de baños','o4','u_mateo',-1,'Alta','Por hacer'],
    ['Pintura y resanes finales','o4','u_mateo',14,'Media','Por hacer'],['Acta de entrega y garantías','o5','u_lucia',-140,'Media','Hecha'],
    ['Levantamiento topográfico','o6','u_diego',-40,'Baja','Hecha'],['Partida de iluminación exterior','o1','u_diego',-6,'Media','Hecha'],
  ].map((t, i) => ({ id:'t' + (i + 1), titulo:t[0], obra:t[1], responsable:t[2], vence:d(t[3]), prioridad:t[4], estado:t[5], creado:ts(200 - i) }));
  T[0].comentarios = [{ id:'k3', autor:'u_diego', texto:'@Mateo envía fotos del encofrado antes de vaciar.', fecha:ts(30) }];
  const V = [
    ['Visita de obra: vaciado de losa','Visita de obra','o1',1,'09:00','Asia, Cañete',['u_diego','u_mateo']],['Presentación de anteproyecto','Reunión con cliente','o2',3,'16:00','Oficina de Inmobiliaria Altura',['u_diego','u_lucia']],
    ['Apertura de sobres contratistas','Reunión interna','o3',2,'11:00','Estudio NOZ',['u_lucia']],['Supervisión de acabados','Visita de obra','o4',5,'10:30','Barranco',['u_mateo']],
    ['Coordinación semanal del equipo','Reunión interna','',0,'08:30','Estudio NOZ',['u_diego','u_lucia','u_mateo']],['Entrega parcial de planos','Entrega','o2',16,'12:00','Correo / Drive',['u_lucia']],
  ].map((v, i) => ({ id:'v' + (i + 1), titulo:v[0], tipo:v[1], obra:v[2], fecha:d(v[3]), hora:v[4], lugar:v[5], asistentes:v[6], creado:ts(100 - i) }));
  const P = [
    { id:'p1', nombre:'Concretos del Sur', rubro:'Concreto premezclado', contacto:'Raúl Tello', telefono:'987 555 201', email:'ventas@concretosdelsur-ejemplo.pe' },
    { id:'p2', nombre:'Carpintería Huamán', rubro:'Carpintería de madera', contacto:'Julio Huamán', telefono:'965 555 118' },
    { id:'p3', nombre:'Vidriería Pacífico', rubro:'Vidrios y aluminio', contacto:'Silvia Rojas', telefono:'01 555 0177', email:'cotiza@vidriospacifico-ejemplo.pe' },
    { id:'p4', nombre:'Luminaria Norte', rubro:'Iluminación', contacto:'Pedro Díaz', telefono:'944 555 902' },
    { id:'p5', nombre:'Sanitarios Rímac', rubro:'Sanitarios y grifería', contacto:'Lorena Vega', telefono:'01 555 0133' },
  ];
  const CO = [
    ['Concreto f\'c 210 para losa','o1','p1',-3,18500,'Pedido'],['Celosía y puertas de madera','o1','p2',-10,24000,'Pagado'],['Mamparas de aluminio','o4','p3',-15,9800,'Recibido'],
    ['Luminarias exteriores','o1','p4',-6,6200,'Cotizando'],['Grifería y sanitarios','o4','p5',-8,7400,'Pagado'],['Vidrio templado recepción','o3','p3',2,5600,'Cotizando'],
  ].map((c, i) => ({ id:'co' + (i + 1), descripcion:c[0], obra:c[1], proveedor:c[2], fecha:d(c[3]), monto:c[4], estado:c[5], creado:ts(90 - i) }));
  const DO = [
    ['Planta general y cortes','o1','Plano','v4',-12],['Contrato de servicios profesionales','o1','Contrato','v1',-170],['Anteproyecto arquitectura','o2','Plano','v2',-8],
    ['Presupuesto de obra','o4','Presupuesto','v3',-30],['Bases de licitación','o3','Memoria','v1',-20],['Licencia de edificación','o2','Licencia','trámite',-5],
  ].map((x, i) => ({ id:'d' + (i + 1), nombre:x[0], obra:x[1], categoria:x[2], version:x[3], fecha:d(x[4]), enlace:'https://drive.google.com/', creado:ts(80 - i) }));
  const FI = [
    ['Adelanto 30 %','o1',-165,14400,'Cobrado','Transferencia','E001-120'],['Segunda cuota 30 %','o1',-60,14400,'Cobrado','Transferencia','E001-131'],['Tercera cuota 20 %','o1',30,9600,'Por cobrar','Transferencia',''],
    ['Adelanto anteproyecto','o2',-55,36000,'Cobrado','Transferencia','E001-128'],['Adelanto 50 %','o3',-40,18000,'Cobrado','Transferencia','E001-129'],
    ['Adelanto 50 %','o4',-115,11000,'Cobrado','Yape / Plin',''],['Liquidación final','o5',-125,12000,'Cobrado','Transferencia','E001-110'],['Adelanto 40 %','o6',-85,12000,'Cobrado','Efectivo',''],['Cuota mensual de supervisión','o4',-3,5500,'Cobrado','Transferencia','E001-137'],
  ].map((f, i) => ({ id:'f' + (i + 1), concepto:f[0], obra:f[1], fecha:d(f[2]), monto:f[3], estado:f[4], medio:f[5], comprobante:f[6], creado:ts(70 - i) }));
  const AV = [{ id:'a1', para:'u_diego', de:'u_lucia', texto:'Lucía te mencionó en «Edificio Los Álamos»: @Diego ¿validamos el núcleo de escaleras hoy?', col:'obras', refId:'o2', fecha:ts(2), leido:false }];
  O[1].comentarios = [{ id:'k4', autor:'u_lucia', texto:'@Diego ¿validamos el núcleo de escaleras hoy?', fecha:ts(2) }];
  return { settings:{ nombre:'NOZ Arquitectos', moneda:'S/', restringidas:[], pinHash:'' }, members:M, meId:'u_diego',
    data:{ clientes:C, obras:O, tareas:T, visitas:V, proveedores:P, compras:CO, documentos:DO, finanzas:FI, avisos:AV } };
}

/* ================= Fotos ================= */
// Las fotos se achican en el teléfono (máx. 1600 px, JPG) y se guardan en Firestore, sin Firebase Storage (que exige plan de pago).
// fotos/{id}: datos + miniatura (para la galería) · fotosimg/{id}: la foto grande (solo se baja al abrirla).
const FOTO_COLS = ['obras','visitas','tareas','documentos','compras'];
const IFOTO = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/></svg>';
const Fotos = {
  cache:{}, loading:{}, mem:[], memImg:{}, busy:'',
  key(col, id) { return col + '/' + id; },
  obraDe(col, id) { if (col === 'obras') return id; const r = byId(col, id); return (r && r.obra) || ''; },
  canAdd() { return canComment() && rol() !== 'invitado'; },
  canDel(f) { return isAdmin() || f.autor === S.me.id; },
  async list(col, id) {
    const campo = col === 'obras' ? 'obra' : 'padre', valor = col === 'obras' ? id : this.key(col, id);
    if (S.mode !== 'firebase') return this.mem.filter(f => f[campo] === valor);
    const F = Fire.F, q = F.query(F.collection(Fire.db, 'workspaces', WS_ID, 'fotos'), F.where(campo, '==', valor));
    return (await F.getDocs(q)).docs.map(d => ({ id:d.id, ...d.data() }));
  },
  load(col, id, force) {
    const k = this.key(col, id); if (this.loading[k] || (!force && this.cache[k])) return;
    this.loading[k] = true;
    this.list(col, id).then(l => { this.cache[k] = l.sort((a, b) => String(b.creado).localeCompare(String(a.creado))); })
      .catch(e => { console.warn('fotos', e); this.cache[k] = []; })
      .finally(() => { this.loading[k] = false; if (S.ficha && S.ficha.col === col && S.ficha.id === id) renderFicha(); });
  },
  refresh() { this.cache = {}; if (S.ficha) this.load(S.ficha.col, S.ficha.id, true); },
  box(col, id) {
    if (!FOTO_COLS.includes(col)) return '';
    const k = this.key(col, id), l = this.cache[k];
    if (!l) this.load(col, id);
    const add = this.canAdd() ? `<button class="btn sm" data-act="foto-add" data-col="${col}" data-id="${id}" ${this.busy ? 'disabled' : ''}>${IFOTO} Subir fotos</button>` : '';
    const grid = !l ? '<p class="muted small" style="margin:0">Cargando fotos…</p>'
      : l.length ? `<div class="fotos">${l.map(f => `<button class="foto" data-act="foto-ver" data-id="${f.id}" data-k="${esc(k)}" aria-label="Ver foto"><img src="${esc(f.mini)}" alt="" loading="lazy"></button>`).join('')}</div>`
      : `<p class="muted small" style="margin:0">${this.canAdd() ? 'Toca «Subir fotos» para tomar una con la cámara o elegirla de tu galería.' : 'Sin fotos todavía.'}</p>`;
    return `<section><div class="sub-h"><h3>Fotos <span class="muted small">${l ? '(' + l.length + ')' : ''}</span></h3>${add}</div>${this.busy ? `<p class="small" style="margin:0 0 8px"><b>${esc(this.busy)}</b></p>` : ''}${grid}</section>`;
  },
  pick(col, id) {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true; i.style.display = 'none';
    document.body.appendChild(i);
    i.onchange = () => { const files = [...i.files]; i.remove(); if (files.length) this.upload(col, id, files); };
    i.click();
  },
  // Achica la foto en el teléfono: devuelve un JPG en texto (data URL) que no pasa de `max` caracteres.
  async shrink(file, lado, calidad, max) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('formato no compatible')); im.src = url; });
      let s = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight)), q = calidad, out = '';
      for (let n = 0; n < 8; n++) {
        const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * s)); c.height = Math.max(1, Math.round(img.naturalHeight * s));
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        out = c.toDataURL('image/jpeg', q); c.width = c.height = 0;
        if (out.length <= max) return { data:out, w:Math.round(img.naturalWidth * s), h:Math.round(img.naturalHeight * s) };
        if (q > 0.5) q -= 0.1; else s *= 0.8;
      }
      throw new Error('la foto es demasiado grande');
    } finally { URL.revokeObjectURL(url); }
  },
  async upload(col, id, files) {
    const obra = this.obraDe(col, id), padre = this.key(col, id); let ok = 0;
    for (let n = 0; n < files.length; n++) {
      this.busy = `Subiendo foto ${n + 1} de ${files.length}…`; renderFicha();
      try {
        const big = await this.shrink(files[n], 1600, 0.75, 900000), mini = await this.shrink(files[n], 360, 0.6, 60000);
        const f = { id:newId(), obra, padre, mini:mini.data, ancho:big.w, alto:big.h, autor:S.me.id, creado:nowISO() };
        if (S.mode === 'firebase') {
          const F = Fire.F, b = F.writeBatch(Fire.db);
          b.set(Fire.ref('fotosimg', f.id), { img:big.data, autor:S.me.id });
          b.set(Fire.ref('fotos', f.id), Fire.clean(f));
          await b.commit();
        } else { this.mem.push(f); this.memImg[f.id] = big.data; }
        ok++;
      } catch (e) { console.error(e); toast(e.code === 'permission-denied' ? 'Tu rol no permite subir fotos.' : `No se pudo subir la foto ${n + 1}: ${e.message || e}`); }
    }
    this.busy = ''; this.refresh(); renderFicha();
    if (ok) toast(ok === 1 ? 'Foto subida' : `${ok} fotos subidas`);
  },
  find(k, id) { return (this.cache[k] || []).find(f => f.id === id); },
  async img(id) {
    if (S.mode !== 'firebase') return this.memImg[id] || '';
    const s = await Fire.F.getDoc(Fire.ref('fotosimg', id)); return s.exists() ? s.data().img : '';
  },
  async view(k, id) {
    const f = this.find(k, id); if (!f) return;
    const [pc, pid] = String(f.padre || '').split('/'); const pr = byId(pc, pid);
    const titulo = pr && SCHEMA[pc] ? SCHEMA[pc].title(pr) : obraShort(f.obra);
    modal('Foto', `<div class="foto-ver"><img id="foto-img" src="${esc(f.mini)}" alt="">
      <p class="small muted" style="margin:10px 0 12px">${esc(titulo || '')} · ${esc(mname(f.autor) || 'Alguien')} · ${fmtWhen(f.creado)}</p>
      <p class="small muted" style="margin:0 0 12px">Para guardarla en tu iPhone o iPad, mantén el dedo sobre la foto y elige «Guardar en Fotos».</p>
      ${this.canDel(f) ? `<button class="btn sm ghost danger" data-act="foto-del" data-id="${f.id}" data-k="${esc(k)}">${ic('trash')} Eliminar foto</button>` : ''}</div>`, null, '', '');
    try { const big = await this.img(id); const el = $('#foto-img'); if (big && el) el.src = big; } catch (e) { console.warn(e); }
  },
  async del(k, id) {
    try {
      if (S.mode === 'firebase') { const F = Fire.F, b = F.writeBatch(Fire.db); b.delete(Fire.ref('fotos', id)); b.delete(Fire.ref('fotosimg', id)); await b.commit(); }
      else { this.mem = this.mem.filter(f => f.id !== id); delete this.memImg[id]; }
      toast('Foto eliminada');
    } catch (e) { console.error(e); toast(e.code === 'permission-denied' ? 'Solo quien la subió o un administrador puede eliminarla.' : 'No se pudo eliminar: ' + (e.message || e)); }
    this.refresh();
  },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act^="foto-"]'); if (!el) return;
  const { act, col, id, k } = el.dataset;
  if (act === 'foto-add') return Fotos.pick(col, id);
  if (act === 'foto-ver') return Fotos.view(k, id);
  if (act === 'foto-del') return confirmBox('Eliminar foto', '¿Eliminar esta foto? Esta acción no se puede deshacer.', () => Fotos.del(k, id));
});

/* ================= Inicio ================= */
try { const th = store.get('noz-theme', null); if (th) document.documentElement.dataset.theme = th; } catch {}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.install = e; });
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.NOZ_PWA !== false) navigator.serviceWorker.register('sw.js').catch(() => {});
hasInvite();
if (S.mode === 'firebase') Fire.start();
else if (window.NOZ_AUTODEMO) Demo.start();
else showLogin();
}

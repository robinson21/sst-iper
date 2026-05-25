
const {useState, useEffect, useRef, useCallback, useMemo} = React;

/* ================================================
   UTILIDADES
   ================================================ */
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2, 5);

const getClassification = (nivel) => {
  if (nivel >= 17) return {text: 'CRITICO', color: '#ef4444', bg: 'bg-red-600'};
  if (nivel >= 10) return {text: 'ALTO', color: '#f97316', bg: 'bg-orange-500'};
  if (nivel >= 5) return {text: 'MEDIO', color: '#eab308', bg: 'bg-yellow-500'};
  return {text: 'BAJO', color: '#22c55e', bg: 'bg-green-500'};
};

const calculateRisk = (severidad, probabilidad) => {
  const nivel = severidad * probabilidad;
  return {nivel, ...getClassification(nivel)};
};

/* ================================================
   DATA DEMO
   ================================================ */
const DEMO_RIESGOS = [
  {id:'1', area:'Operaciones', proceso:'Almacenamiento', actividad:'Carga de combustible', peligro:'Derrame de combustible', riesgo:'Incendio', consecuencia:'Quemaduras graves', severidad:5, probabilidad:3, nivel:15, clasificacion:'ALTO', controles:'Procedimiento de carga, detector de derrames, extintores cercanos', responsable:'Jefe de Operaciones'},
  {id:'2', area:'Mantencion', proceso:'Reparacion electrica', actividad:'Trabajo en lineas energizadas', peligro:'Contacto electrico', riesgo:'Electrocucion', consecuencia:'Muerte', severidad:5, probabilidad:2, nivel:10, clasificacion:'ALTO', controles:'Bloqueo/etiquetado, EPP dielectrico, permiso de trabajo', responsable:'Encargado Electrico'},
  {id:'3', area:'Operaciones', proceso:'Distribucion', actividad:'Transporte de combustible', peligro:'Accidente de transito', riesgo:'Colision vehicular', consecuencia:'Lesiones multiples', severidad:4, probabilidad:3, nivel:12, clasificacion:'ALTO', controles:'GPS, capacitacion conductores, check list pre-ruta', responsable:'Jefe de Flota'},
  {id:'4', area:'Administracion', proceso:'Oficina', actividad:'Uso de computador', peligro:'Postura prolongada', riesgo:'TME', consecuencia:'Lumbalgia, tunel carpiano', severidad:2, probabilidad:4, nivel:8, clasificacion:'MEDIO', controles:'Silla ergonomica, pausas activas', responsable:'Prevencionista'},
  {id:'5', area:'Operaciones', proceso:'Almacenamiento', actividad:'Trabajo en altura', peligro:'Caida a distinto nivel', riesgo:'Caida desde altura', consecuencia:'Fracturas, muerte', severidad:5, probabilidad:4, nivel:20, clasificacion:'CRITICO', controles:'Arnes, lineas de vida, barandas, permiso trabajo altura', responsable:'Jefe de Operaciones'},
  {id:'6', area:'Mantencion', proceso:'Pintura', actividad:'Aplicacion de pintura', peligro:'Exposicion a solventes', riesgo:'Intoxicacion', consecuencia:'Dano sistema nervioso', severidad:4, probabilidad:2, nivel:8, clasificacion:'MEDIO', controles:'Ventilacion, mascarilla con filtro', responsable:'Encargado Pintura'},
  {id:'7', area:'Operaciones', proceso:'Almacenamiento', actividad:'Inspeccion de estanques', peligro:'Atmosfera confinada', riesgo:'Asfixia', consecuencia:'Muerte', severidad:5, probabilidad:2, nivel:10, clasificacion:'ALTO', controles:'Deteccion de gases, ventilacion, vigilante', responsable:'Supervisor'},
  {id:'8', area:'Administracion', proceso:'Oficina', actividad:'Jornada prolongada', peligro:'Sobrecarga mental', riesgo:'Estres laboral', consecuencia:'Burnout, ansiedad', severidad:3, probabilidad:4, nivel:12, clasificacion:'ALTO', controles:'Jornada legal, pausas, apoyo psicologico', responsable:'RRHH'},
  {id:'9', area:'Mantencion', proceso:'Limpieza', actividad:'Limpieza de derrames', peligro:'Exposicion quimica', riesgo:'Dermatitis', consecuencia:'Lesion cutanea', severidad:2, probabilidad:3, nivel:6, clasificacion:'MEDIO', controles:'Guantes, procedimiento de limpieza, HDS', responsable:'Encargado Mantencion'},
  {id:'10', area:'Operaciones', proceso:'Despacho', actividad:'Atencion al cliente', peligro:'Violencia laboral', riesgo:'Violencia', consecuencia:'Trauma psicologico', severidad:4, probabilidad:2, nivel:8, clasificacion:'MEDIO', controles:'Protocolo violencia laboral DS 44, camaras', responsable:'Prevencionista'},
  {id:'11', area:'Administracion', proceso:'Oficina', actividad:'Circulacion por pasillos', peligro:'Superficie resbaladiza', riesgo:'Caida mismo nivel', consecuencia:'Esguince', severidad:1, probabilidad:3, nivel:3, clasificacion:'BAJO', controles:'Senalizacion, mantenimiento pisos', responsable:'Mantencion'},
  {id:'12', area:'Operaciones', proceso:'Manipulacion', actividad:'Manipulacion de tambores', peligro:'Esfuerzo fisico', riesgo:'Lesion dorso-lumbar', consecuencia:'Hernia discal', severidad:3, probabilidad:2, nivel:6, clasificacion:'MEDIO', controles:'Carretilla, capacitacion en levantamiento', responsable:'Jefe de Operaciones'}
];

const ICONOS_SST = [
  {emoji:'🔥', nombre:'Incendio', color:'#ef4444'},
  {emoji:'⚡', nombre:'Electrico', color:'#f59e0b'},
  {emoji:'⚙️', nombre:'Mecanico', color:'#6b7280'},
  {emoji:'🧪', nombre:'Quimico', color:'#10b981'},
  {emoji:'🦠', nombre:'Biologico', color:'#8b5cf6'},
  {emoji:'🧍', nombre:'Ergonomico', color:'#3b82f6'},
  {emoji:'🧠', nombre:'Psicosocial', color:'#ec4899'},
  {emoji:'🚗', nombre:'Transito', color:'#f97316'},
  {emoji:'⚠️', nombre:'Caida', color:'#dc2626'},
  {emoji:'🧯', nombre:'Extintor', color:'#ef4444'},
  {emoji:'🏥', nombre:'Botiquin', color:'#22c55e'},
  {emoji:'🚪', nombre:'Evacuacion', color:'#f59e0b'},
  {emoji:'✅', nombre:'Zona segura', color:'#16a34a'}
];

/* ================================================
   COMPONENTE: ESTADISTICA & KPI
   ================================================ */
const KPIs = ({riesgos}) => {
  const total = riesgos.length;
  const critico = riesgos.filter(r => r.nivel >= 17).length;
  const alto = riesgos.filter(r => r.nivel >= 10 && r.nivel < 17).length;
  const medio = riesgos.filter(r => r.nivel >= 5 && r.nivel < 10).length;
  const bajo = riesgos.filter(r => r.nivel < 5).length;
  const controlados = riesgos.filter(r => r.clasificacion === 'BAJO').length;
  const porcentajeControl = total > 0 ? Math.round((controlados / total) * 100) : 0;

  const kpiCards = [
    {label:'Total Riesgos', value:total, icon:'ðŸ“Š', color:'bg-blue-600'},
    {label:'Criticos', value:critico, icon:'ðŸ”´', color:'bg-red-600'},
    {label:'Altos', value:alto, icon:'ðŸŸ ', color:'bg-orange-500'},
    {label:'Controlados', value:`${porcentajeControl}%`, icon:'âœ…', color:'bg-green-600'}
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      {kpiCards.map((kpi, idx) => (
        <div key={idx} className={`${kpi.color} rounded-xl p-4 text-white`}>
          <div className="text-2xl mb-1">{kpi.icon}</div>
          <div className="text-2xl font-bold">{kpi.value}</div>
          <div className="text-xs opacity-80">{kpi.label}</div>
        </div>
      ))}
    </div>
  );
};

const RiskDistribution = ({riesgos}) => {
  const data = [
    {label:'Bajo', value:riesgos.filter(r => r.nivel < 5).length, color:'bg-green-500'},
    {label:'Medio', value:riesgos.filter(r => r.nivel >= 5 && r.nivel < 10).length, color:'bg-yellow-500'},
    {label:'Alto', value:riesgos.filter(r => r.nivel >= 10 && r.nivel < 17).length, color:'bg-orange-500'},
    {label:'Critico', value:riesgos.filter(r => r.nivel >= 17).length, color:'bg-red-600'}
  ];

  return (
    <div className="bg-slate-800 rounded-xl p-4 mb-6">
      <h3 className="text-lg font-bold text-white mb-4">Distribucion de Riesgos</h3>
      <div className="space-y-2">
        {data.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <div className="w-24 text-sm text-slate-300">{item.label}</div>
            <div className="flex-1 bg-slate-700 rounded-full h-6 overflow-hidden">
              <div className={`${item.color} h-full transition-all duration-500`} style={{width:'80%'}}></div>
            </div>
            <div className="w-8 text-right text-sm">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

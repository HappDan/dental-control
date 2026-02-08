import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Clock, Calendar, ChevronDown, CheckCircle2, CircleCheck, X } from 'lucide-react';
import { RegistroTrabajo } from './RegistroTrabajo.jsx'; 

export const GestionCitas = () => {
  const [citas, setCitas] = useState([]);
  const [filtro, setFiltro] = useState('hoy');
  const [loading, setLoading] = useState(true);
  const [citaACompletar, setCitaACompletar] = useState(null);

  const obtenerCitas = async () => {
    setLoading(true);
    const ahora = new Date();
    let query = supabase.from('citas').select(`*, clientes(nombre_completo, telefono)`);

    const inicioDía = new Date(ahora.setHours(0,0,0,0)).toISOString();
    const finDía = new Date(ahora.setHours(23,59,59,999)).toISOString();

    if (filtro === 'hoy') {
      query = query.gte('fecha_hora', inicioDía).lte('fecha_hora', finDía);
    } else if (filtro === 'semana') {
      const proximaSemana = new Date(ahora.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      query = query.gte('fecha_hora', inicioDía).lte('fecha_hora', proximaSemana);
    } else if (filtro === 'mes') {
      const proximoMes = new Date(ahora.getFullYear(), ahora.getMonth() + 1, ahora.getDate()).toISOString();
      query = query.gte('fecha_hora', inicioDía).lte('fecha_hora', proximoMes);
    }

    const { data, error } = await query.order('fecha_hora', { ascending: true });
    if (!error) setCitas(data);
    setLoading(false);
  };

  const finalizarProcesoCita = async () => {
    if (!citaACompletar) return;
    const { error } = await supabase
      .from('citas')
      .update({ estado: 'Completada' })
      .eq('id', citaACompletar.id);

    if (error) {
      alert("Error al cerrar cita: " + error.message);
    } else {
      setCitaACompletar(null);
      obtenerCitas();
    }
  };

  useEffect(() => {
    obtenerCitas();
  }, [filtro]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Control de Citas</h2>
        <div className="relative inline-block w-full sm:w-48">
          <select 
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="w-full appearance-none bg-white border border-blue-200 text-blue-700 py-2 px-4 pr-10 rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-sm transition-all text-sm"
          >
            <option value="hoy">Hoy</option>
            <option value="semana">Esta Semana</option>
            <option value="mes">Este Mes</option>
            <option value="todas">Todas</option>
          </select>
          <ChevronDown className="absolute right-3 top-2.5 text-blue-500 pointer-events-none" size={18} />
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center p-12 text-gray-400 italic">Cargando agenda...</div>
        ) : citas.length > 0 ? (
          citas.map((cita) => (
            <div key={cita.id} className={`bg-white border-l-4 ${cita.estado === 'Completada' ? 'border-green-500' : 'border-blue-500'} p-3 sm:p-4 rounded-xl shadow-sm flex items-center justify-between hover:shadow-md transition-all gap-2`}>
              <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
                <div className={`text-center p-1 sm:p-2 rounded-lg border min-w-[70px] sm:min-w-[80px] ${cita.estado === 'Completada' ? 'bg-green-50 border-green-100' : 'bg-blue-50 border-blue-100'}`}>
                  <Clock className={`mx-auto mb-1 ${cita.estado === 'Completada' ? 'text-green-600' : 'text-blue-600'}`} size={14} />
                  <span className={`text-[10px] sm:text-xs font-black block ${cita.estado === 'Completada' ? 'text-green-700' : 'text-blue-700'}`}>
                    {new Date(cita.fecha_hora).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <div className={`text-[9px] uppercase font-bold ${cita.estado === 'Completada' ? 'text-green-400' : 'text-blue-400'}`}>
                    {new Date(cita.fecha_hora).toLocaleDateString([], { day: 'numeric', month: 'short' })}
                  </div>
                </div>
                <div className="truncate">
                  <h3 className={`font-bold text-sm sm:text-base truncate ${cita.estado === 'Completada' ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                    {cita.clientes?.nombre_completo}
                  </h3>
                  <p className="text-xs text-gray-500 italic truncate">{cita.motivo}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
                <span className={`text-[9px] sm:text-[10px] px-2 py-1 rounded-full font-black uppercase ${
                  cita.estado === 'Pendiente' ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'
                }`}>
                  {cita.estado === 'Pendiente' ? 'Pendiente' : 'Listo'}
                </span>
                
                {cita.estado === 'Pendiente' && (
                  <button 
                    onClick={() => setCitaACompletar(cita)}
                    className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white text-xs font-bold p-2 sm:px-3 sm:py-2 rounded-lg transition-colors shadow-sm active:scale-95"
                    title="Completar Cita"
                  >
                    <CircleCheck size={18} />
                    <span className="hidden sm:inline">Completar</span>
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white border-2 border-dashed border-gray-100 rounded-2xl p-16 text-center">
            <CheckCircle2 className="mx-auto text-gray-200 mb-2" size={40} />
            <p className="text-gray-400 font-medium">No hay citas en este rango.</p>
          </div>
        )}
      </div>

      {citaACompletar && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="relative w-full max-w-lg">
            <button 
              onClick={() => setCitaACompletar(null)}
              className="absolute -top-10 right-0 text-white hover:text-gray-300 flex items-center gap-1 text-sm font-bold"
            >
              <X size={20} /> <span className="hidden sm:inline">Cancelar</span>
            </button>
            <RegistroTrabajo 
              clienteId={citaACompletar.cliente_id}
              citaId={citaACompletar.id}
              clienteNombre={citaACompletar.clientes.nombre_completo}
              onFinalizar={finalizarProcesoCita}
            />
          </div>
        </div>
      )}
    </div>
  );
};
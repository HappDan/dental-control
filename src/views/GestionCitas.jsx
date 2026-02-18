import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  Clock, Calendar, ChevronDown, CheckCircle2,
  CircleCheck, X, Pencil, Trash2, AlertCircle
} from 'lucide-react';
import { RegistroTrabajo } from './RegistroTrabajo.jsx';
import { AlertaModal } from '../components/alertas/Alertas.jsx';

export const GestionCitas = () => {
  const [citas, setCitas] = useState([]);
  const [filtro, setFiltro] = useState('hoy');
  const [loading, setLoading] = useState(true);
  const [citaACompletar, setCitaACompletar] = useState(null);
  const [citaAEditar, setCitaAEditar] = useState(null);
  const [alertaConfig, setAlertaConfig] = useState({ abierta: false });

  const obtenerCitas = async () => {
    setLoading(true);
    const ahora = new Date();
    let query = supabase.from('citas').select(`*, clientes(nombre_completo, telefono)`);

    // Ajuste de filtros considerando el horario de Guatemala
    if (filtro === 'hoy') {
      const inicio = new Date(ahora.setHours(0, 0, 0, 0)).toISOString();
      const fin = new Date(ahora.setHours(23, 59, 59, 999)).toISOString();
      query = query.gte('fecha_hora', inicio).lte('fecha_hora', fin);
    } else if (filtro === 'semana') {
      const inicio = new Date(ahora.setHours(0, 0, 0, 0)).toISOString();
      const proximaSemana = new Date(ahora.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      query = query.gte('fecha_hora', inicio).lte('fecha_hora', proximaSemana);
    } else if (filtro === 'mes') {
      const inicio = new Date(ahora.setHours(0, 0, 0, 0)).toISOString();
      const proximoMes = new Date(ahora.getFullYear(), ahora.getMonth() + 1, ahora.getDate()).toISOString();
      query = query.gte('fecha_hora', inicio).lte('fecha_hora', proximoMes);
    }

    const { data, error } = await query.order('fecha_hora', { ascending: true });
    if (!error) setCitas(data);
    setLoading(false);
  };

  const confirmarEliminar = (id) => {
    setAlertaConfig({
      abierta: true,
      tipo: 'warning',
      titulo: '¿Eliminar Cita?',
      mensaje: 'Esta acción no se puede deshacer y el paciente perderá su turno.',
      esConfirmacion: true,
      onConfirm: () => ejecutarEliminacion(id)
    });
  };

  const ejecutarEliminacion = async (id) => {
    const { error } = await supabase.from('citas').delete().eq('id', id);
    if (!error) {
      setAlertaConfig({
        abierta: true,
        tipo: 'success',
        titulo: 'Eliminado',
        mensaje: 'La cita se ha borrado correctamente.',
        onConfirm: () => { setAlertaConfig({ abierta: false }); obtenerCitas(); }
      });
    }
  };

  const guardarEdicion = async (e) => {
    e.preventDefault();
    const f = e.target;
    const nuevaFechaHora = `${f.fecha.value}T${f.hora.value}:00-06:00`;

    const { error } = await supabase
      .from('citas')
      .update({
        fecha_hora: nuevaFechaHora,
        motivo: f.motivo.value,
        notas: f.notas.value
      })
      .eq('id', citaAEditar.id);

    if (!error) {
      setCitaAEditar(null);
      obtenerCitas();
    } else {
      alert("Error al actualizar: " + error.message);
    }
  };

  const finalizarProcesoCita = async () => {
    if (!citaACompletar) return;
    const { error } = await supabase
      .from('citas')
      .update({ estado: 'Completada' })
      .eq('id', citaACompletar.id);

    if (error) alert("Error: " + error.message);
    else {
      setCitaACompletar(null);
      obtenerCitas();
    }
  };

  useEffect(() => {
    obtenerCitas();
  }, [filtro]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 relative">
      {/* Header y Filtros */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Control de Citas</h2>
        <select
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          className="bg-white border border-blue-200 text-blue-700 py-2 px-4 rounded-xl font-bold focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition-all text-sm cursor-pointer"
        >
          <option value="hoy">Hoy</option>
          <option value="semana">Esta Semana</option>
          <option value="mes">Este Mes</option>
          <option value="todas">Todas</option>
        </select>
      </div>

      {/* Lista de Citas */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center p-12 text-gray-400 italic">Cargando agenda...</div>
        ) : citas.length > 0 ? (
          citas.map((cita) => (
            <div key={cita.id} className={`bg-white border-l-4 ${cita.estado === 'Completada' ? 'border-green-500' : 'border-blue-500'} p-3 sm:p-4 rounded-xl shadow-sm flex items-center justify-between hover:shadow-md transition-all gap-2`}>
              <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
                <div className={`text-center p-1 sm:p-2 rounded-lg border min-w-[70px] sm:min-w-[80px] ${cita.estado === 'Completada' ? 'bg-green-50 border-green-100' : 'bg-blue-50 border-blue-100'}`}>
                  <Clock className={`mx-auto mb-1 ${cita.estado === 'Completada' ? 'text-green-600' : 'text-blue-600'}`} size={14} />
                  <span className="text-[10px] sm:text-xs font-black block">
                    {new Date(cita.fecha_hora).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <div className="text-[9px] uppercase font-bold text-gray-400">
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

              {/* Acciones */}
              <div className="flex items-center gap-1 sm:gap-2">
                {cita.estado === 'Pendiente' && (
                  <>
                    <button onClick={() => setCitaAEditar(cita)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                      <Pencil size={18} />
                    </button>
                    <button onClick={() => confirmarEliminar(cita.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                      <Trash2 size={18} />
                    </button>
                    <button onClick={() => setCitaACompletar(cita)} className="ml-2 flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white text-xs font-bold px-3 py-2 rounded-lg transition-all shadow-sm active:scale-95">
                      <CircleCheck size={18} />
                      <span className="hidden sm:inline">Completar</span>
                    </button>
                  </>
                )}
                {cita.estado === 'Completada' && (
                  <span className="text-[10px] px-2 py-1 bg-green-100 text-green-600 rounded-full font-black uppercase">Finalizada</span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white border-2 border-dashed border-gray-100 rounded-2xl p-16 text-center text-gray-400">
            <CheckCircle2 className="mx-auto mb-2 opacity-20" size={40} />
            <p>No hay citas programadas.</p>
          </div>
        )}
      </div>

      {/* MODAL: COMPLETAR TRABAJO */}
      {citaACompletar && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="relative w-full max-w-lg">
            <button onClick={() => setCitaACompletar(null)} className="absolute -top-10 right-0 text-white flex items-center gap-1 text-sm font-bold">
              <X size={20} /> Cancelar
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

      {/* Renderizar la Alerta al final del JSX */}
      {alertaConfig.abierta && (
        <AlertaModal
          {...alertaConfig}
          onClose={() => setAlertaConfig({ abierta: false })}
        />
      )}

      {/* MODAL: EDITAR CITA */}
      {citaAEditar && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold">Editar Cita</h3>
              <button onClick={() => setCitaAEditar(null)}><X size={20} /></button>
            </div>
            <form onSubmit={guardarEdicion} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Paciente</label>
                <div className="p-2 bg-gray-50 rounded-lg text-gray-700 font-medium">{citaAEditar.clientes.nombre_completo}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Fecha</label>
                  <input name="fecha" type="date" required defaultValue={new Date(citaAEditar.fecha_hora).toISOString().split('T')[0]} className="w-full p-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Hora</label>
                  <input name="hora" type="time" required defaultValue={new Date(citaAEditar.fecha_hora).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })} className="w-full p-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Motivo</label>
                <input name="motivo" type="text" required defaultValue={citaAEditar.motivo} className="w-full p-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Notas</label>
                <textarea name="notas" defaultValue={citaAEditar.notas} className="w-full p-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" rows="2"></textarea>
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg">
                Guardar Cambios
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
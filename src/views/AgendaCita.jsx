import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Calendar, Clock, ClipboardList, UserCheck } from 'lucide-react';
import { AlertaModal, NotificacionRapida } from '../components/alertas/Alertas.jsx';

export const AgendaCita = ({ pacientes, onCitaAgendada }) => {
  const [loading, setLoading] = useState(false);
  const [notificacion, setNotificacion] = useState({ visible: false, mensaje: '', tipo: 'success' });
  const [formData, setFormData] = useState({
    cliente_id: '',
    fecha: '',
    hora: '',
    motivo: '',
    notas: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Combinamos fecha y hora con el offset de Guatemala
    const fecha_hora = `${formData.fecha}T${formData.hora}:00-06:00`;

    const { error } = await supabase
      .from('citas')
      .insert([
        {
          cliente_id: formData.cliente_id,
          fecha_hora: fecha_hora,
          motivo: formData.motivo,
          notas: formData.notas,
          estado: 'Pendiente'
        }
      ]);

    if (!error) {
      // Configuramos la notificación de éxito
      setNotificacion({
        visible: true,
        tipo: 'success',
        mensaje: '¡Cita agendada correctamente en la agenda!'
      });

      // Limpiamos formulario
      setFormData({ cliente_id: '', fecha: '', hora: '', motivo: '', notas: '' });

      // Esperamos para cerrar
      setTimeout(() => {
        if (onCitaAgendada) onCitaAgendada();
      }, 2000);

    } else {
      // Configuramos notificación de error
      setNotificacion({
        visible: true,
        tipo: 'error',
        mensaje: 'No pudimos guardar la cita: ' + error.message
      });
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden border border-blue-100">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 text-white flex items-center gap-2">
        <Calendar size={22} />
        <h2 className="font-bold text-lg">Agendar Nueva Cita</h2>
      </div>

      <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Selector de Paciente */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
            <UserCheck size={16} className="text-blue-500" /> Seleccionar Paciente
          </label>
          <select
            required
            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 text-sm"
            value={formData.cliente_id}
            onChange={(e) => setFormData({ ...formData, cliente_id: e.target.value })}
          >
            <option value="">-- Seleccione un paciente --</option>
            {pacientes.map(p => (
              <option key={p.id} value={p.id}>{p.nombre_completo}</option>
            ))}
          </select>
        </div>

        {/* Fecha */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
            <Calendar size={16} className="text-blue-500" /> Fecha
          </label>
          <input
            required
            type="date"
            className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            value={formData.fecha}
            onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
          />
        </div>

        {/* Hora */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
            <Clock size={16} className="text-blue-500" /> Hora
          </label>
          <input
            required
            type="time"
            className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            value={formData.hora}
            onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
          />
        </div>

        {/* Motivo */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
            <ClipboardList size={16} className="text-blue-500" /> Motivo de Consulta
          </label>
          <input
            placeholder="Ej. Limpieza, Extracción, etc."
            className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            value={formData.motivo}
            onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="md:col-span-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all shadow-md active:transform active:scale-95 disabled:bg-gray-400 mt-2"
        >
          {loading ? 'Agendando...' : 'Confirmar Cita'}
        </button>
      </form>

      {/* Renderizamos la notificación rápida */}
      <NotificacionRapida
        visible={notificacion.visible}
        mensaje={notificacion.mensaje}
        tipo={notificacion.tipo}
        onClose={() => setNotificacion({ ...notificacion, visible: false })}
      />
    </div>
  );
};
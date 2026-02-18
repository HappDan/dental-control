import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Stethoscope, DollarSign, FileText, CreditCard, Image as ImageIcon, Upload } from 'lucide-react';
import { NotificacionRapida } from '../components/alertas/Alertas';

export const RegistroTrabajo = ({ clienteId, citaId, clienteNombre, onFinalizar }) => {
  const [loading, setLoading] = useState(false);
  const [archivo, setArchivo] = useState(null); // Estado para el archivo seleccionado
  const [notificacion, setNotificacion] = useState({ visible: false, mensaje: '', tipo: 'success' });
  const [formData, setFormData] = useState({
    descripcion_trabajo: '',
    costo_total: '',
    monto_pagado: '',
    metodo_pago: 'Efectivo',
    notas_adicionales: ''
  });

  const saldo = (parseFloat(formData.costo_total) || 0) - (parseFloat(formData.monto_pagado) || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Insertamos el trabajo realizado
      const { data: trabajo, error: errorTrabajo } = await supabase
        .from('trabajos_realizados')
        .insert([{
          cliente_id: clienteId,
          cita_id: citaId,
          descripcion_trabajo: formData.descripcion_trabajo,
          costo_total: parseFloat(formData.costo_total),
          notas_adicionales: formData.notas_adicionales
        }])
        .select().single();

      if (errorTrabajo) throw errorTrabajo;

      // 2. Subida de Archivo (Radiografía/Foto)
      if (archivo) {
        const fileExt = archivo.name.split('.').pop();
        const fileName = `${Date.now()}_${archivo.name}`;
        const filePath = `${clienteId}/${fileName}`;

        // Subimos al bucket 'expedientes' (asegúrate de crearlo en Supabase Storage)
        const { error: uploadError } = await supabase.storage
          .from('expedientes')
          .upload(filePath, archivo);

        if (uploadError) throw uploadError;

        // Obtenemos la URL pública
        const { data: { publicUrl } } = supabase.storage
          .from('expedientes')
          .getPublicUrl(filePath);

        // Guardamos en la tabla archivos_adjuntos
        await supabase.from('archivos_adjuntos').insert([{
          trabajo_id: trabajo.id,
          url_archivo: publicUrl,
          nombre_archivo: archivo.name,
          tipo_archivo: archivo.type
        }]);
      }

      // 3. Registro del Pago Inicial
      if (parseFloat(formData.monto_pagado) > 0) {
        await supabase.from('pagos').insert([{
          trabajo_id: trabajo.id,
          monto_pagado: parseFloat(formData.monto_pagado),
          metodo_pago: formData.metodo_pago
        }]);
      }

      setNotificacion({ visible: true, mensaje: '¡Trabajo, pago y archivos registrados con éxito!', tipo: 'success' });

      // Esperar un momento para que se vea la notificación antes de finalizar
      setTimeout(() => {
        if (onFinalizar) onFinalizar();
      }, 2000);

    } catch (error) {
      setNotificacion({ visible: true, mensaje: "Error en el proceso: " + error.message, tipo: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-green-100 max-h-[85vh] overflow-y-auto">
      <div className="bg-green-600 p-4 text-white flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Stethoscope size={20} />
          <h2 className="font-bold">Finalizar Consulta</h2>
        </div>
        <span className="text-xs bg-green-700 px-2 py-1 rounded-full font-bold">{clienteNombre}</span>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {/* Descripción */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1 flex items-center gap-1">
            <FileText size={14} className="text-green-600" /> Descripción del Trabajo
          </label>
          <textarea
            required
            className="w-full p-2 border border-gray-300 rounded-lg h-20 outline-none focus:ring-2 focus:ring-green-500"
            value={formData.descripcion_trabajo}
            onChange={(e) => setFormData({ ...formData, descripcion_trabajo: e.target.value })}
          />
        </div>

        {/* Costos */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Costo Total (Q)</label>
            <input
              required type="number"
              className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
              value={formData.costo_total}
              onChange={(e) => setFormData({ ...formData, costo_total: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Pago Inicial (Q)</label>
            <input
              type="number"
              className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.monto_pagado}
              onChange={(e) => setFormData({ ...formData, monto_pagado: e.target.value })}
            />
          </div>
        </div>

        {/* Archivos Adjuntos */}
        <div className="bg-slate-50 p-4 rounded-lg border-2 border-dashed border-slate-200">
          <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
            <ImageIcon size={16} className="text-purple-600" /> Radiografía o Foto
          </label>
          <label className="flex flex-col items-center justify-center w-full cursor-pointer hover:bg-slate-100 transition-colors">
            <Upload size={24} className="text-slate-400 mb-1" />
            <span className="text-xs text-slate-500 font-medium">
              {archivo ? archivo.name : "Haga clic para adjuntar archivo"}
            </span>
            <input
              type="file"
              className="hidden"
              onChange={(e) => setArchivo(e.target.files[0])}
            />
          </label>
        </div>

        {/* Método y Saldo */}
        <div className="grid grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Método de Pago</label>
            <select
              className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 bg-white"
              value={formData.metodo_pago}
              onChange={(e) => setFormData({ ...formData, metodo_pago: e.target.value })}
            >
              <option value="Efectivo">Efectivo</option>
              <option value="Tarjeta">Tarjeta</option>
              <option value="Transferencia">Transferencia</option>
              <option value="Otro">Otro</option>
            </select>
          </div>
          <div className="bg-slate-100 p-2 rounded-lg border border-slate-200 text-center">
            <p className="text-[10px] uppercase font-black text-slate-400">Saldo Pendiente</p>
            <p className={`text-lg font-black ${saldo > 0 ? 'text-red-500' : 'text-green-600'}`}>
              Q {saldo.toFixed(2)}
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-black py-3 rounded-lg shadow-lg active:scale-95 disabled:bg-gray-300"
        >
          {loading ? 'Subiendo datos...' : 'Guardar y Finalizar'}
        </button>
      </form>

      <NotificacionRapida
        visible={notificacion.visible}
        mensaje={notificacion.mensaje}
        tipo={notificacion.tipo}
        onClose={() => setNotificacion({ ...notificacion, visible: false })}
      />
    </div>
  );
};
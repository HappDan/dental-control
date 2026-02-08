import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { DollarSign, X } from 'lucide-react';

export const NuevoAbono = ({ trabajoId, saldoPendiente, onAbonoRegistrado, onCancelar }) => {
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState('Efectivo');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (parseFloat(monto) > saldoPendiente) {
      alert("El abono no puede ser mayor a la deuda.");
      return;
    }

    setLoading(true);
    const { error } = await supabase
      .from('pagos')
      .insert([{
        trabajo_id: trabajoId,
        monto_pagado: parseFloat(monto),
        metodo_pago: metodo
      }]);

    if (!error) {
      alert("Abono registrado!");
      onAbonoRegistrado();
    } else {
      alert("Error: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[110]">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm border border-blue-100">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-black text-slate-800 uppercase text-sm">Registrar Abono</h3>
          <button onClick={onCancelar} className="text-slate-400 hover:text-red-500"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Monto a pagar</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-2.5 text-green-500" size={18} />
              <input
                required
                type="number"
                step="0.01"
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 font-bold"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Método</label>
            <select
              className="w-full p-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white font-medium"
              value={metodo}
              onChange={(e) => setMetodo(e.target.value)}
            >
              <option value="Efectivo">Efectivo</option>
              <option value="Tarjeta">Tarjeta</option>
              <option value="Transferencia">Transferencia</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-xl shadow-lg transition-all active:scale-95 disabled:bg-slate-300"
          >
            {loading ? 'Procesando...' : 'Confirmar Abono'}
          </button>
        </form>
      </div>
    </div>
  );
};
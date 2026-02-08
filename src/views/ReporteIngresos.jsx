import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { DollarSign, TrendingUp, CreditCard, Wallet, Landmark, Calendar } from 'lucide-react';

export const ReporteIngresos = () => {
  const [ingresos, setIngresos] = useState({ total: 0, desglose: {} });
  const [mes, setMes] = useState(new Date().getMonth() + 1);
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  const obtenerReporte = async () => {
    setLoading(true);
    
    // Rango de fechas para el mes seleccionado
    const inicioMes = new Date(anio, mes - 1, 1).toISOString();
    const finMes = new Date(anio, mes, 0, 23, 59, 59).toISOString();

    const { data, error } = await supabase
      .from('pagos')
      .select('*')
      .gte('fecha_pago', inicioMes)
      .lte('fecha_pago', finMes);

    if (!error) {
      const total = data.reduce((acc, p) => acc + parseFloat(p.monto_pagado), 0);
      const desglose = data.reduce((acc, p) => {
        acc[p.metodo_pago] = (acc[p.metodo_pago] || 0) + parseFloat(p.monto_pagado);
        return acc;
      }, {});
      setIngresos({ total, desglose });
    }
    setLoading(false);
  };

  useEffect(() => {
    obtenerReporte();
  }, [mes, anio]);

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">
          <TrendingUp className="text-green-500" /> Reporte de Ingresos
        </h2>
        
        <div className="flex gap-2">
          <select 
            value={mes} 
            onChange={(e) => setMes(parseInt(e.target.value))}
            className="p-2 border rounded-xl font-bold text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
          >
            {/* Opciones de meses */}
            {["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"].map((m, i) => (
              <option key={i} value={i + 1}>{m}</option>
            ))}
          </select>
          <input 
            type="number" 
            value={anio} 
            onChange={(e) => setAnio(parseInt(e.target.value))}
            className="p-2 border rounded-xl font-bold text-sm w-24 bg-white outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Card de Total Principal */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-blue-200 relative overflow-hidden">
        <DollarSign className="absolute -right-10 -bottom-10 text-white/10" size={200} />
        <p className="text-xs font-black uppercase tracking-[0.3em] opacity-80 mb-2">Ingresos Totales del Mes</p>
        <h3 className="text-5xl font-black italic">Q {ingresos.total.toFixed(2)}</h3>
      </div>

      {/* Desglose por Método */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-full text-green-600"><Wallet size={24} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase">Efectivo</p>
            <p className="text-lg font-black text-slate-800">Q {(ingresos.desglose['Efectivo'] || 0).toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="bg-purple-100 p-3 rounded-full text-purple-600"><CreditCard size={24} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase">Tarjeta</p>
            <p className="text-lg font-black text-slate-800">Q {(ingresos.desglose['Tarjeta'] || 0).toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-full text-blue-600"><Landmark size={24} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase">Transferencia</p>
            <p className="text-lg font-black text-slate-800">Q {(ingresos.desglose['Transferencia'] || 0).toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { 
  User, 
  FileText, 
  DollarSign, 
  Image as ImageIcon, 
  ArrowLeft, 
  Calendar, 
  PlusCircle, 
  X,
  ChevronLeft,
  ChevronRight,
  Search 
} from 'lucide-react';

// --- COMPONENTE INTERNO: MODAL DE ABONO ---
const NuevoAbono = ({ trabajoId, saldoPendiente, onAbonoRegistrado, onCancelar }) => {
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState('Efectivo');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (parseFloat(monto) > saldoPendiente) {
      alert("El abono no puede ser mayor a la deuda actual.");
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
      onAbonoRegistrado();
    } else {
      alert("Error: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[110]">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm border border-blue-100 animate-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">Registrar Abono</h3>
          <button onClick={onCancelar} className="text-slate-400 hover:text-red-500 transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Monto a abonar (Q)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-2.5 text-green-500" size={18} />
              <input
                required
                type="number"
                step="0.01"
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Método de pago</label>
            <select
              className="w-full p-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white font-medium text-sm"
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
            {loading ? 'Procesando...' : 'Confirmar Pago'}
          </button>
        </form>
      </div>
    </div>
  );
};

// --- COMPONENTE PRINCIPAL ---
export const HistorialPaciente = ({ clienteId, onVolver }) => {
  const [cliente, setCliente] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [abonoActivo, setAbonoActivo] = useState(null);

  // Estados para Galería y Buscador
  const [fotos, setFotos] = useState([]);
  const [fotoIndex, setFotoIndex] = useState(0);
  const [busquedaProcedimiento, setBusquedaProcedimiento] = useState('');

  const cargarDatos = async () => {
    setLoading(true);
    const { data: infoCliente } = await supabase.from('clientes').select('*').eq('id', clienteId).single();
    setCliente(infoCliente);

    const { data: trabajos } = await supabase
      .from('trabajos_realizados')
      .select('*, archivos_adjuntos (*), pagos (*)')
      .eq('cliente_id', clienteId)
      .order('fecha', { ascending: false });

    const listaTrabajos = trabajos || [];
    setHistorial(listaTrabajos);

    // Extraer todas las imágenes para el carrusel
    const todasLasFotos = listaTrabajos
      .flatMap(t => t.archivos_adjuntos || [])
      .filter(f => f.tipo_archivo?.includes('image'));
    setFotos(todasLasFotos);

    setLoading(false);
  };

  useEffect(() => {
    cargarDatos();
  }, [clienteId]);

  const nextFoto = () => setFotoIndex((prev) => (prev + 1) % fotos.length);
  const prevFoto = () => setFotoIndex((prev) => (prev - 1 + fotos.length) % fotos.length);

  if (loading) return <div className="p-10 text-center animate-pulse text-blue-500 font-bold tracking-widest uppercase text-xs">Cargando expediente...</div>;

  // Lógica de filtrado para el buscador
  const historialFiltrado = historial.filter(t => 
    t.descripcion_trabajo.toLowerCase().includes(busquedaProcedimiento.toLowerCase()) ||
    (t.notas_adicionales && t.notas_adicionales.toLowerCase().includes(busquedaProcedimiento.toLowerCase()))
  );

  const totalInvertido = historial.reduce((acc, t) => acc + (parseFloat(t.costo_total) || 0), 0);
  const totalPagado = historial.reduce((acc, t) => {
    const pagosTrabajo = t.pagos?.reduce((sum, p) => sum + (parseFloat(p.monto_pagado) || 0), 0) || 0;
    return acc + pagosTrabajo;
  }, 0);
  const deudaTotal = totalInvertido - totalPagado;

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6 animate-in slide-in-from-right duration-300">
      <button onClick={onVolver} className="flex items-center gap-2 text-blue-600 font-black text-xs uppercase hover:bg-blue-50 px-3 py-2 rounded-lg transition-all border border-transparent hover:border-blue-100">
        <ArrowLeft size={16} /> Volver al Directorio
      </button>

      {/* Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 transition-all hover:shadow-md">
          <div className="bg-blue-100 p-3 rounded-full text-blue-600"><User size={24} /></div>
          <div>
            <h2 className="text-xl font-black text-slate-800 leading-tight uppercase tracking-tighter">{cliente?.nombre_completo}</h2>
            <p className="text-xs font-bold text-slate-400">ID: {cliente?.dpi}</p>
          </div>
        </div>

        <div className="bg-green-50 p-6 rounded-2xl border border-green-100 transition-all hover:shadow-md">
          <p className="text-[10px] uppercase font-black text-green-600 tracking-widest mb-1">Total Abonado</p>
          <p className="text-2xl font-black text-green-700">Q {totalPagado.toFixed(2)}</p>
        </div>

        <div className={`p-6 rounded-2xl border transition-all hover:shadow-md ${deudaTotal > 0 ? 'bg-red-50 border-red-100 shadow-red-100' : 'bg-blue-50 border-blue-100'}`}>
          <p className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">Saldo Deudor</p>
          <p className={`text-2xl font-black ${deudaTotal > 0 ? 'text-red-600' : 'text-blue-700'}`}>
            Q {deudaTotal.toFixed(2)}
          </p>
        </div>
      </div>

      {/* CARRUSEL DE GALERÍA */}
      {fotos.length > 0 && (
        <div className="bg-slate-900 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          <h3 className="text-white font-black text-[10px] uppercase tracking-[0.3em] mb-4 flex items-center gap-2 opacity-70">
            <ImageIcon size={14} className="text-blue-400" /> Galería Clínica
          </h3>
          
          <div className="relative aspect-video max-h-[350px] flex items-center justify-center bg-black/40 rounded-2xl overflow-hidden border border-white/5">
            <img 
              src={fotos[fotoIndex].url_archivo} 
              alt="Evidencia" 
              className="h-full object-contain"
            />
            
            {fotos.length > 1 && (
              <>
                <button onClick={prevFoto} className="absolute left-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-all">
                  <ChevronLeft size={20} />
                </button>
                <button onClick={nextFoto} className="absolute right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-all">
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            <div className="absolute bottom-4 right-6 bg-black/60 text-white text-[9px] font-black px-3 py-1 rounded-full backdrop-blur-md border border-white/10">
              {fotoIndex + 1} / {fotos.length}
            </div>
          </div>
          
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
            {fotos.map((foto, idx) => (
              <button 
                key={foto.id} 
                onClick={() => setFotoIndex(idx)}
                className={`flex-shrink-0 w-14 h-14 rounded-xl border-2 transition-all ${idx === fotoIndex ? 'border-blue-500 scale-105 shadow-lg shadow-blue-500/20' : 'border-transparent opacity-40'}`}
              >
                <img src={foto.url_archivo} className="w-full h-full object-cover rounded-lg" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* BUSCADOR DE HISTORIAL */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pt-4 border-t border-slate-100">
        <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
          <FileText size={18} className="text-blue-500" /> Registro de Procedimientos
        </h3>
        
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input 
            type="text"
            placeholder="Buscar procedimiento..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-all"
            value={busquedaProcedimiento}
            onChange={(e) => setBusquedaProcedimiento(e.target.value)}
          />
        </div>
      </div>

      {/* LISTADO DE TRABAJOS FILTRADOS */}
      <div className="space-y-4">
        {historialFiltrado.length > 0 ? (
          historialFiltrado.map((trabajo) => {
            const pagadoEnEsteTrabajo = trabajo.pagos?.reduce((sum, p) => sum + (parseFloat(p.monto_pagado) || 0), 0) || 0;
            const saldoTrabajo = trabajo.costo_total - pagadoEnEsteTrabajo;

            return (
              <div key={trabajo.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition-all hover:border-blue-200">
                <div className="p-5 flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                      <Calendar size={14} /> {new Date(trabajo.fecha).toLocaleDateString()}
                    </div>
                    <h4 className="font-black text-slate-800 text-lg uppercase tracking-tight">{trabajo.descripcion_trabajo}</h4>
                    
                    {trabajo.notas_adicionales && (
                      <p className="text-sm text-slate-500 italic bg-slate-50 p-3 rounded-xl border-l-4 border-slate-200">
                        "{trabajo.notas_adicionales}"
                      </p>
                    )}
                    
                    <div className="flex gap-3 mt-4">
                      {trabajo.archivos_adjuntos?.map(img => (
                        <button 
                          key={img.id} 
                          onClick={() => {
                            const idx = fotos.findIndex(f => f.id === img.id);
                            if(idx !== -1) {
                              setFotoIndex(idx);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          }}
                          className="group relative"
                        >
                          <img src={img.url_archivo} alt="Adjunto" className="w-24 h-24 object-cover rounded-xl border-2 border-slate-100 shadow-sm transition-all group-hover:scale-105 group-hover:border-blue-400" />
                          <div className="absolute inset-0 bg-blue-600/20 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-xl transition-all">
                            <ImageIcon size={20} className="text-white" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="md:text-right flex flex-col justify-between items-end min-w-[180px]">
                    <div className="space-y-1 w-full text-right">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Costo: Q{trabajo.costo_total}</p>
                      <p className="text-sm font-black text-green-600">Abonado: Q{pagadoEnEsteTrabajo}</p>
                      {saldoTrabajo > 0 ? (
                        <div className="mt-2 bg-red-100 text-red-600 text-[10px] font-black px-3 py-1 rounded-full inline-block uppercase tracking-tighter shadow-sm shadow-red-50">
                          Pendiente: Q{saldoTrabajo.toFixed(2)}
                        </div>
                      ) : (
                        <div className="mt-2 bg-green-100 text-green-600 text-[10px] font-black px-3 py-1 rounded-full inline-block uppercase tracking-tighter shadow-sm shadow-green-50">
                          Liquidado
                        </div>
                      )}
                    </div>

                    {saldoTrabajo > 0 && (
                      <button 
                        onClick={() => setAbonoActivo({ id: trabajo.id, saldo: saldoTrabajo })}
                        className="mt-4 flex items-center gap-2 bg-white text-blue-600 border-2 border-blue-500 hover:bg-blue-600 hover:text-white px-4 py-2 rounded-xl text-xs font-black uppercase transition-all shadow-sm active:scale-95"
                      >
                        <PlusCircle size={16} /> Abonar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
            <p className="text-sm font-bold text-slate-400">No se encontraron procedimientos con ese nombre.</p>
          </div>
        )}
      </div>

      {abonoActivo && (
        <NuevoAbono 
          trabajoId={abonoActivo.id} 
          saldoPendiente={abonoActivo.saldo}
          onCancelar={() => setAbonoActivo(null)}
          onAbonoRegistrado={() => {
            setAbonoActivo(null);
            cargarDatos();
          }}
        />
      )}
    </div>
  );
};
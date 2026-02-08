import { useState } from 'react';
import { Search, User, Trash2, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { HistorialPaciente } from './HistorialPaciente.jsx'; // Importamos el nuevo componente

export const ListaPacientes = ({ pacientes, onActualizar }) => {
  const [busqueda, setBusqueda] = useState('');
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);

  const eliminarPaciente = async (e, id, nombre) => {
    e.stopPropagation(); // Evita que se abra el historial al intentar eliminar
    const confirmar = window.confirm(`¿Estás seguro de eliminar a ${nombre}?`);
    if (!confirmar) return;

    const { error } = await supabase.from('clientes').delete().eq('id', id);
    if (error) alert(error.message);
    else onActualizar();
  };

  // Si hay un paciente seleccionado, mostramos su historial
  if (pacienteSeleccionado) {
    return (
      <HistorialPaciente 
        clienteId={pacienteSeleccionado.id} 
        onVolver={() => setPacienteSeleccionado(null)} 
      />
    );
  }

  const filtrados = pacientes.filter(p => 
    p.nombre_completo.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.dpi.includes(busqueda)
  );

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por nombre o DPI..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <button 
          onClick={onActualizar}
          className="bg-white hover:bg-gray-50 border p-2 rounded-lg transition-colors shadow-sm"
        >
          🔄
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtrados.length > 0 ? (
          filtrados.map(paciente => (
            <div 
              key={paciente.id} 
              onClick={() => setPacienteSeleccionado(paciente)} // Abrir historial al hacer clic
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between group transition-all hover:shadow-md hover:border-blue-200 cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 p-3 rounded-full text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <User size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 group-hover:text-blue-700 transition-colors">
                    {paciente.nombre_completo}
                  </h3>
                  <p className="text-sm text-gray-500">DPI: {paciente.dpi}</p>
                  <p className="text-sm text-blue-600 font-medium">{paciente.telefono}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={(e) => eliminarPaciente(e, paciente.id, paciente.nombre_completo)}
                  className="text-gray-300 hover:text-red-500 p-2 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
                <ChevronRight size={20} className="text-gray-300 group-hover:text-blue-500 transition-all group-hover:translate-x-1" />
              </div>
            </div>
          ))
        ) : (
          <p className="col-span-full text-center text-gray-400 py-10 italic">
            No hay pacientes que coincidan con la búsqueda.
          </p>
        )}
      </div>
    </div>
  );
};
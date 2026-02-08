import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { UserPlus, Phone, CreditCard, MapPin } from 'lucide-react';
import { Input } from '../components/Input.jsx';

export const RegistroPaciente = ({ onGuardar }) => { // <--- Recibimos el prop
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ nombre_completo: '', telefono: '', dpi: '', direccion: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const { error } = await supabase
      .from('clientes')
      .upsert([formData], { onConflict: 'dpi' });

    if (!error) {
      setFormData({ nombre_completo: '', telefono: '', dpi: '', direccion: '' });
      if (onGuardar) onGuardar(); // <--- ¡AQUÍ ejecutamos la actualización automática!
    }
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg overflow-hidden mt-10">
      <div className="bg-blue-600 p-4 flex items-center gap-2 text-white">
        <UserPlus size={24} /> <span className="font-bold text-xl">Nuevo Paciente</span>
      </div>
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <Input label="Nombre Completo" required value={formData.nombre_completo} 
               onChange={e => setFormData({...formData, nombre_completo: e.target.value})} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Teléfono" icon={Phone} value={formData.telefono}
                 onChange={e => setFormData({...formData, telefono: e.target.value})} />
          <Input label="DPI" icon={CreditCard} required value={formData.dpi}
                 onChange={e => setFormData({...formData, dpi: e.target.value})} />
        </div>
        <Input label="Dirección" icon={MapPin} value={formData.direccion}
               onChange={e => setFormData({...formData, direccion: e.target.value})} />
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-md disabled:bg-blue-300">
          {loading ? 'Guardando...' : 'Guardar Paciente'}
        </button>
      </form>
    </div>
  );
};
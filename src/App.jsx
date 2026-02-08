import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { Navbar } from './components/Navbar.jsx';
import { RegistroPaciente } from './views/RegistroPaciente.jsx';
import { ListaPacientes } from './views/ListaPacientes.jsx';
import { AgendaCita } from './views/AgendaCita.jsx';
import { GestionCitas } from './views/GestionCitas.jsx';
import { ReporteIngresos } from './views/ReporteIngresos.jsx'; // Nuevo import

function App() {
  const [pacientes, setPacientes] = useState([]);
  const [view, setView] = useState('dashboard');

  const obtenerPacientes = async () => {
    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .order('nombre_completo', { ascending: true });
    if (!error) setPacientes(data);
  };

  useEffect(() => {
    obtenerPacientes();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar view={view} setView={setView} />
      
      <main className="p-4 max-w-5xl mx-auto mt-6">
        {/* Vista de Citas (Dashboard) */}
        {view === 'dashboard' && <GestionCitas />}

        {/* Vista de Nuevo Paciente */}
        {view === 'registro' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <RegistroPaciente onGuardar={obtenerPacientes} />
          </div>
        )}
        
        {/* Vista para Agendar */}
        {view === 'agenda' && (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <AgendaCita pacientes={pacientes} />
          </div>
        )}
        
        {/* Vista de Directorio / Historial */}
        {view === 'lista' && (
          <ListaPacientes pacientes={pacientes} onActualizar={obtenerPacientes} />
        )}

        {/* Vista de Reporte Financiero */}
        {view === 'finanzas' && <ReporteIngresos />}
      </main>
    </div>
  );
}

export default App;
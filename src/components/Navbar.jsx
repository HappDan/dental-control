import { UserPlus, Calendar, Users, LayoutDashboard, TrendingUp } from 'lucide-react';

export const Navbar = ({ view, setView }) => {
  const navItems = [
    { id: 'dashboard', label: 'Citas', icon: LayoutDashboard },
    { id: 'registro', label: 'Pacientes', icon: UserPlus },
    { id: 'agenda', label: 'Agendar', icon: Calendar },
    { id: 'lista', label: 'Directorio', icon: Users },
    { id: 'finanzas', label: 'Finanzas', icon: TrendingUp }, // <-- Nueva pestaña
  ];

  return (
    <nav className="bg-white shadow-md border-b sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <h1 className="text-xl font-black text-blue-900 italic tracking-tighter uppercase">
            Dental<span className="text-blue-500 underline decoration-2 underline-offset-4">Control</span>
          </h1>
          
          <div className="flex gap-1 md:gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-tighter transition-all ${
                  view === item.id 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-blue-600'
                }`}
              >
                <item.icon size={16} strokeWidth={2.5} />
                <span className="hidden lg:block">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};
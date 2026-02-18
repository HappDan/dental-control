import { useState } from 'react';
import { UserPlus, Calendar, Users, LayoutDashboard, TrendingUp, Menu, X } from 'lucide-react';

export const Navbar = ({ view, setView }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Citas', icon: LayoutDashboard },
    { id: 'registro', label: 'Pacientes', icon: UserPlus },
    { id: 'agenda', label: 'Agendar', icon: Calendar },
    { id: 'lista', label: 'Directorio', icon: Users },
    { id: 'finanzas', label: 'Finanzas', icon: TrendingUp },
  ];

  const handleNavClick = (id) => {
    setView(id);
    setIsOpen(false); // Cierra el menú al elegir una opción
  };

  return (
    <nav className="bg-white shadow-md border-b sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* LOGO */}
          <h1 className="text-xl font-black text-blue-900 italic tracking-tighter uppercase">
            Clinica<span className="text-blue-500 underline decoration-2 underline-offset-4">Control</span>
          </h1>

          {/* BOTÓN HAMBURGUESA (Solo visible en móviles) */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-blue-900 hover:bg-slate-100 transition-colors"
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>

          {/* MENÚ DESKTOP (Visible desde tablets en adelante) */}
          <div className="hidden md:flex gap-1 md:gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-tighter transition-all ${view === item.id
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

        {/* MENÚ MÓVIL DESPLEGABLE */}
        {isOpen && (
          <div className="md:hidden pb-4 space-y-2 animate-in slide-in-from-top duration-300">
            <hr className="mb-4 border-slate-100" />
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center gap-4 w-full px-4 py-3 rounded-xl text-sm font-black uppercase tracking-widest transition-all ${view === item.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-slate-500 bg-slate-50'
                  }`}
              >
                <item.icon size={20} strokeWidth={2.5} />
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};
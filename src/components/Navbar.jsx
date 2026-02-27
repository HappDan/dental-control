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
    setIsOpen(false);
  };

  return (
    <>
      {/* NAVBAR DESKTOP: Visible solo desde md en adelante */}
      <nav className="hidden md:block bg-white shadow-md border-b sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-black text-blue-900 italic tracking-tighter uppercase">
              Clinica<span className="text-blue-500 underline decoration-2 underline-offset-4">Control</span>
            </h1>

            <div className="flex gap-2">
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
        </div>
      </nav>

      {/* TAB BAR MÓVIL: Visible solo en móviles, fija en la parte inferior */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-[100] px-4 pb-6 pointer-events-none">
        <div className="flex items-end justify-between bg-blue-600 shadow-2xl rounded-2xl h-16 pointer-events-auto relative overflow-visible">
          {navItems.map((item, index) => {
            const isCenter = item.id === 'agenda';
            const isLast = index === navItems.length - 1;

            if (isCenter) {
              return (
                <div key={item.id} className="relative flex-1 flex justify-center -top-6">
                  <div className="absolute top-1 w-20 h-20 bg-white rounded-full -z-10 shadow-lg"></div>
                  <button
                    onClick={() => setView(item.id)}
                    className={`w-16 h-16 rounded-full flex items-center justify-center transition-all bg-blue-600 text-white shadow-lg active:scale-90 border-4 border-white ${view === item.id ? 'ring-4 ring-blue-600/20' : ''
                      }`}
                  >
                    <item.icon size={32} strokeWidth={2.5} />
                  </button>
                </div>
              );
            }

            return (
              <div key={item.id} className="flex-1 flex h-full items-center relative">
                <button
                  onClick={() => setView(item.id)}
                  className={`w-full h-full flex flex-col items-center justify-center transition-all ${view === item.id ? 'text-white scale-110' : 'text-blue-100/70 hover:text-white'
                    }`}
                >
                  <item.icon size={24} strokeWidth={2.5} />
                </button>
                {!isLast && index !== 1 && (
                  <div className="h-8 w-[1px] bg-white/20 absolute right-0"></div>
                )}
                {/* Divisor especial antes del botón central */}
                {index === 1 && (
                  <div className="h-8 w-[1px] bg-white/20 absolute right-0"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

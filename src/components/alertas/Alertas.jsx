import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle, X } from 'lucide-react';

export const AlertaModal = ({
    tipo = 'success',
    titulo,
    mensaje,
    onClose,
    onConfirm,
    confirmText = "Aceptar",
    cancelText = "Cancelar",
    esConfirmacion = false
}) => {

    const config = {
        success: {
            icon: <CheckCircle2 className="text-green-500" size={48} />,
            bg: 'bg-green-50',
            border: 'border-green-100',
            btn: 'bg-green-600 hover:bg-green-700'
        },
        error: {
            icon: <XCircle className="text-red-500" size={48} />,
            bg: 'bg-red-50',
            border: 'border-red-100',
            btn: 'bg-red-600 hover:bg-red-700'
        },
        warning: {
            icon: <AlertTriangle className="text-amber-500" size={48} />,
            bg: 'bg-amber-50',
            border: 'border-amber-100',
            btn: 'bg-amber-600 hover:bg-amber-700'
        }
    };

    const current = config[tipo];

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[200] animate-in fade-in duration-200">
            <div className={`bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden border ${current.border} transform transition-all scale-100`}>
                <div className="p-6 text-center">
                    <div className="flex justify-center mb-4">
                        {current.icon}
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{titulo}</h3>
                    <p className="text-gray-600 text-sm mb-6">{mensaje}</p>

                    <div className="flex flex-col gap-2">
                        <button
                            onClick={esConfirmacion ? onConfirm : onClose}
                            className={`w-full py-3 text-white font-bold rounded-xl transition-all shadow-md active:scale-95 ${current.btn}`}
                        >
                            {confirmText}
                        </button>

                        {esConfirmacion && (
                            <button
                                onClick={onClose}
                                className="w-full py-3 text-gray-500 font-semibold rounded-xl hover:bg-gray-100 transition-all"
                            >
                                {cancelText}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export const NotificacionRapida = ({
    mensaje,
    tipo = 'success',
    visible,
    onClose
}) => {

    // Efecto para que se cierre sola después de 3 segundos
    React.useEffect(() => {
        if (visible) {
            const timer = setTimeout(() => {
                onClose();
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [visible, onClose]);

    if (!visible) return null;

    const estilos = {
        success: "bg-green-600 shadow-green-200",
        error: "bg-red-600 shadow-red-200",
        warning: "bg-amber-500 shadow-amber-100",
    };

    return (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[300] animate-in fade-in slide-in-from-bottom-10 duration-300">
            <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl text-white font-bold shadow-2xl ${estilos[tipo]}`}>
                {tipo === 'success' && <CheckCircle2 size={20} />}
                {tipo === 'error' && <XCircle size={20} />}
                {tipo === 'warning' && <AlertTriangle size={20} />}
                <span className="text-sm whitespace-nowrap">{mensaje}</span>
                <button onClick={onClose} className="ml-2 hover:opacity-70">
                    <X size={16} />
                </button>
            </div>
        </div>
    );
};
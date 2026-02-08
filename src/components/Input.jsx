export const Input = ({ label, icon: Icon, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
      {Icon && <Icon size={14} />} {label}
    </label>
    <input
      {...props}
      className="w-full p-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
    />
  </div>
);
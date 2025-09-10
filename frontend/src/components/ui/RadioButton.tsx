interface RadioButtonProps {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  label: string;
  className?: string;
}

function RadioButton({ name, value, checked, onChange, label, className = "" }: RadioButtonProps) {
  const handleClick = () => {
    onChange(value);
  };

  return (
    <div 
      className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:border-brand-300 ${
        checked 
          ? 'border-brand-500 bg-brand-50 shadow-sm' 
          : 'border-gray-200 bg-white hover:bg-gray-50'
      } ${className}`}
      onClick={handleClick}
    >
      <div className="relative">
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={(e) => onChange(e.target.value)}
          className="sr-only"
        />
        <div className={`w-5 h-5 rounded-full border-2 transition-all duration-200 ${
          checked 
            ? 'border-brand-500 bg-brand-500' 
            : 'border-gray-300 bg-white'
        }`}>
          {checked && (
            <div className="w-full h-full rounded-full bg-brand-500 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-white"></div>
            </div>
          )}
        </div>
      </div>
      <label 
        className={`ml-3 cursor-pointer flex-1 font-medium transition-colors duration-200 ${
          checked ? 'text-brand-700' : 'text-gray-700'
        }`}
        onClick={(e) => e.preventDefault()} // Prevent double triggering
      >
        {label}
      </label>
    </div>
  );
}

export default RadioButton;
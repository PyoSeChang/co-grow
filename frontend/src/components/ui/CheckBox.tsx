interface CheckBoxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  className?: string;
}

function CheckBox({ id, checked, onChange, label, className = "" }: CheckBoxProps) {
  return (
    <div className={`flex items-center ${className}`}>
      <div className="relative">
        <input
          type="checkbox"
          id={id}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <div
          className={`w-5 h-5 rounded border-2 transition-all duration-200 cursor-pointer flex items-center justify-center ${
            checked
              ? 'border-brand-500 bg-brand-500 shadow-sm'
              : 'border-gray-300 bg-white hover:border-brand-300'
          }`}
          onClick={() => onChange(!checked)}
        >
          {checked && (
            <svg
              className="w-3 h-3 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={3}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </div>
      </div>
      <label
        htmlFor={id}
        className={`ml-3 cursor-pointer font-medium transition-colors duration-200 ${
          checked ? 'text-brand-700' : 'text-gray-700 hover:text-brand-600'
        }`}
      >
        {label}
      </label>
    </div>
  );
}

export default CheckBox;
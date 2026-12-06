type SelectProps<T> = {
  options: readonly T[];
  value: string;
  disabled?: boolean;
  getOptionValue: (option: T) => string;
  getOptionLabel: (option: T) => string;
  onChange: (value: string) => void;
};

export const Select = <T,>({
  options,
  value,
  disabled,
  getOptionValue,
  getOptionLabel,
  onChange,
}: SelectProps<T>) => {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
      className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-200 outline-none focus:border-emerald-400"
    >
      {options.map((option) => {
        const optionValue = getOptionValue(option);
        return (
          <option key={optionValue} value={optionValue}>
            {getOptionLabel(option)}
          </option>
        );
      })}
    </select>
  );
};

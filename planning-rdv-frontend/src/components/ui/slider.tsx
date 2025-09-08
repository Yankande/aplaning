import React from "react";

interface SliderProps {
  min: number;
  max: number;
  step?: number;
  value: number[];
  defaultValue?: number[];
  onValueChange: (value: number[]) => void;
  className?: string;
}

export const Slider: React.FC<SliderProps> = ({
  min,
  max,
  step = 1,
  value,
  defaultValue,
  onValueChange,
  className = "",
}) => {
  const actualValue = value || defaultValue || [min];
  const percentage = ((actualValue[0] - min) / (max - min)) * 100;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value);
    onValueChange([newValue]);
  };

  return (
    <div className={`relative flex w-full items-center ${className}`}>
      <div className="relative h-2 w-full rounded-full bg-gray-200">
        <div 
          className="absolute h-full bg-blue-600" 
          style={{ width: `${percentage}%` }}
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={actualValue[0]}
        onChange={handleChange}
        className="absolute w-full h-2 opacity-0 cursor-pointer"
      />
      <div 
        className="absolute block h-5 w-5 rounded-full border-2 border-blue-600 bg-white"
        style={{ left: `calc(${percentage}% - 10px)` }}
      />
    </div>
  );
};

export default Slider;

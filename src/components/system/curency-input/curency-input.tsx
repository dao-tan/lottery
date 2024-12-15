import React, { useState } from 'react';
import { TextInput, View, Text } from 'react-native';
import { formatCurrency } from '../../../common/util/currency-format';

// Define the props for the CurrencyInput component
interface CurrencyInputProps {
    value?: number;              // value passed from parent (currency amount)
    onChange: (value: number) => void; // callback to handle changes
    placeholder?: string;      // optional placeholder
    className?: string;

}

const CurrencyInput: React.FC<CurrencyInputProps> = ({ className, value, onChange, placeholder = "" }) => {
    const [inputValue, setInputValue] = useState<string>(formatCurrency(value));
    const handleChange = (text: string) => {
        const rawValue = text.replace(/[^0-9]/g, ''); // Remove non-numeric characters
        const numberValue = parseInt(rawValue, 10) || 0;
        setInputValue(formatCurrency(numberValue));   // Update local input value
        onChange(numberValue);                         // Pass value to parent
    };

    return (
        <TextInput
            className={className}
            value={inputValue}
            onChangeText={handleChange}
            placeholder={placeholder}
            keyboardType="numeric"
            style={{ fontSize: 18, padding: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 5 }}
        />
    );
};

export default CurrencyInput;

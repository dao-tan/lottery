import React, { useState } from 'react';
import { TextInput, View, Text } from 'react-native';
import { formatCurrency } from '../../../common/util/currency-format';
import { Input } from '../../ui';

// Define the props for the CurrencyInput component
interface CurrencyInputProps {
    value?: number;              // value passed from parent (currency amount)
    onChange: (value: number) => void; // callback to handle changes
    placeholder?: string;      // optional placeholder
    className?: string;
    isDisabled?: boolean
}

const CurrencyInput: React.FC<CurrencyInputProps> = ({ className, value, onChange, placeholder = "", isDisabled }) => {
    const [inputValue, setInputValue] = useState<string>(formatCurrency(value));
    const handleChange = (text: string) => {
        const rawValue = text.replace(/[^0-9]/g, ''); // Remove non-numeric characters
        const numberValue = parseInt(rawValue, 10) || 0;
        setInputValue(formatCurrency(numberValue));   // Update local input value
        onChange(numberValue);                         // Pass value to parent
    };

    return (
        <TextInput
            editable={isDisabled}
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

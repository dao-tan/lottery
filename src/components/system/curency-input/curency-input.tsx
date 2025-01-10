import React, { useState } from 'react';
import { formatCurrency } from '../../../common/util/currency-format';
import { HStack, Input, View, Text, InputField, InputSlot, Icon, ButtonText, Tooltip, TooltipContent, TooltipText } from '../../ui';
import { t } from 'i18next';
import { Button, TextInput } from 'react-native';
import { InfoIcon } from 'lucide-react-native';

// Define the props for the CurrencyInput component
interface CurrencyInputProps {
    value?: number;              // value passed from parent (currency amount)
    onChange: (value: number) => void; // callback to handle changes
    placeholder?: string;      // optional placeholder
    className?: string;
    isDisabled?: boolean;
    label?: string;      // optional placeholder
    isRequired?: boolean;

}

const CurrencyInput: React.FC<CurrencyInputProps> = ({ className, value, onChange, placeholder = "", isDisabled, label, isRequired = false }) => {
    const [showTooltip, setShowTooltip] = useState(false);
    const [inputValue, setInputValue] = useState<string>(formatCurrency(value));
    console.log('value', value ?? 'null', inputValue ?? 'null');
    const handleChange = (text: string) => {
        const rawValue = text.replace(/[^0-9]/g, ''); // Remove non-numeric characters
        const numberValue = parseInt(rawValue, 10) || 0;
        setInputValue(formatCurrency(numberValue));   // Update local input value
        onChange(numberValue);                         // Pass value to parent
    };

    return (
        <>
            <TextInput
                editable={isDisabled}
                className={className}
                value={formatCurrency(value)}
                onChangeText={handleChange}
                placeholder={placeholder}
                keyboardType="numeric"
                style={{ fontSize: 18, padding: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 5, alignContent: 'center', alignItems: 'center' }}
            />
        </>

    );
};

export default CurrencyInput;

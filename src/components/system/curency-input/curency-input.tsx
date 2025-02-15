import React, { useEffect, useState } from 'react';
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

const CurrencyInput: React.FC<CurrencyInputProps> = ({
    className,
    value,
    onChange,
    placeholder = "",
    isDisabled
}) => {
    const [inputValue, setInputValue] = useState<string>(formatCurrency(value));

    // Cập nhật input khi value từ props thay đổi
    useEffect(() => {
        setInputValue(formatCurrency(value));
    }, [value]);

    const handleChange = (text: string) => {
        const rawValue = text.replace(/[^0-9]/g, ''); // Chỉ giữ số
        const numberValue = parseInt(rawValue, 10) || 0;

        setInputValue(formatCurrency(numberValue)); // Cập nhật input
        onChange(numberValue); // Gửi giá trị mới lên component cha
    };

    return (
        <TextInput
            editable={!isDisabled}
            className={className}
            value={inputValue}
            onChangeText={handleChange}
            placeholder={placeholder}
            keyboardType="numeric"
            style={{ fontSize: 18, padding: 8, borderWidth: 1, borderColor: '#ccc', borderRadius: 4 }}
        />
    );
};
export default CurrencyInput;

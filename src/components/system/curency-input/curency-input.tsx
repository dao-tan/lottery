import React, { useEffect, useState } from 'react';
import { formatCurrency } from '../../../common/util/currency-format';
import { HStack, Input, View, Text, InputField, InputSlot, Icon, ButtonText, Tooltip, TooltipContent, TooltipText } from '../../ui';
import { t } from 'i18next';
import { Button, Keyboard, KeyboardAvoidingView, Platform, TextInput, TouchableWithoutFeedback } from 'react-native';
import { InfoIcon } from 'lucide-react-native';

interface CurrencyInputProps {
    value?: number;
    onChange: (value: number) => void;
    placeholder?: string;
    className?: string;
    isDisabled?: boolean;
    label?: string;
    isRequired?: boolean;
}

const CurrencyInput: React.FC<CurrencyInputProps> = ({
    className,
    value,
    onChange,
    placeholder = "",
    isDisabled,
}) => {
    const [inputValue, setInputValue] = useState<string>(formatCurrency(value));

    useEffect(() => {
        setInputValue(formatCurrency(value));
    }, [value]);

    const handleChange = (text: string) => {
        const rawValue = text.replace(/[^0-9]/g, ""); // Chỉ giữ số
        const numberValue = parseInt(rawValue, 10) || 0;

        setInputValue(formatCurrency(numberValue));
        onChange(numberValue);
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={{ flex: 1, justifyContent: "center", paddingHorizontal: 16 }}>
                    <TextInput
                        editable={!isDisabled}
                        className={className}
                        value={inputValue}
                        onChangeText={handleChange}
                        placeholder={placeholder}
                        keyboardType="numeric"
                        style={{
                            fontSize: 18,
                            padding: 8,
                            borderWidth: 1,
                            borderColor: "#ccc",
                            borderRadius: 4,
                        }}
                    />
                </View>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
};

export default CurrencyInput;
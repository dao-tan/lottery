import React, { useEffect, useState } from 'react';
import { formatCurrency } from '../../../common/util/currency-format';
import { HStack, Input, View, Text, InputField, InputSlot, Icon, ButtonText, Tooltip, TooltipContent, TooltipText } from '../../ui';
import { t } from 'i18next';
import { Button, TextInput } from 'react-native';
import { InfoIcon } from 'lucide-react-native';
import { doReadNumber, ReadingConfig } from '../../../common/read-vietnamese-number';

// interface CurrencyInputProps {
//     value?: number;              // value passed from parent (currency amount)
//     onChange: (value: number) => void; // callback to handle changes
//     placeholder?: string;      // optional placeholder
//     className?: string;
//     isDisabled?: boolean;
//     label?: string;      // optional placeholder
//     isRequired?: boolean;

// }

// const CurrencyInput: React.FC<CurrencyInputProps> = ({
//     className,
//     value,
//     onChange,
//     placeholder = "",
//     isDisabled
// }) => {
//     const [inputValue, setInputValue] = useState<string>(formatCurrency(value));

//     // Cập nhật input khi value từ props thay đổi
//     useEffect(() => {
//         setInputValue(formatCurrency(value));
//     }, [value]);

//     const handleChange = (text: string) => {
//         const rawValue = text.replace(/[^0-9]/g, ''); // Chỉ giữ số
//         const numberValue = parseInt(rawValue, 10) || 0;

//         setInputValue(formatCurrency(numberValue)); // Cập nhật input
//         onChange(numberValue); // Gửi giá trị mới lên component cha
//     };

//     return (
//         <TextInput

//             editable={!isDisabled}
//             className={className}
//             value={inputValue}
//             onChangeText={handleChange}
//             placeholder={placeholder}
//             keyboardType="numeric"
//             style={{ fontSize: 18, padding: 8, borderWidth: 1, borderColor: '#ccc', borderRadius: 4 }}
//         />
//     );
// };
// export default CurrencyInput;
interface CurrencyInputProps {
    value?: number;              // value passed from parent (currency amount)
    onChange: (value: number) => void; // callback to handle changes
    placeholder?: string;      // optional placeholder
    className?: string;
    isDisabled?: boolean;
    label?: string;      // optional label
    isRequired?: boolean;
    isShowMoney?: boolean;
}

const CurrencyInput: React.FC<CurrencyInputProps> = ({
    className,
    value,
    onChange,
    placeholder = "",
    isDisabled,
    label,
    isRequired = false,
    isShowMoney = false,
}) => {
    const [inputValue, setInputValue] = useState<string>(formatCurrency(value));
    let result: string;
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
    // if (isShowMoney && inputValue) {
    //     console.log(inputValue);
    //     const config = new ReadingConfig()
    //     config.unit = ['đồng']
    //     result = doReadNumber(config, inputValue.toString())
    // }

    return (
        <View className={className}>
            {/* Hiển thị Label nếu có */}
            {label && (
                <Text style={{ fontSize: 16, fontWeight: "500", marginBottom: 4 }}>
                    {t(label)} {isRequired && <Text style={{ color: "red" }}>*</Text>}
                </Text>
            )}

            <TextInput
                maxLength={15}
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
                    borderRadius: 4
                }}
            />
            {/* {inputValue && isShowMoney && result && <Text className='text-lg'>
                <Text style={{ color: "red" }}>{result}</Text>
            </Text>} */}
        </View>
    );
};
export default CurrencyInput;

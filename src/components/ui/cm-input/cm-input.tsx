import React, { useEffect, useState } from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, CalendarIcon } from 'lucide-react-native';
import { FormControl, FormControlError, FormControlErrorIcon, FormControlErrorText, FormControlLabel, FormControlLabelText } from '../form-control';
import { Input, InputField, InputSlot } from '../input';
import { ActivityIndicator } from 'react-native';
import { Select, SelectTrigger, SelectInput, SelectIcon, SelectPortal, SelectBackdrop, SelectContent, SelectDragIndicatorWrapper, SelectDragIndicator, SelectItem } from '../select';
import CalendarPicker from '../../system/calendar/calendar';
import { Button, ButtonText, ChevronDownIcon, HStack, Icon, View } from '../../ui'

interface CmInputProps {
    className: string;
    label?: string;
    defaultValue?: string;
    handleKeyPress?: () => void;
    handleInPutPress?: () => void;
    errors?: any;
    validationSchema?: any;
    placeholder?: string;
    children?: any;
    isReadOnly?: boolean;
    inputText?: string | null;
    type?: string;
    isRequired?: boolean;
    options?: { label: string; value: string }[];
    onInputChange?: (value: string) => void;
}
const CmInput: React.FC<CmInputProps> = ({
    label,
    defaultValue = "",
    inputText,
    handleKeyPress,
    handleInPutPress,
    errors,
    validationSchema,
    className,
    children,
    placeholder,
    isReadOnly,
    type = "text",
    isRequired,
    onInputChange,
    options = [],
}) => {
    const [value, setValue] = useState(defaultValue);
    const [isCalendarVisible, setCalendarVisible] = useState(false);

    // Đồng bộ giá trị inputText vào state value
    useEffect(() => {
        if (inputText !== undefined && inputText !== null) {
            setValue(inputText);
        }
    }, [inputText]);

    const handleChange = (val: string) => {
        setValue(val);
        if (onInputChange) {
            onInputChange(val);
        }
    };

    const handleDateSelect = (date: string) => {
        const utcDate = new Date(date).toISOString(); // Convert date to UTC format
        handleChange(utcDate); // Cập nhật giá trị vào state
        setCalendarVisible(false); // Đóng lịch
    };

    const handleBlur = () => {
        // Xử lý logic khi ô input mất focus (nếu cần)
    };

    return (
        <FormControl className={className}>
            {label &&
                <FormControlLabel>
                    <FormControlLabelText>{label}</FormControlLabelText>
                    {isRequired && <FormControlLabelText className="text-red-600">*</FormControlLabelText>}
                </FormControlLabel>}


            {type === "select" ? (
                <Select
                    onValueChange={(val) => handleChange(val)}
                    selectedValue={value}
                >
                    <SelectTrigger className="w-full justify-between" variant="outline" size="md">
                        <SelectInput placeholder={placeholder} />
                        <SelectIcon className="mr-3" as={ChevronDownIcon} />
                    </SelectTrigger>
                    <SelectPortal>
                        <SelectBackdrop />
                        <SelectContent className="h-full">
                            {options.length > 0 ? (
                                options.map((option, index) => (
                                    <SelectItem key={index} label={option.label} value={option.value} />
                                ))
                            ) : (
                                <ActivityIndicator className="items-center" size="small" />
                            )}
                        </SelectContent>
                    </SelectPortal>
                </Select>
            ) : (
                <Input isReadOnly={isReadOnly}>
                    {type === "datepicker" && (
                        <>
                            <InputField
                                value={value ? new Date(value).toLocaleDateString("vi-VN") : ""}
                                placeholder={placeholder}
                                onChangeText={handleChange}
                                onBlur={handleBlur}
                                onSubmitEditing={handleInPutPress}
                                onPressIn={() => setCalendarVisible(true)}
                                onKeyPress={() => setCalendarVisible(true)}
                                returnKeyType="done"
                            />
                            {isCalendarVisible && (
                                <CalendarPicker
                                    visible={isCalendarVisible}
                                    onClose={() => setCalendarVisible(false)}
                                    onDateSelect={handleDateSelect}
                                />
                            )}
                        </>
                    )}
                    {type === 'datepicker' && (
                        <InputSlot onPress={handleInPutPress}>
                            <Icon className="mr-3" as={CalendarIcon} size="md" />
                        </InputSlot>
                    )}

                    {type === "text" && (
                        <InputField
                            value={value}
                            placeholder={placeholder}
                            onBlur={handleBlur}
                            onSubmitEditing={handleKeyPress}
                            returnKeyType="done"
                            onPress={handleInPutPress}
                            onChangeText={handleChange}
                        />
                    )}
                </Input>
            )}

            {children}
        </FormControl>
    );
};

export default CmInput;

import { AlertTriangle, CalendarIcon } from 'lucide-react-native';
import moment from 'moment';
import React, { useMemo, useState } from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Keyboard, KeyboardTypeOptions } from 'react-native';
import { Box, Button, ButtonText, Checkbox, CheckboxGroup, CheckboxIcon, CheckboxIndicator, CheckboxLabel, CheckIcon, ChevronDownIcon, HStack, Icon, Pressable, Text, Textarea, TextareaInput, VStack } from '../../ui';
import {
    FormControl,
    FormControlError,
    FormControlErrorIcon,
    FormControlErrorText,
    FormControlLabel,
    FormControlLabelText
} from '../form-control';
import { Input, InputField, InputSlot } from '../input';
import { Select, SelectBackdrop, SelectContent, SelectInput, SelectItem, SelectPortal, SelectTrigger } from '../select';

interface CmFormInputProps {
    name: string;
    className: string;
    control: any;
    label: string;
    defaultValue?: string;
    handleKeyPress?: () => void;
    handleInPutPress?: () => void;
    errors?: any;
    validationSchema?: any;
    placeholder?: string;
    children?: any;
    isReadOnly?: boolean;
    inputText?: string | null;
    type?: string | "datepicker" | "text" | "textarea" | "select";
    keyboardType?: KeyboardTypeOptions
    isRequired?: boolean;
    options?: { label: string; value: string }[];
    onInputChange?: (name: string,) => void;
    maxLength?: number,
}

const CmFormInput: React.FC<CmFormInputProps> = ({
    name,
    control,
    label,
    defaultValue = "",
    handleKeyPress,
    handleInPutPress,
    errors,
    validationSchema,
    className,
    children,
    placeholder,
    isReadOnly,
    inputText,
    type = 'text',
    isRequired,
    onInputChange,
    options = [],
    keyboardType,
    maxLength
}) => {
    const { t } = useTranslation();
    const itemsPerPage = 10; // Số item mỗi trang
    const [currentPage, setCurrentPage] = useState(1); // Trang hiện tại
    const [searchTerm, setSearchTerm] = useState(""); // Từ khóa tìm kiếm
    // Phân trang option

    const filteredOptions = useMemo(() => {
        if (!searchTerm.trim()) return options;
        return options.filter((option) =>
            option.label.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, options]);
    const paginatedOptions = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return filteredOptions.slice(startIndex, endIndex);
    }, [currentPage, filteredOptions]);

    const totalPages = Math.ceil(filteredOptions.length / itemsPerPage);

    const handlePageChange = (direction: "next" | "prev") => {
        if (direction === "next" && currentPage < totalPages) {
            setCurrentPage((prev) => prev + 1);
        }
        if (direction === "prev" && currentPage > 1) {
            setCurrentPage((prev) => prev - 1);
        }
    };
    const handleKeyPressOff = () => {
        Keyboard.dismiss();
    };

    function renderComponentsByType(onChange: (...event: any[]) => void, onBlur: any, value: any, ...props: any) {
        switch (type) {
            case "select":
                return (
                    <Select
                        className={isReadOnly ? 'opacity-70' : ''}
                        isDisabled={isReadOnly}
                        onValueChange={(val) => {
                            onChange(val);
                            if (onInputChange) {
                                onInputChange(val);
                            }
                            setSearchTerm('');
                        }}
                        selectedValue={options?.find((option) => option.value === value)?.label ?? value}
                    >
                        <SelectTrigger className="w-full justify-between" variant="outline" size="md">
                            <SelectInput placeholder={t(placeholder)} />
                            <Icon className="mr-3" as={ChevronDownIcon} size="md" />
                        </SelectTrigger>
                        <SelectPortal preventScroll={true}>
                            <SelectBackdrop />
                            <SelectContent className="max-h-[80%] min-h-[80%] overflow-y-auto text-black text-xl">
                                <Input className='my-3 mx-3' variant="outline" size="md">
                                    <InputField
                                        size='md'
                                        onChangeText={(text) => {
                                            setSearchTerm(text);
                                            setCurrentPage(1); // Reset về trang đầu
                                        }}
                                    />
                                </Input>
                                {paginatedOptions.length > 0 ? (
                                    <>
                                        {paginatedOptions.map((option, index) => (
                                            <SelectItem key={index} label={option.label} value={option.value} />
                                        ))}
                                        {
                                            options.length > 10 ? <HStack className='p-5 items-end gap-3'>
                                                <Button
                                                    disabled={currentPage === 1}
                                                    onPress={() => handlePageChange("prev")}
                                                    className="flex-1 px-3 py-1 text-sm border rounded"
                                                >
                                                    <ButtonText> {t("lottery.previous")}</ButtonText>

                                                </Button>
                                                <Button
                                                    disabled={currentPage === totalPages}
                                                    onPress={() => handlePageChange("next")}
                                                    className="flex-1 px-3 py-1 text-sm border rounded"
                                                >
                                                    <ButtonText> {t("lottery.next")}</ButtonText>
                                                </Button>
                                            </HStack> : null
                                        }

                                    </>
                                ) : (
                                    <></>
                                )}
                            </SelectContent>
                        </SelectPortal>
                    </Select>)
            case "checkbox":
                return (
                    <Select
                        className={isReadOnly ? 'opacity-70' : ''}
                        isDisabled={isReadOnly}
                        onValueChange={(val) => {
                            onChange(val);
                            if (onInputChange) {
                                onInputChange(val);
                            }
                            setSearchTerm('');
                        }}
                        selectedValue={options?.find((option) => option.value === value)?.label ?? value}
                    >
                        <SelectTrigger className="w-full justify-between" variant="outline" size="md">
                            <SelectInput placeholder={t(placeholder)} />
                            <Icon className="mr-3" as={ChevronDownIcon} size="md" />
                        </SelectTrigger>
                     
                        <SelectPortal preventScroll={true}>
                            <SelectBackdrop />
                            <SelectContent className="max-h-[80%] min-h-[80%] overflow-y-auto text-black text-xl">
                                <Input className='my-3 mx-3' variant="outline" size="md">
                                    <InputField
                                        size='md'
                                        onChangeText={(text) => {
                                            setSearchTerm(text);
                                            setCurrentPage(1); // Reset về trang đầu
                                        }}
                                    />
                            </Input>
                            <CheckboxGroup
                                  value={value || []}
                                  onChange={(keys) => {
                                    onChange(keys);
                                        if (onInputChange) {
                                            onInputChange(keys);
                                        }
                                  }}
                                >
                                {paginatedOptions.length > 0 ? (<>
                                    {paginatedOptions.map((option, index) => (
                                        <Box key={index} className="flex items-center p-2">
                                            <Checkbox value={option.value}>
                                                <CheckboxIndicator>
                                                    <CheckboxIcon as={CheckIcon} />
                                                </CheckboxIndicator>
                                                <CheckboxLabel>{option.label}</CheckboxLabel>
                                            </Checkbox>
                                        </Box>)
                                    )}
                                </>) : null}
                            </CheckboxGroup>
                            </SelectContent>
                        </SelectPortal>
                </Select>
                )
            case "datepicker":
                return (
                    <Pressable>
                        <Input isReadOnly={isReadOnly} size='md'>
                            <InputField
                                className={`text-typography-900 text-xl

                                                `}
                                //   ${isReadOnly ? 'opacity-70' : ''}
                                value={value ? moment(value).format('DD/MM/YYYY') : ''}
                                placeholder={t(placeholder)}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                onSubmitEditing={handleKeyPressOff}
                                returnKeyType="done"
                                readOnly={true}
                                onPress={handleInPutPress}
                            />
                            <InputSlot
                                onPress={handleInPutPress}
                            >
                                <Icon className="mr-3" as={CalendarIcon} size="md" />
                            </InputSlot>
                        </Input>
                    </Pressable>
                )

            case "text":
                return (
                    <Input isReadOnly={isReadOnly} size='md'>
                        <InputField
                            size='md'
                            className={`text-typography-900 text-xl ${isReadOnly ? 'opacity-70' : ''}`}
                            value={value}
                            keyboardType={keyboardType}
                            placeholder={t(placeholder)}
                            onBlur={onBlur}
                            onSubmitEditing={handleKeyPressOff}
                            returnKeyType="done"
                            maxLength={maxLength}
                            onPress={handleInPutPress}
                            onChangeText={(val) => {
                                onChange(val);
                                if (onInputChange) {
                                    // console.log(val);
                                    onInputChange(val);
                                }

                            }}
                        />
                    </Input>
                )

            case "textarea":
                return (
                    <Textarea isReadOnly={isReadOnly} size='xl'>
                        <TextareaInput
                            className={`text-typography-900 text-xl ${isReadOnly ? 'opacity-70' : ''}`}
                            value={value}
                            keyboardType={keyboardType}
                            placeholder={t(placeholder)}
                            onBlur={onBlur}
                            onSubmitEditing={handleKeyPressOff}
                            returnKeyType="done"
                            maxLength={maxLength}
                            onPress={handleInPutPress}
                            onChangeText={(val) => {
                                onChange(val);
                                if (onInputChange) {
                                    // console.log(val);
                                    onInputChange(val);
                                }
                            }}
                        />
                    </Textarea>
                )
        }
    }

    return (
        <FormControl isInvalid={!!errors?.[name]} className={className} size='lg'>
            <FormControlLabel>
                <FormControlLabelText>{t(label)}</FormControlLabelText>
                {isRequired && <FormControlLabelText className="text-red-600">*</FormControlLabelText>}

            </FormControlLabel>
            <Controller

                defaultValue={defaultValue}
                name={name}
                control={control}
                rules={{
                    validate: async (value) => {
                        try {
                            await validationSchema.parseAsync({ [name]: value });
                            return true;
                        } catch (error: any) {
                            return error.message;
                        }
                    },
                }}
                render={({ field: { onChange, onBlur, value, ...props } }) => renderComponentsByType(onChange, onBlur, value ?? defaultValue, props)}
            />
            {children}
            <FormControlError>
                <FormControlErrorIcon as={AlertTriangle} />
                <FormControlErrorText>
                    {errors?.[name]?.message}
                </FormControlErrorText>
            </FormControlError>
        </FormControl>
    );
};


export default CmFormInput;

import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormControl, FormControlError, FormControlErrorIcon, FormControlErrorText, FormControlLabel, FormControlLabelText } from '../form-control';
import { Input, InputField } from '../input';
import { ActivityIndicator, KeyboardTypeOptions } from 'react-native';
import { Select, SelectTrigger, SelectInput, SelectIcon, SelectPortal, SelectBackdrop, SelectContent, SelectDragIndicatorWrapper, SelectDragIndicator, SelectItem } from '../select';
import { ChevronDownIcon, Icon, Text } from '../../ui'
import { AlertTriangle } from 'lucide-react-native';
import { ScrollView } from 'react-native-gesture-handler';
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
    type?: string;
    keyboardType?: KeyboardTypeOptions
    isRequired?: boolean;
    options?: { label: string; value: string }[];
    onInputChange?: (name: string,) => void;
    maxLength?: number,
}

const CmFormInput: React.FC<CmFormInputProps> = ({ name, control, label, defaultValue = "", handleKeyPress, handleInPutPress, errors, validationSchema, className, children, placeholder, isReadOnly, inputText, type = 'text', isRequired, onInputChange, options = [], keyboardType, maxLength }) => {
    const { t } = useTranslation();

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
                render={({ field: { onChange, onBlur, value } }) => (
                    <>
                        {type === "select" ? (
                            <Select
                                onValueChange={(val) => {
                                    onChange(val);
                                    if (onInputChange) {
                                        onInputChange(val);
                                    }
                                }}
                                selectedValue={value}
                            >
                                <SelectTrigger className="w-full justify-between" variant="outline" size="lg">
                                    <SelectInput placeholder={t(placeholder)} />
                                    <Icon className="mr-3" as={ChevronDownIcon} size="md" />
                                </SelectTrigger>
                                <SelectPortal preventScroll={true}>
                                    <SelectBackdrop />
                                    <SelectContent
                                        className="max-h-[90%] min-h-[50%] overflow-y-auto text-black text-xl"
                                    >
                                        {options && options.length > 0 ? (
                                            <>
                                                <SelectDragIndicatorWrapper>
                                                    <SelectDragIndicator />
                                                </SelectDragIndicatorWrapper>
                                                {options.map((option, index) => (
                                                    <SelectItem key={index} label={option.label} value={option.value} />
                                                ))}
                                            </>
                                        ) : (
                                            <ActivityIndicator className="items-center" size="small" />
                                        )}
                                    </SelectContent>
                                </SelectPortal>
                            </Select>

                        ) : (
                            <Input isReadOnly={isReadOnly}>
                                {/* {inputText && (
                                    <InputField
                                        value={inputText}
                                        placeholder={t(placeholder)}

                                        onBlur={onBlur}
                                        onSubmitEditing={handleKeyPress}
                                        returnKeyType="done"
                                        onPress={handleInPutPress}
                                    />
                                )} */}
                                {type == 'datepicker' && (
                                    <InputField
                                        className='text-typography-900 text-xl'
                                        value={new Date(value).toLocaleDateString('vi-VN')}
                                        placeholder={t(placeholder)}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        onSubmitEditing={handleKeyPress}
                                        returnKeyType="done"
                                        readOnly={true}
                                        onPress={handleInPutPress}
                                    />
                                )}
                                {type == 'text' && (<InputField
                                    className='text-typography-900 text-xl'
                                    value={value}
                                    defaultValue={'defaultValue'}
                                    keyboardType={keyboardType}
                                    placeholder={t(placeholder)}
                                    onBlur={onBlur}
                                    onSubmitEditing={handleKeyPress}
                                    returnKeyType="done"
                                    maxLength={maxLength}
                                    onPress={handleInPutPress}

                                    // style={{
                                    //     color: 'black',
                                    //     fontSize: 16,
                                    // }}
                                    onChangeText={(val) => {
                                        onChange(val);
                                        if (onInputChange) {
                                            // console.log(val);
                                            onInputChange(val);
                                        }

                                    }}
                                />)}

                            </Input>
                        )
                        }
                    </>

                )}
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
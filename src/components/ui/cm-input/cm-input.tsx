import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react-native';
import { FormControl, FormControlError, FormControlErrorIcon, FormControlErrorText, FormControlLabel, FormControlLabelText } from '../form-control';
import { Input, InputField } from '../input';

interface CMInputProps {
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
    isRequired?: boolean;
}

const CMInput: React.FC<CMInputProps> = ({ name, control, label, defaultValue = "", handleKeyPress, handleInPutPress, errors, validationSchema, className, children, placeholder, isReadOnly, inputText, type = 'text', isRequired }) => {
    const { t } = useTranslation();

    return (
        <FormControl isInvalid={!!errors?.[name]} className={className}>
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
                    <Input isReadOnly={isReadOnly}>
                        {inputText && (
                            <InputField
                                value={inputText}
                                placeholder={t(placeholder)}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                onSubmitEditing={handleKeyPress}
                                returnKeyType="done"
                                onPress={handleInPutPress}
                            />
                        )}
                        {type == 'datepicker' && (
                            <InputField
                                value={new Date(value).toLocaleDateString('vi-VN')}
                                placeholder={t(placeholder)}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                onSubmitEditing={handleKeyPress}
                                returnKeyType="done"
                                onPress={handleInPutPress}
                            />
                        )}
                        {type == 'text' && (<InputField
                            value={value}
                            placeholder={t(placeholder)}
                            onChangeText={onChange}
                            onBlur={onBlur}
                            onSubmitEditing={handleKeyPress}
                            returnKeyType="done"
                            onPress={handleInPutPress}
                        />)}

                    </Input>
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

export default CMInput;
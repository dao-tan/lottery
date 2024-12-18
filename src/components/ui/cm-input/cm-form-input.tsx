import React, { useState } from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormControl, FormControlError, FormControlErrorIcon, FormControlErrorText, FormControlLabel, FormControlLabelText } from '../form-control';
import { Input, InputField, InputSlot } from '../input';
import { KeyboardTypeOptions } from 'react-native';
import { Select, SelectTrigger, SelectInput, SelectPortal, SelectBackdrop, SelectContent, SelectDragIndicatorWrapper, SelectDragIndicator, SelectItem, SelectItemText } from '../select';
import { Button, ButtonText, ChevronDownIcon, HStack, Icon, View } from '../../ui'
import { AlertTriangle, CalendarIcon } from 'lucide-react-native';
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
    const itemsPerPage = 10; // Số item mỗi trang
    const [currentPage, setCurrentPage] = useState(1); // Trang hiện tại
    const [searchTerm, setSearchTerm] = useState(""); // Từ khóa tìm kiếm
    // Phân trang option

    const filteredOptions = React.useMemo(() => {
        if (!searchTerm.trim()) return options;
        return options.filter((option) =>
            option.label.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, options]);
    const paginatedOptions = React.useMemo(() => {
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
                                    <SelectContent className="max-h-[90%] min-h-[50%] overflow-y-auto text-black text-xl">
                                        {paginatedOptions.length > 0 ? (
                                            <>
                                                {/* Ô tìm kiếm */}
                                                {/* <Input
                                                    size="lg"
                                                    value={searchTerm}
                                                    onChangeText={(text) => {
                                                        setSearchTerm(text);
                                                        setCurrentPage(1); // Reset về trang đầu
                                                    }}
                                                    className="mb-2"
                                                /> */}


                                                {/* <Input variant="outline" size="xl">
                                                    <InputField onChangeText={(text) => {
                                                        setSearchTerm(text);
                                                        setCurrentPage(1); // Reset về trang đầu
                                                    }}
                                                        placeholder='Enter Text here...'
                                                    />
                                                </Input> */}
                                                {paginatedOptions.map((option, index) => (
                                                    <SelectItem key={index} label={option.label} value={option.value} />
                                                ))}
                                                {
                                                    options.length > 10 ? <HStack className='py-5 items-end gap-3'>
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
                            </Select>

                        ) : (
                            <Input isReadOnly={isReadOnly} size='xl'>

                                {
                                    type === 'datepicker' && (
                                        <InputField
                                            className="text-typography-900 text-xl"
                                            value={new Date(value).toLocaleDateString('vi-VN')}
                                            placeholder={t(placeholder)}
                                            onChangeText={onChange}
                                            onBlur={onBlur}
                                            onSubmitEditing={handleKeyPress}
                                            returnKeyType="done"
                                            readOnly={true}
                                        />

                                    )}
                                {type === 'datepicker' && (
                                    <InputSlot onPress={handleInPutPress}>
                                        <Icon className="mr-3" as={CalendarIcon} size="md" />
                                    </InputSlot>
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
// const CmFormInput: React.FC<CmFormInputProps> = ({
//     name,
//     control,
//     label,
//     defaultValue = "",
//     handleKeyPress,
//     handleInPutPress,
//     errors,
//     validationSchema,
//     className,
//     children,
//     placeholder,
//     isReadOnly,
//     inputText,
//     type = "text",
//     isRequired,
//     onInputChange,
//     options = [],
//     keyboardType,
//     maxLength
// }) => {
//     const { t } = useTranslation();
//     const itemsPerPage = 15; // Số item mỗi trang
//     const [currentPage, setCurrentPage] = useState(1); // Trang hiện tại
//     const [searchTerm, setSearchTerm] = useState(""); // Từ khóa tìm kiếm
//     // Phân trang option

//     const filteredOptions = React.useMemo(() => {
//         if (!searchTerm.trim()) return options;
//         return options.filter((option) =>
//             option.label.toLowerCase().includes(searchTerm.toLowerCase())
//         );
//     }, [searchTerm, options]);
//     const paginatedOptions = React.useMemo(() => {
//         const startIndex = (currentPage - 1) * itemsPerPage;
//         const endIndex = startIndex + itemsPerPage;
//         return filteredOptions.slice(startIndex, endIndex);
//     }, [currentPage, filteredOptions]);

//     const totalPages = Math.ceil(filteredOptions.length / itemsPerPage);

//     const handlePageChange = (direction: "next" | "prev") => {
//         if (direction === "next" && currentPage < totalPages) {
//             setCurrentPage((prev) => prev + 1);
//         }
//         if (direction === "prev" && currentPage > 1) {
//             setCurrentPage((prev) => prev - 1);
//         }
//     };

//     return (
//         <FormControl isInvalid={!!errors?.[name]} className={className} size="lg">
//             <FormControlLabel>
//                 <FormControlLabelText>{t(label)}</FormControlLabelText>
//                 {isRequired && <FormControlLabelText className="text-red-600">*</FormControlLabelText>}
//             </FormControlLabel>
//             <Controller
//                 defaultValue={defaultValue}
//                 name={name}
//                 control={control}
//                 rules={{
//                     validate: async (value) => {
//                         try {
//                             await validationSchema.parseAsync({ [name]: value });
//                             return true;
//                         } catch (error: any) {
//                             return error.message;
//                         }
//                     }
//                 }}
//                 render={({ field: { onChange, value } }) => (
//                     <>
//                         {type === "select" ? (
//                             <Select
//                                 onValueChange={(val) => {
//                                     onChange(val);
//                                     if (onInputChange) {
//                                         onInputChange(val);
//                                     }
//                                 }}
//                                 selectedValue={value}
//                             >
//                                 <SelectTrigger className="w-full justify-between" variant="outline" size="lg">
//                                     <SelectInput placeholder={t(placeholder)} />
//                                     <Icon className="mr-3" as={ChevronDownIcon} size="md" />
//                                 </SelectTrigger>
//                                 <SelectPortal preventScroll={true}>
//                                     <SelectBackdrop />
//                                     <SelectContent className="max-h-[90%] min-h-[50%] overflow-y-auto text-black text-xl">
//                                         {paginatedOptions.length > 0 ? (
//                                             <>
//                                                 {/* Ô tìm kiếm */}
//                                                 {/* <Input
//                                                     size="lg"
//                                                     value={searchTerm}
//                                                     onChangeText={(text) => {
//                                                         setSearchTerm(text);
//                                                         setCurrentPage(1); // Reset về trang đầu
//                                                     }}
//                                                     className="mb-2"
//                                                 /> */}

//                                                 <Input variant="outline" size="md" isDisabled={false} isInvalid={false} isReadOnly={false} >
//                                                     <InputField onChangeText={(text) => {
//                                                         setSearchTerm(text);
//                                                         setCurrentPage(1);
//                                                     }}
//                                                     />
//                                                 </Input>

//                                                 <Input className='p-5' variant="outline" size="md" isDisabled={false} isInvalid={false} isReadOnly={false} >
//                                                     <InputField onChangeText={(text) => {
//                                                         setSearchTerm(text);
//                                                         setCurrentPage(1); // Reset về trang đầu
//                                                     }}
//                                                         placeholder='Enter Text here...'
//                                                     />
//                                                 </Input>
//                                                 {paginatedOptions.map((option, index) => (
//                                                     <SelectItem key={index} label={option.label} value={option.value} />
//                                                 ))}
//                                                 {
//                                                     options.length > 15 ? <HStack className='py-5 items-end gap-3'>
//                                                         <Button
//                                                             disabled={currentPage === 1}
//                                                             onPress={() => handlePageChange("prev")}
//                                                             className="flex-1 px-3 py-1 text-sm border rounded"
//                                                         >
//                                                             <ButtonText> {t("lottery.previous")}</ButtonText>

//                                                         </Button>
//                                                         <Button
//                                                             disabled={currentPage === totalPages}
//                                                             onPress={() => handlePageChange("next")}
//                                                             className="flex-1 px-3 py-1 text-sm border rounded"
//                                                         >
//                                                             <ButtonText> {t("lottery.next")}</ButtonText>
//                                                         </Button>
//                                                     </HStack> : null
//                                                 }

//                                             </>
//                                         ) : (
//                                             <></>
//                                         )}
//                                     </SelectContent>
//                                 </SelectPortal>
//                             </Select>
//                         ) : (

//                             <Input isReadOnly={isReadOnly} size="xl">
//                                 {type === "text" && (
//                                     <InputField
//                                         className="text-typography-900 text-xl"
//                                         value={value}
//                                         placeholder={t(placeholder)}
//                                         maxLength={maxLength}
//                                         onChangeText={(val) => {
//                                             onChange(val);
//                                             if (onInputChange) {
//                                                 onInputChange(val);
//                                             }
//                                         }}
//                                     />
//                                 )}

//                             </Input>
//                         )}
//                     </>
//                 )}
//             />
//             {children}
//             <FormControlError>
//                 <FormControlErrorIcon as={AlertTriangle} />
//                 <FormControlErrorText>{errors?.[name]?.message}</FormControlErrorText>
//             </FormControlError>
//         </FormControl>
//     );
// };

// export default CmFormInput;

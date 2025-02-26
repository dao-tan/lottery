import React, { useEffect, useMemo, useState } from 'react';
import { CalendarIcon } from 'lucide-react-native';
import { FormControl, FormControlLabel, FormControlLabelText } from '../form-control';
import { Input, InputField, InputSlot } from '../input';
import {
    Select,
    SelectBackdrop,
    SelectContent,
    SelectDragIndicator,
    SelectDragIndicatorWrapper,
    SelectIcon,
    SelectInput,
    SelectItem,
    SelectPortal,
    SelectTrigger
} from '../select';
import CalendarPicker from '../../system/calendar/calendar';
import { Button, ButtonText, ChevronDownIcon, HStack, Icon } from '../../ui'
import { t } from 'i18next';
import { isNullOrWhiteSpace, normalizeString } from "@/src/common/util/util";
import { FlatList, KeyboardTypeOptions, Pressable, View } from 'react-native';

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
    keyboardType?: KeyboardTypeOptions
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
    keyboardType
}) => {
    const [value, setValue] = useState(defaultValue);

    const [isCalendarVisible, setCalendarVisible] = useState(false);

    // Đồng bộ giá trị inputText vào state value
    useEffect(() => {
        // if (isNullOrWhiteSpace(inputText)) {
        //     setValue(null);
        // }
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
    const itemsPerPage = 15; // Số item mỗi trang
    const [currentPage, setCurrentPage] = useState(1); // Trang hiện tại
    const [searchTerm, setSearchTerm] = useState(""); // Từ khóa tìm kiếm
    // Phân trang option

    const filteredOptions = useMemo(() => {
        if (!searchTerm.trim()) return options;
        return options.filter((option) =>
            normalizeString(option.label).toLowerCase().includes(searchTerm.toLowerCase())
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
        <FormControl className={className}>
            {label &&
                <FormControlLabel>
                    <FormControlLabelText>{label}</FormControlLabelText>
                    {isRequired && <FormControlLabelText className="text-red-600">*</FormControlLabelText>}
                </FormControlLabel>}
            {type === "select" ? (
                // <Select
                //     onValueChange={(val) => handleChange(val)}
                //     selectedValue={options?.find((option) => {
                //         return option.value === defaultValue
                //     })?.label ?? value}
                // >
                //     <SelectTrigger className="w-full justify-between" variant="outline" size="md">
                //         <SelectInput placeholder={t(placeholder)} />
                //         <Icon className="mr-3" as={ChevronDownIcon} size="md" />
                //     </SelectTrigger>
                //     <SelectPortal>
                //         <SelectBackdrop />
                //         <SelectContent className="max-h-[90%] min-h-[90%] overflow-y-auto text-black text-xl">
                //             <Input className='my-3 mx-3' variant="outline" size="md">
                //                 <InputField onChangeText={(text) => {
                //                     setSearchTerm(text);
                //                     setCurrentPage(1); // Reset về trang đầu
                //                 }}
                //                 />
                //             </Input>
                //             {paginatedOptions.length > 0 ? (
                //                 <>
                //                     {paginatedOptions.map((option, index) => (
                //                         <SelectItem key={index} label={option.label} value={option.value} />
                //                     ))}
                //                     {
                //                         options.length > 10 ? <HStack className='py-5 items-end gap-3'>
                //                             {currentPage > 1 && <Button
                //                                 disabled={currentPage === 1}
                //                                 onPress={() => handlePageChange("prev")}
                //                                 className="flex-1 px-3 py-1 text-sm border rounded"
                //                             >
                //                                 <ButtonText> {t("lottery.previous")}</ButtonText>

                //                             </Button>}
                //                             <Button
                //                                 disabled={currentPage === totalPages}
                //                                 onPress={() => handlePageChange("next")}
                //                                 className="flex-1 px-3 py-1 text-sm border rounded"
                //                             >
                //                                 <ButtonText> {t("lottery.next")}</ButtonText>
                //                             </Button>
                //                         </HStack> : null
                //                     }

                //                 </>
                //             ) : (
                //                 <></>
                //             )}
                //         </SelectContent>
                //     </SelectPortal>
                // </Select>
                <Select
                    //  closeOnOverlayClick={true}
                    className={isReadOnly ? "opacity-70" : ""}
                    isDisabled={isReadOnly}
                    onValueChange={(val) => { handleChange(val); setSearchTerm('') }}
                    selectedValue={options.find((option) => option.value === value)?.label ?? value}
                >
                    <SelectTrigger className="w-full justify-between" variant="outline" size="md">
                        <SelectInput placeholder={placeholder} />
                        <Icon className="mr-3" as={ChevronDownIcon} size="md" />
                    </SelectTrigger>
                    <SelectPortal preventScroll={true} closeOnOverlayClick={true}>
                        <SelectBackdrop />
                        <SelectContent className="max-h-[90vh] min-h-[90vh] overflow-y-auto text-black text-xl">
                            <SelectDragIndicatorWrapper>
                                <SelectDragIndicator />
                            </SelectDragIndicatorWrapper>
                            {/* Ô tìm kiếm */}
                            <Input className="my-3 mx-3" variant="outline" size="md">
                                <InputField
                                    size="md"
                                    onChangeText={(text) => {
                                        let value = normalizeString(text);
                                        setSearchTerm(value);
                                        setCurrentPage(1); // Reset về trang đầu
                                    }}
                                />
                            </Input>

                            {/* Danh sách option */}
                            <SelectItem label={''} value={null} />
                            <FlatList
                                data={filteredOptions}
                                keyExtractor={(item) => item.value}
                                renderItem={({ item }) => (
                                    <View className="flex-row items-center px-3">
                                        <SelectItem label={item.label} value={item.value} />
                                    </View>
                                )}
                                contentContainerStyle={{ paddingBottom: 10 }}
                            />

                        </SelectContent>
                    </SelectPortal>
                </Select>
            ) :
                type == 'datepicker' ? (

                    <Pressable onPress={() => setCalendarVisible(true)}>
                        <Input isReadOnly={true}>
                            {type === "datepicker" && (
                                <>
                                    <InputField
                                        size='md'
                                        value={value ? new Date(value).toLocaleDateString("vi-VN") : ""}
                                        readOnly={true}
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
                                <InputSlot onPress={() => setCalendarVisible(true)}>
                                    <Icon className="mr-3" as={CalendarIcon} size="md" />
                                </InputSlot>
                            )}

                        </Input>
                    </Pressable>
                ) :
                    type == 'text' ? <Input isReadOnly={isReadOnly}>

                        <InputField
                            className={`text-typography-900 text-xl ${isReadOnly ? 'opacity-70' : ''}`}
                            keyboardType={keyboardType}
                            value={value}
                            placeholder={placeholder}
                            onBlur={handleBlur}
                            onSubmitEditing={handleKeyPress}
                            returnKeyType="done"
                            onPress={handleInPutPress}
                            onChangeText={handleChange}
                        />

                    </Input> : <Input isReadOnly={isReadOnly}>

                        <InputField
                            keyboardType={keyboardType}
                            value={value}
                            placeholder={placeholder}
                            onBlur={handleBlur}
                            onSubmitEditing={handleKeyPress}
                            returnKeyType="done"
                            onPress={handleInPutPress}
                            onChangeText={handleChange}
                        />

                    </Input>

            }

            {children}
        </FormControl>
    );
};

export default CmInput;

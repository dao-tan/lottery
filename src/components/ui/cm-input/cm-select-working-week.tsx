import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FormControl, FormControlLabel, FormControlLabelText } from '../form-control';
import {
    Select,
    SelectBackdrop,
    SelectContent,
    SelectDragIndicator,
    SelectDragIndicatorWrapper,
    SelectInput,
    SelectItem,
    SelectPortal,
    SelectTrigger
} from '../select';
import { ChevronDownIcon, Icon } from '..'
import { t } from 'i18next';
import { View, Text, ScrollView } from 'react-native';
import moment from 'moment';
import { WorkingWeekRes } from '../../../hooks/domain/working-week/types';
interface CmSelectWorkingWeekProps {
    label?: string;
    defaultValue?: string;
    inputText?: string;
    className?: string;
    children?: React.ReactNode;
    placeholder?: string;
    isReadOnly?: boolean;
    isRequired?: boolean;
    onInputChange?: (value: { startDate: string; endDate: string; workingWeekId: string } | null) => void;
    options?: WorkingWeekRes[];
    isShowNotSelectedOption?: boolean;
}

const CmSelectWorkingWeek: React.FC<CmSelectWorkingWeekProps> = ({
    label,
    defaultValue = "",
    inputText,
    className,
    children,
    placeholder,
    isReadOnly,
    isRequired,
    onInputChange,
    options = [],
    isShowNotSelectedOption = true,
}) => {
    const [value, setValue] = useState(defaultValue);

    useEffect(() => {
        if (inputText !== undefined && inputText !== null) {
            setValue(inputText);
        }
    }, [inputText]);

    const handleChange = useCallback(
        (val: string) => {
            const selectedId = val ?? "";
            setValue(selectedId);

            const selectedWeek = options.find((option) => option.workingWeekId === selectedId);
            if (onInputChange) {
                if (selectedWeek) {
                    onInputChange({
                        startDate: selectedWeek.startDate,
                        endDate: selectedWeek.endDate,
                        workingWeekId: selectedWeek.workingWeekId,
                    });
                } else {
                    onInputChange(null);
                }
            }
        },
        [onInputChange, options]
    );

    const selectedLabel = useMemo(() => {
        const selected = options.find((o) => o.workingWeekId === value);
        return selected
            ? `${selected.weekName} (${moment(selected.startDate).format("DD/MM/YYYY")} - ${moment(selected.endDate).format("DD/MM/YYYY")})`
            : value;
    }, [value, options]);

    const groupedOptions = useMemo(() => {
        return options.reduce((acc: { [key: string]: WorkingWeekRes[] }, item) => {
            const month = moment(item.startDate).format("MM/YYYY");
            if (!acc[month]) acc[month] = [];
            acc[month].push(item);
            return acc;
        }, {});
    }, [options]);

    return (
        <FormControl className={className}>
            {label && (
                <FormControlLabel>
                    <FormControlLabelText>{label}</FormControlLabelText>
                    {isRequired && <FormControlLabelText className="text-red-600">*</FormControlLabelText>}
                </FormControlLabel>
            )}

            <Select
                className={isReadOnly ? "opacity-70" : ""}
                isDisabled={isReadOnly}
                onValueChange={handleChange}
                selectedValue={selectedLabel}
            >
                <SelectTrigger className="w-full justify-between" variant="outline" size="md">
                    <SelectInput placeholder={placeholder} />
                    <Icon as={ChevronDownIcon} className="mr-3" size="md" />
                </SelectTrigger>

                <SelectPortal preventScroll closeOnOverlayClick>
                    <SelectBackdrop />
                    <SelectContent className="max-h-[90vh] min-h-[90vh] text-black text-xl">
                        <SelectDragIndicatorWrapper>
                            <SelectDragIndicator />
                        </SelectDragIndicatorWrapper>

                        <ScrollView className="w-full max-h-[80vh]" showsVerticalScrollIndicator={false}>
                            {isShowNotSelectedOption && (
                                <SelectItem label={`- ${t("lottery.notSelected")} -`} value="" className="px-15" />
                            )}

                            {Object.entries(groupedOptions).map(([month, weeks]) => (
                                <View key={month}>
                                    <Text className="px-4 py-2 font-semibold text-base text-gray-700 bg-gray-100">
                                        {`Tháng ${month}`}
                                    </Text>
                                    {weeks.map((week) => (
                                        <SelectItem
                                            key={week.workingWeekId}
                                            label={`${week.weekName} (${moment(week.startDate).format("DD/MM/YYYY")} - ${moment(
                                                week.endDate
                                            ).format("DD/MM/YYYY")})`}
                                            value={week.workingWeekId}
                                        />
                                    ))}
                                </View>
                            ))}
                        </ScrollView>
                    </SelectContent>
                </SelectPortal>
            </Select>

            {children}
        </FormControl>
    );
};

export default CmSelectWorkingWeek;
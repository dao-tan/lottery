import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, View, } from 'react-native';
import { Calendar, DateData, LocaleConfig } from 'react-native-calendars';
import { Button, ButtonText, HStack } from '../../ui';
import { t } from 'i18next';
import moment from "moment";
import CmInput from '../../ui/cm-input/cm-input';
import { set } from 'lodash';
interface CalendarPickerProps {
    visible: boolean;
    onClose: () => void;
    onDateSelect: (date: string | [string, string]) => void;
    selectedDate?: string;
    typeCalendar?: 'single' | 'range'; // Thêm typeCalendar để chọn kiểu chọn ngày
    viewMode?: 'day' | 'week' | 'month'; // Prop để quyết định chế độ xem

}
LocaleConfig.locales['vi'] = {
    monthNames: [
        'Tháng Một',
        'Tháng Hai',
        'Tháng Ba',
        'Tháng Tư',
        'Tháng Năm',
        'Tháng Sáu',
        'Tháng Bảy',
        'Tháng Tám',
        'Tháng Chín',
        'Tháng Mười',
        'Tháng Mười Một',
        'Tháng Mười Hai'
    ],
    monthNamesShort: [
        'Thg 1',
        'Thg 2',
        'Thg 3',
        'Thg 4',
        'Thg 5',
        'Thg 6',
        'Thg 7',
        'Thg 8',
        'Thg 9',
        'Thg 10',
        'Thg 11',
        'Thg 12'
    ],
    dayNames: [
        'Chủ Nhật',
        'Thứ Hai',
        'Thứ Ba',
        'Thứ Tư',
        'Thứ Năm',
        'Thứ Sáu',
        'Thứ Bảy'
    ],
    dayNamesShort: [
        'CN',
        'T2',
        'T3',
        'T4',
        'T5',
        'T6',
        'T7'
    ],
    today: 'Hôm nay'
};
LocaleConfig.defaultLocale = 'vi';

const CalendarPicker: React.FC<CalendarPickerProps> = ({
    visible,
    onClose,
    onDateSelect,
    selectedDate,
    typeCalendar = 'single', // Mặc định là chọn 1 ngày
    viewMode = 'day', // Mặc định là chế độ xem theo ngày
}) => {
    const [selected, setSelected] = useState<string | null>(null);
    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(null);
    const [makeDateStart, setMakeDateStart] = useState<string | null>(null);
    const [makeDateEnd, setMakeDateEnd] = useState<string | null>(null);

    useEffect(() => {
        if (selectedDate) {
            setSelected(moment(selectedDate).format('YYYY-MM-DD'));
        }
    }, [selectedDate]);

    const handleDayPress = (date: DateData) => {
        const formattedDate = moment.utc(date.dateString).toISOString();

        if (typeCalendar === 'single') {
            onDateSelect(formattedDate);
            setSelected(formattedDate);
        } else if (typeCalendar === 'range') {
            if (!startDate || (startDate && endDate)) {
                // Khi chọn ngày bắt đầu mới
                setStartDate(formattedDate);
                setMakeDateStart(date.dateString);
                setEndDate(null);
                setMakeDateEnd(null);
            } else if (!endDate) {
                // Khi chọn ngày kết thúc
                if (moment(formattedDate).isBefore(moment(startDate))) {
                    // Nếu ngày kết thúc nhỏ hơn ngày bắt đầu, hoán đổi chúng
                    setEndDate(startDate);
                    setMakeDateEnd(makeDateStart);
                    setStartDate(formattedDate);
                    setMakeDateStart(date.dateString);
                    onDateSelect([formattedDate, startDate]);
                } else {
                    setEndDate(formattedDate);
                    setMakeDateEnd(date.dateString);
                    onDateSelect([startDate, formattedDate]);
                }

                console.log('📅 Date Selected:', date);
                console.log('✅ Start:', startDate);
                console.log('✅ End:', formattedDate);
            }
        }
    };


    return (
        <Modal transparent={true} visible={visible} animationType="slide" onRequestClose={onClose}>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                <View style={styles.modalBackground}>
                    <View className="w-full bg-white gap-2">
                        <Calendar
                            onDayPress={handleDayPress}
                            markedDates={{
                                ...(makeDateStart && { [makeDateStart]: { selected: true, selectedColor: '#2563eb' } }),
                                ...(makeDateEnd && { [makeDateEnd]: { selected: true, selectedColor: '#2563eb' } }),
                            }}
                            markingType={makeDateStart && makeDateEnd ? 'multi-period' : null}
                            theme={{
                                selectedDayBackgroundColor: '#2563eb',
                                selectedDayTextColor: '#ffffff',
                                todayTextColor: '#2563eb',
                                arrowColor: '#2563eb',
                                monthTextColor: '#333',
                                textMonthFontWeight: 'bold',
                                textDayFontSize: 16,
                                textMonthFontSize: 18,
                                textDayHeaderFontSize: 14,
                            }}
                        />
                        <HStack className="flex-row justify-start">
                            <Button onPress={onClose} className="flex-1">
                                <ButtonText className="font-medium">Đóng</ButtonText>
                            </Button>
                        </HStack>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

export default CalendarPicker;


const styles = StyleSheet.create({
    modalBackground: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    calendarContainer: {
        width: '100%',
        backgroundColor: 'white',
        borderRadius: 5,
        padding: 10,
        alignItems: 'center',
    },
    closeButton: {
        marginTop: 20,
        backgroundColor: '#00adf5',
        padding: 10,
        borderRadius: 5,
    },
    closeText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
});
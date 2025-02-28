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
}

const CalendarPicker: React.FC<CalendarPickerProps> = ({
    visible,
    onClose,
    onDateSelect,
    selectedDate,
    typeCalendar = 'single', // Mặc định là chọn 1 ngày
}) => {
    const [selected, setSelected] = useState<string | null>(null);
    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(null);

    useEffect(() => {
        if (selectedDate) {
            setSelected(moment(selectedDate).format('YYYY-MM-DD'));
        }
    }, [selectedDate]);

    const handleDayPress = (date: DateData) => {
        const formattedDate = moment(date.dateString).format('YYYY-MM-DD');

        if (typeCalendar === 'single') {
            setSelected(formattedDate);
            onDateSelect(formattedDate);
        } else if (typeCalendar === 'range') {
            if (!startDate) {
                setStartDate(formattedDate);
            } else if (!endDate) {
                setEndDate(formattedDate);
                onDateSelect([startDate, formattedDate]); // Trả về mảng 2 ngày
            } else {
                setStartDate(formattedDate);
                setEndDate(null);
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
                                ...(startDate && { [startDate]: { selected: true, selectedColor: '#2563eb' } }),
                                ...(endDate && { [endDate]: { selected: true, selectedColor: '#2563eb' } }),
                            }}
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
// import React, { useState } from 'react';
// import {
//     Modal,
//     View,
//     StyleSheet,
// } from 'react-native';
// import { Calendar } from 'react-native-calendars';

// interface CalendarPickerProps {
//     visible: boolean;
//     onClose: () => void;
//     onDateSelect: (startDate: string, endDate: string) => void;
//     selectedDate?: string;
//     viewMode: 'day' | 'week'; // Chỉ cần hỗ trợ 2 chế độ: ngày và tuần
// }

// const CalendarPicker: React.FC<CalendarPickerProps> = ({
//     visible,
//     onClose,
//     onDateSelect,
//     selectedDate,
//     viewMode = 'day', // Mặc định là chế độ ngày
// }) => {
//     const [markedDates, setMarkedDates] = useState({});

//     // Hàm tính ngày bắt đầu (chủ nhật) và ngày kết thúc (thứ bảy) của tuần
//     const getWeekRange = (dateString: string) => {
//         const selectedDate = new Date(dateString);
//         const dayOfWeek = selectedDate.getDay(); // 0: Chủ nhật, 6: Thứ bảy
//         const startDate = new Date(selectedDate); // Ngày bắt đầu tuần
//         const endDate = new Date(selectedDate); // Ngày kết thúc tuần

//         // Tính ngày bắt đầu và ngày kết thúc tuần
//         startDate.setDate(selectedDate.getDate() - dayOfWeek); // Về Chủ nhật
//         endDate.setDate(selectedDate.getDate() + (6 - dayOfWeek)); // Tới Thứ bảy

//         return {
//             start: startDate.toISOString().split('T')[0], // YYYY-MM-DD
//             end: endDate.toISOString().split('T')[0], // YYYY-MM-DD
//         };
//     };

//     const handleDayPress = (date: any) => {
//         if (viewMode === 'day') {
//             // Chọn theo ngày
//             const selectedDate = date.dateString;
//             setMarkedDates({
//                 [selectedDate]: { selected: true, selectedDotColor: '#2563eb' },
//             });
//             onDateSelect(selectedDate, selectedDate); // Trả về cùng 1 ngày
//         } else if (viewMode === 'week') {
//             // Chọn theo tuần
//             const { start, end } = getWeekRange(date.dateString);

//             // Đánh dấu ngày từ start đến end trong tuần
//             let newMarkedDates: { [key: string]: { selected: boolean; selectedDotColor: string; selectedTextColor: string } } = {};
//             let currentDate = new Date(start);

//             while (currentDate <= new Date(end)) {
//                 const dateString = currentDate.toISOString().split('T')[0];
//                 newMarkedDates[dateString] = {
//                     selected: true,
//                     selectedDotColor: '#2563eb',
//                     selectedTextColor: '#ffffff',
//                 };
//                 currentDate.setDate(currentDate.getDate() + 1); // Tiến 1 ngày
//             }

//             setMarkedDates(newMarkedDates);
//             onDateSelect(start, end); // Trả về khoảng thời gian (start, end)
//         }

//         onClose(); // Đóng modal sau khi chọn
//     };

//     return (
//         <Modal
//             transparent={true}
//             visible={visible}
//             animationType="slide"
//             onRequestClose={onClose}
//         >
//             <View style={styles.modalBackground}>
//                 <View style={styles.calendarContainer}>
//                     <Calendar
//                         onDayPress={handleDayPress}
//                         markedDates={markedDates}
//                         theme={{
//                             selectedDayBackgroundColor: '#2563eb',
//                             selectedDayTextColor: '#ffffff',
//                             todayTextColor: '#2563eb',
//                             arrowColor: '#2563eb',
//                             monthTextColor: '#333',
//                             textMonthFontWeight: 'bold',
//                             textDayFontSize: 16,
//                             textMonthFontSize: 18,
//                             textDayHeaderFontSize: 14,
//                         }}
//                         enableSwipeMonths={true}
//                     />
//                 </View>
//             </View>
//         </Modal>
//     );
// };

// export default CalendarPicker;

// const styles = StyleSheet.create({
//     modalBackground: {
//         flex: 1,
//         justifyContent: 'center',
//         alignItems: 'center',
//         backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     },
//     calendarContainer: {
//         width: '90%',
//         backgroundColor: 'white',
//         borderRadius: 5,
//         padding: 10,
//         alignItems: 'center',
//     },
// });

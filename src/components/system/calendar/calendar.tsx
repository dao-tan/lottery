import React, { useState } from 'react';
import { Modal, StyleSheet, View, } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { Button, ButtonText, HStack } from '../../ui';
import { t } from 'i18next';
import moment from "moment";

interface CalendarPickerProps {
    visible: boolean;
    onClose: () => void;
    onDateSelect: (date: string) => void;
    selectedDate?: string;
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
    viewMode = 'day', // Mặc định là chế độ xem theo ngày

}) => {
    const [selected, setSelected] = useState('');

    return (
        <Modal
            transparent={true}
            visible={visible}
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.modalBackground}>
                <View style={styles.calendarContainer}>
                    <Calendar

                        onDayPress={(date: any) => {
                            const selectedDate = moment(date.dateString).utc(); // convert UTC

                            // Converse from GMT + 7 to UTC:
                            // With UTC 00:00 we need to convert to GMT+7 = 07:00
                            // 00:00 (GMT+7) -> 17:00 (UTC) vice versa
                            // more example:
                            // 14/1/2025 00:00 (GMT+7) -> 13/1/2025 17:00 (UTC)
                            const utcDateString = selectedDate.toISOString();
                            onDateSelect(utcDateString)
                            setSelected(date.dateString)
                        }}
                        markedDates={{
                            [selected]: { selected: true, disableTouchEvent: true, selectedColor: '#2563eb', }
                        }}
                        theme={{
                            selectedDayBackgroundColor: '#2563eb', // Nền bên trong vòng tròn
                            selectedDayTextColor: '#ffffff', // Màu chữ khi được chọn
                            todayTextColor: '#2563eb', // Màu chữ của ngày hiện tại
                            arrowColor: '#2563eb', // Màu mũi tên tháng.
                            monthTextColor: '#333', // Màu tiêu đề tháng
                            textMonthFontWeight: 'bold', // Đậm chữ tháng
                            textDayFontSize: 16, // Kích thước chữ ngày
                            textMonthFontSize: 18, // Kích thước chữ tháng
                            textDayHeaderFontSize: 14, // Kích thước chữ tiêu đề ngày (T2, T3...)
                        }}
                    />
                    <HStack className="flex-row justify-start">
                        <Button
                            onPress={onClose}
                            className="bg-primary-500 rounded-md"
                        >
                            <ButtonText className="font-medium">{t('lottery.close')}</ButtonText>
                        </Button>
                    </HStack>
                </View>
            </View>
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
        width: '90%',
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

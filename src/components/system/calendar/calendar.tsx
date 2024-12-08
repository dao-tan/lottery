import React, { useState } from 'react';
import {
    Modal,
    View,
    TouchableOpacity,
    Text,
    StyleSheet,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Button, ButtonText, HStack, VStack } from '../../ui';
import { t } from 'i18next';

// interface CalendarPickerProps {
//     visible: boolean;
//     onClose: () => void;
//     onDateSelect: (date: string) => void;
// }

// const CalendarPicker: React.FC<CalendarPickerProps> = ({
//     visible,
//     onClose,
//     onDateSelect,
// }) => {
//     const [selected, setSelected] = useState('');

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

//                         onDayPress={(date: any) => {
//                             const convert = new Date(date.timestamp);
//                             const utcDateString = convert.toISOString();
//                             onDateSelect(utcDateString)
//                             setSelected(utcDateString)
//                         }}
//                         markedDates={{
//                             [selected]: { selected: true, disableTouchEvent: true, selectedDotColor: '#00adf5', }
//                         }}
//                         theme={{
//                             selectedDayBackgroundColor: '#00adf5', // Nền bên trong vòng tròn
//                             selectedDayTextColor: '#ffffff', // Màu chữ khi được chọn
//                             todayTextColor: '#00adf5', // Màu chữ của ngày hiện tại
//                             arrowColor: '#00adf5', // Màu mũi tên tháng
//                             monthTextColor: '#333', // Màu tiêu đề tháng
//                             textMonthFontWeight: 'bold', // Đậm chữ tháng
//                             textDayFontSize: 16, // Kích thước chữ ngày
//                             textMonthFontSize: 18, // Kích thước chữ tháng
//                             textDayHeaderFontSize: 14, // Kích thước chữ tiêu đề ngày (T2, T3...)
//                         }}
//                     />
//                     <HStack className="flex-row justify-start">
//                         <Button
//                             onPress={onClose}
//                             className="bg-primary-500 rounded-md"
//                         >
//                             <ButtonText className="font-medium">{t('lottery.close')}</ButtonText>
//                         </Button>
//                     </HStack>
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
//     closeButton: {
//         marginTop: 20,
//         backgroundColor: '#00adf5',
//         padding: 10,
//         borderRadius: 5,
//     },
//     closeText: {
//         color: 'white',
//         fontWeight: 'bold',
//         textAlign: 'center',
//     },
// });
interface CalendarPickerProps {
    visible: boolean;
    onClose: () => void;
    onDateSelect: (date: string) => void;
    selectedDate?: string;
}

const CalendarPicker: React.FC<CalendarPickerProps> = ({
    visible,
    onClose,
    onDateSelect,
    selectedDate,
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
                            const selectedDate = new Date(date.dateString);
                            const utcDateString = selectedDate.toISOString();
                            onDateSelect(utcDateString)
                            setSelected(date.dateString)

                            // onDateSelect(utcDateString)
                            // setSelected(utcDateString)
                            // const convert = new Date(date.timestamp);
                            // const utcDateString = convert.toISOString();
                            // onDateSelect(utcDateString)
                            // setSelected(utcDateString)
                        }}
                        markedDates={{
                            [selected]: { selected: true, disableTouchEvent: true, selectedDotColor: '#00adf5', }
                        }}
                        theme={{
                            selectedDayBackgroundColor: '#00adf5', // Nền bên trong vòng tròn
                            selectedDayTextColor: '#ffffff', // Màu chữ khi được chọn
                            todayTextColor: '#00adf5', // Màu chữ của ngày hiện tại
                            arrowColor: '#00adf5', // Màu mũi tên tháng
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
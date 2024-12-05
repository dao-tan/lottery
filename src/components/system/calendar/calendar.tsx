import React, { useState } from 'react';
import {
    Modal,
    View,
    TouchableOpacity,
    Text,
    StyleSheet,
} from 'react-native';
import { Calendar } from 'react-native-calendars';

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
                            const convert = new Date(date.timestamp);
                            const utcDateString = convert.toISOString();
                            onDateSelect(utcDateString)
                            setSelected(utcDateString)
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
                    {/* <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Text style={styles.closeText}>Close</Text>
                    </TouchableOpacity> */}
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

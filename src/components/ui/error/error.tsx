import React, { useState } from 'react';
import { View, Text, Button, ActivityIndicator, StyleSheet } from 'react-native';

const Refresh = ({ onPress }: { onPress: () => void }) => {
    const [hasError, setHasError] = useState(true); // Giả lập lỗi


    return (
        <View style={styles.container}>
            {hasError ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>
                        {/* Việt hóa/Anh hóa */}
                        {hasError
                            ? "Dữ liệu tải không thành công. Vui lòng thử lại."
                            : "Data loaded successfully!"}
                    </Text>
                    <Button title="Làm mới" onPress={onPress} />
                </View>
            ) : (
                <View style={styles.dataContainer}>
                    <Text style={styles.dataText}>Dữ liệu đã tải thành công!</Text>
                </View>
            )}

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    errorText: {
        fontSize: 16,
        color: 'red',
        marginBottom: 10,
        textAlign: 'center',
    },
    dataContainer: {
        alignItems: 'center',
    },
    dataText: {
        fontSize: 18,
        color: 'green',
        textAlign: 'center',
    },
});

export default Refresh;

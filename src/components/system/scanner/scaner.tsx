import React, { useState } from 'react';
import { Pressable, StyleSheet, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions, CameraType } from 'expo-camera'; // Assuming you're using expo-camera
import { t } from 'i18next';
import { Center, CloseIcon, View, Text, Button, Box, Icon, HStack, ButtonText } from '../../ui';

interface ScannerProps {
    isOpen: boolean;
    onClose: () => void;
    onInputChange?: (value: string) => void;
}

const CmScannerQrCode: React.FC<ScannerProps> = ({ onClose, isOpen, onInputChange }) => {
    const [facing, setFacing] = useState<CameraType>('back');
    const [permission, requestPermission] = useCameraPermissions();
    const handleCancel = () => {
        if (onClose) onClose();
    };
    if (!permission) {
        return <View />;
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={styles.message}>Ứng dụng cần cấp quyền camera</Text>
                {/* <Button onPress={requestPermission}  >
                    Permission
                </Button> */}
                <Button
                    className="mx-3"
                    size="md"
                    variant="solid"
                    onPress={requestPermission}
                >
                    <ButtonText>{t("lottery.next")}</ButtonText>
                </Button>
            </View>
        );
    }

    function toggleCameraFacing() {
        setFacing(current => (current === 'back' ? 'front' : 'back'));
    }

    return (
        <View style={styles.container}>
            {/* Only render CameraView when isOpen is true */}
            {isOpen && (
                <CameraView
                    barcodeScannerSettings={{
                        barcodeTypes: ["qr"],
                    }}
                    // onBarcodeScanned={(e) => {
                    //     if (onInputChange) {
                    //         onInputChange(e.data);
                    //         handleCancel();
                    //     }
                    // }}
                    onBarcodeScanned={(e) => {
                        if (!isOpen) return; // Ngăn gọi callback khi scanner đã đóng
                        try {
                            onInputChange?.(e.data);
                        } catch (error) {
                            console.error("Lỗi xử lý QR code:", error);
                        } finally {
                            handleCancel();
                        }
                    }}
                    style={styles.camera}
                    facing={facing}
                >
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.button} onPress={handleCancel}>
                            <Text className='text-white font-bold text-2xl'>{t('lottery.close')}</Text>
                            <Icon as={CloseIcon} className="text-white w-7 h-7" />

                        </TouchableOpacity>
                        {/* <Pressable onPress={handleCancel}>
                            <Box style={styles.button} >
                                <HStack className='items-center'>

                                    <Icon as={CloseIcon} className="text-white w-7 h-7" />
                                    <Text className='text-white font-bold text-2xl'>{t('lottery.close')}</Text>
                                </HStack>

                            </Box>
                        </Pressable> */}

                        {/* <Center className="bg-primary-500 h-[200px] w-[300px]">
                            <Icon as={CloseIcon} className="text-typography-500 m-2 w-4 h-4" />
                        </Center> */}

                    </View>
                </CameraView>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        height: 100
    },
    message: {
        textAlign: 'center',
        paddingBottom: 10,
    },
    camera: {
        flex: 1,
    },
    buttonContainer: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: 'transparent',
        margin: 50,
    },
    button: {
        flex: 1,
        alignSelf: 'flex-end',
        alignItems: 'center',
    },
    text: {
        fontSize: 25,
        fontWeight: 'bold',
        color: 'white',
    },
});

export default CmScannerQrCode;

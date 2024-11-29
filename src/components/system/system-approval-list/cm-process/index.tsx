import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { RequestButtonRes } from '../../../../hooks/domain/request/type';
import { useProcess } from '../../../../hooks/domain/process/use-process';
import { useRequest } from '../../../../hooks/domain/request/use-request';
import { t } from 'i18next';
import PopupApprovalLog from '../popup-approval-log';
import SystemOtpPopup from '../popup-otp';

interface CustomCmProcessProps {
    requestId: string,
    modelChange: (value: string) => void;
}

const CmProcess: React.FC<CustomCmProcessProps> = ({
    requestId,
    modelChange
}) => {
    const [isReject, setIsReject] = useState(false);
    const [buttons, setButtons] = useState<RequestButtonRes[]>([]);
    const [stateId, setStateId] = useState('');
    const { useGetActiveButtonQuery,
        useGetCurrentStateOfRequestQuery,
        useGetLogsQuery,
        useInvokeActionMutation,
        useSendOtpMutation } = useRequest();
    const { data: currentStateId, error, isLoading, isError, isSuccess, refetch: getCurrentState } = useGetCurrentStateOfRequestQuery({ requestId });
    const { data: activeButtons, isSuccess: actionButtonsIsSuccess, refetch: getActiveButton } = useGetActiveButtonQuery({ requestId });
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isOtpOpen, setIsOtpOpen] = useState(false);
    const [chooseButton, setChooseButton] = useState<RequestButtonRes>();

    useEffect(() => {
        if (isSuccess) {
            console.log(currentStateId);
            setStateId(currentStateId);
        }
        if (actionButtonsIsSuccess) {
            setButtons(activeButtons)
        }
    },);
    const getButtons = async () => {

    }
    const onViewLogs = async () => {
        setIsDialogOpen(true);
    }
    const invokeAction = (btn: RequestButtonRes, description: string = '') => {
        setChooseButton(btn);
        setIsOtpOpen(true);
    }
    const getStates = (request: string) => {
        setStateId(request)
    }
    const refreshState = async () => {
        if (requestId) {
            console.log('Refreshing state for request ID:', requestId);
            await getCurrentState();
            await getActiveButton();
        }
    };

    return (
        <View style={styles.container}>
            {stateId && (
                <>
                    {stateId === 'WAITING' && !isReject && (
                        <TouchableOpacity
                            style={[styles.buttonWaiting, styles.waitingButton]}
                            onPress={onViewLogs}
                        >
                            <MaterialIcons name="refresh" size={24} color="#fff" />
                            <Text style={styles.buttonText}>{t("lottery.processWaiting")}</Text>
                        </TouchableOpacity>
                    )}

                    {stateId === 'DONE' && (
                        <TouchableOpacity
                            style={[styles.button, styles.doneButton]}
                            onPress={onViewLogs}
                        >
                            <MaterialIcons name="check-circle" size={24} color="#fff" />
                            <Text style={styles.buttonText}>{t('com.processDone')}</Text>
                        </TouchableOpacity>
                    )}
                </>
            )}

            {buttons?.length > 0 && buttons.map((btn) => {
                if (btn.buttonId === 'RETURN') {
                    return (
                        <TouchableOpacity
                            key={btn.buttonId}
                            style={[styles.button, { backgroundColor: btn.buttonColor }]}
                            onPress={() => invokeAction(btn)}
                        >
                            <MaterialIcons name="reply" size={24} color="#fff" />
                            <Text style={styles.buttonText}>{t(btn.buttonName)}</Text>
                        </TouchableOpacity>
                    );
                }

                if (btn.buttonId === 'APPROVE') {
                    return (
                        <TouchableOpacity
                            key={btn.buttonId}
                            style={[styles.button, styles.approveButton]}
                            onPress={() => invokeAction(btn)}
                        >
                            <MaterialIcons name="check-circle" size={24} color="#fff" />
                            <Text style={styles.buttonText}>{t(btn.buttonName)}</Text>
                        </TouchableOpacity>
                    );
                }

                if (btn.buttonId === 'RESTART') {
                    return (
                        <View key={btn.buttonId} style={styles.restartButtonGroup}>
                            <TouchableOpacity
                                style={[styles.button, styles.rejectButton]}
                                onPress={onViewLogs}
                            >
                                <MaterialIcons name="cancel" size={24} color="#fff" />
                                <Text style={styles.buttonText}>{t('com.reject')}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.button, styles.restartButton]}
                                onPress={() => invokeAction(btn)}
                            >
                                <MaterialIcons name="reply" size={24} color="#fff" />
                                <Text style={styles.buttonText}>{t(btn.buttonName)}</Text>
                            </TouchableOpacity>
                        </View>
                    );
                }

                return null;
            })}
            <PopupApprovalLog requestId={requestId} isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)} />
            {
                chooseButton != null ? <SystemOtpPopup item={chooseButton!} isOpen={isOtpOpen} onClose={() => setIsOtpOpen(false)} onSendOtpSuccess={async (isSuccess) => {
                    console.log("Received Request ID:", requestId);
                    if (isSuccess && requestId) {

                        refreshState();
                        setIsOtpOpen(false);
                    }
                }}  /> : null
            }
        </View>
    );

};
const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center', // Centers the content inside the button
        padding: 10,
        borderRadius: 4,
        margin: 4,
        paddingHorizontal: 30,
        width: 150, // Fixed width for equal-sized buttons
    },
    buttonWaiting: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
        borderRadius: 20,
        margin: 4,
        width: 150, // Matches the size of other buttons
    },
    buttonText: {
        color: '#fff',
        marginLeft: 8,
        fontSize: 14,
    },
    waitingButton: {
        backgroundColor: '#f59e0b', // Yellow
    },
    doneButton: {
        backgroundColor: '#10b981', // Green
    },
    approveButton: {
        backgroundColor: '#2563eb', // Blue
    },
    rejectButton: {
        backgroundColor: '#ef4444', // Red
    },
    restartButton: {
        backgroundColor: '#4f46e5', // Indigo
    },
    restartButtonGroup: {
        flexDirection: 'row',
        gap: 8,
    },
});


export default CmProcess;

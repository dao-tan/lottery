import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { RequestButtonRes } from '../../../../hooks/domain/request/types';
import { useRequest } from '../../../../hooks/domain/request/use-request';
import { t } from 'i18next';
import PopupApprovalLog from '../popup-approval-log';
import SystemOtpPopup from '../popup-otp';

interface CustomCmProcessProps {
    requestId: string,
    modelChange: (value: string) => void;
}

const CmProcess: React.FC<CustomCmProcessProps> = ({
    requestId, modelChange }) => {
    const [isReject, setIsReject] = useState(false);
    const [buttons, setButtons] = useState<RequestButtonRes[]>([]);
    const [stateId, setStateId] = useState('');
    const [isUpdateStatusProcess, setIsUpdateStatusProcess] = useState(false);
    const { useGetActiveButtonQuery,
        useGetCurrentStateOfRequestQuery } = useRequest();
    const { data: currentStateId, isSuccess, refetch: getCurrentState } = useGetCurrentStateOfRequestQuery({ requestId });
    const { data: activeButtons, isSuccess: actionButtonsIsSuccess, refetch: getActiveButton } = useGetActiveButtonQuery({ requestId });
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isOtpOpen, setIsOtpOpen] = useState(false);
    const [chooseButton, setChooseButton] = useState<RequestButtonRes>();

    useEffect(() => {
        if (isSuccess) {
            setStateId(currentStateId);

        }
        if (actionButtonsIsSuccess) {
            setButtons(activeButtons)
        }
    },);
    // useEffect(() => {
    //     if (requestId) {
    //         console.log('2');
    //         getCurrentState();
    //         getActiveButton();
    //     }
    // }, [requestId]);
    const onViewLogs = async () => {
        setIsDialogOpen(true);
    }
    const invokeAction = (btn: RequestButtonRes, description: string = '') => {
        console.log('a');

        setChooseButton(btn);
        setIsOtpOpen(true);
    }
    const getStates = async () => {
        if (requestId) {
            console.log('Refreshing state for request ID:', requestId);
            var res = await getCurrentState();
            await getActiveButton();
            modelChange(res.data ?? '');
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
                        getStates();
                        setIsOtpOpen(false);
                    }
                }} /> : null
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
        padding: 7,
        borderRadius: 4,
        margin: 4,
        paddingHorizontal: 20,
        width: 130,
    },
    buttonWaiting: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
        borderRadius: 20,
        margin: 4,
        width: 130, // Matches the size of other buttons
    },
    buttonText: {
        color: '#fff',
        marginLeft: 8,
        fontSize: 14,
    },
    waitingButton: {
        backgroundColor: '#CA8A04', // Yellow
    },
    doneButton: {
        backgroundColor: '#16A34A', // Green
    },
    approveButton: {
        backgroundColor: '#0093D8', // Blue
    },
    rejectButton: {
        backgroundColor: '#DC2626', // Red
        borderRadius: 20,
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

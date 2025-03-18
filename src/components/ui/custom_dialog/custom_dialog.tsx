import React from 'react';
import {
    Text,
    Heading,
    Button,
    ButtonText,
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogBody,
    AlertDialogFooter,
} from '../../ui';
import { t } from 'i18next';
import { Dimensions } from 'react-native';
const screenHeight = Dimensions.get('window').height;

interface CustomAlertDialogProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
    children?: any;
}

const CustomAlertDialog: React.FC<CustomAlertDialogProps> = ({
    isOpen,
    onClose,
    title,
    description,
    confirmText = t('com.confirm'),
    cancelText = 'Cancel',
    onConfirm,
    onCancel,
    children
}) => {
    const handleConfirm = () => {
        if (onConfirm) onConfirm();
        onClose();
    };

    const handleCancel = () => {
        if (onCancel) onCancel();
        if (onClose) {
            onClose();
        }
    };

    return (
        <AlertDialog isOpen={isOpen} onClose={onClose} size="lg">
            <AlertDialogBackdrop />
            <AlertDialogContent style={{ maxHeight: screenHeight * (2 / 3) }}>
                <AlertDialogHeader>
                    <Heading size="md" className="font-semibold">
                        {title}
                    </Heading>
                </AlertDialogHeader>
                <AlertDialogBody className="my-2 mb-4" style={{ flexGrow: 1, overflowY: 'auto' }}>
                    {description && <Text size="sm">{description}</Text>}
                    {children != null && children}
                </AlertDialogBody>
                <AlertDialogFooter>
                    <Button variant="outline" action="secondary" onPress={handleCancel} size="sm">
                        <ButtonText>{cancelText}</ButtonText>
                    </Button>
                    {onConfirm != null ? (
                        <Button size="sm" onPress={handleConfirm}>
                            <ButtonText>{confirmText}</ButtonText>
                        </Button>
                    ) : null}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};

export default CustomAlertDialog;

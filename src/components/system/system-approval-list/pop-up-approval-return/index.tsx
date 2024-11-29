import React, { useState } from "react";
import {
    Heading,
    VStack,
    Icon,
    Button,
    ButtonText,
    Modal,
    ModalBackdrop,
    ModalContent,
    CloseIcon,
    ModalBody,
    ModalCloseButton,
    ModalFooter,
    ModalHeader,
    FormControl,
    FormControlLabel,
    FormControlLabelText,
    Toast,
    ToastTitle,
    ToastDescription,
    Textarea,
    TextareaInput,
} from "../../../ui";
import { t } from "i18next";
interface CustomPopupApprovalReturnProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data?: { description: string }) => void;

}
const SystemApprovalReturnPopup: React.FC<CustomPopupApprovalReturnProps> = ({
    isOpen, onClose, onSave
}) => {
    const [description, setDescription] = useState('');

    const handleSubmit = () => {
        if (!description) return;
        onSave({ description });
    };
    const [loading, setLoading] = useState(false);
    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={onClose}
                size="md"
            >
                <ModalBackdrop />
                <ModalContent>
                    <ModalHeader>
                        <Heading size="md" className="text-typography-950">
                            {t('com.rejectProcess')}
                        </Heading>
                        <ModalCloseButton onPress={onClose}>
                            <Icon as={CloseIcon}  className="stroke-background-500" />
                        </ModalCloseButton>
                    </ModalHeader>
                    <ModalBody>
                        <FormControl className="w-full" size="sm">
                            <FormControlLabel>
                                <FormControlLabelText>
                                    {t('lottery.reason')}
                                </FormControlLabelText>
                            </FormControlLabel>
                            <Textarea>
                                <TextareaInput placeholder={t('lottery.reason')} onChangeText={(text) => {
                                    setDescription(text!);
                                }} />
                            </Textarea>

                        </FormControl>
                    </ModalBody>
                    <ModalFooter>
                        <Button
                            variant="outline"
                            action="secondary"
                            onPress={onClose}
                        >
                            <ButtonText>{t('lottery.cancel')}</ButtonText>
                        </Button>
                        <Button
                            onPress={handleSubmit}
                        >
                            <ButtonText>{t('lottery.save')}</ButtonText>
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </>
    );
};
const RenderToastContent = ({ description, title, id }: any) => {
    return (
        <Toast action="error" id={id} className="top-[150px] flex flex-row">
            <Icon as={CloseIcon} className="stroke-typography-0 mt-0.5" />
            <VStack>
                {title && <ToastTitle>{title}</ToastTitle>}
                <ToastDescription>{description}</ToastDescription>
            </VStack>
        </Toast>
    );
};
export default SystemApprovalReturnPopup;
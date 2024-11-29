import React, { useRef, useState } from 'react';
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
  Select,
  SelectTrigger,
  SelectInput,
  SelectIcon,
  SelectPortal,
  SelectBackdrop,
  SelectContent,
  SelectDragIndicatorWrapper,
  SelectDragIndicator,
  SelectItem,
  ChevronDownIcon,
  FormControlError,
  FormControlErrorIcon,
  FormControlErrorText,
  FormControl,
  FormControlLabelText,
  FormControlLabel,
  Center,
  Modal,
  ModalBackdrop,
  ModalContent,
  ModalCloseButton,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Icon,
  CloseIcon,
  HStack,
  VStack,
  Textarea,
  TextareaInput,
  Pressable,
} from '../../../ui';
import { useProcess } from '../../../../hooks/domain/process/use-process';
import { AlertCircle } from 'lucide-react-native';
import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { t } from 'i18next';

interface CustomSystemApprovalListProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  processTypeId: string;
  processId?: string;
  isDisable?: boolean;
  onRequestIdReceived?: (requestId: string) => void;//Call back
}

const SystemApprovalListPopup: React.FC<CustomSystemApprovalListProps> = ({
  isOpen,
  onClose,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  processTypeId,
  processId,
  isDisable,
  onRequestIdReceived
}) => {
  const ref = useRef(null);
  const handleCancel = () => {
    if (onCancel) onCancel();
    onClose();
  };
  const { useGetAllProcessQuery } = useProcess();
  const { data } = useGetAllProcessQuery({ isUsed: true, processTypeId: processTypeId });
  type userSchemaDetails = z.infer<typeof userSchema>;
  const userSchema = z.object({
    process: z
      .string()
      .min(1, "Process is required")
  });
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<userSchemaDetails>({
    resolver: zodResolver(userSchema),
  });
  const [descriptionProcess, setDescriptionProcess] = useState('');
  const [selectedProcessId, setSelectedProcessId] = useState('');
  const { useInitProcessMutation } = useProcess();
  const { mutateAsync, isSuccess, isPending, isError, error } = useInitProcessMutation();
  const handleInitProcess = async () => {
    console.log(selectedProcessId);
    if (!selectedProcessId) return;
    const requestId = await mutateAsync({ processId: selectedProcessId, title: descriptionProcess });
    console.log(requestId);
    if (onRequestIdReceived) {
      onRequestIdReceived(requestId);
    }
    setDescriptionProcess('');
    setSelectedProcessId(''); if (onCancel) onCancel();
    onClose();
  }
  const handleChange = (processId: string) => {
    setSelectedProcessId(processId); // Cập nhật processId
    const selectedProcess = data!.find((item) => item.processId === processId);
    setDescriptionProcess(selectedProcess?.description ?? '');
  };
  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCancel}
      finalFocusRef={ref}
      size="lg"      >
      <ModalBackdrop />
      <ModalContent>
        <ModalHeader>
          <Heading size="md" className="text-typography-950">
            {t('lottery.approvalProcess')}
          </Heading>
          <ModalCloseButton>
            <Icon
              as={CloseIcon}
              size="md"
              className="stroke-background-400 group-[:hover]/modal-close-button:stroke-background-700 group-[:active]/modal-close-button:stroke-background-900 group-[:focus-visible]/modal-close-button:stroke-background-900"
            />
          </ModalCloseButton>
        </ModalHeader>
        <ModalBody>
          <VStack space="2xl">
            <FormControl
              isInvalid={
                (!!errors.process) && !!errors.process
              }
            >
              <FormControlLabel className="mb-2">
                <FormControlLabelText>{t('lottery.approvalProcess')}</FormControlLabelText>
              </FormControlLabel>
              <Controller
                name="process"
                control={control}
                rules={{
                  validate: async (value) => {
                    try {
                      await userSchema.parseAsync({ process: value });
                      return true;
                    } catch (error: any) {
                      return error.message;
                    }
                  },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <Select selectedValue={value} onValueChange={handleChange}
                  >
                    <SelectTrigger className='justify-between' variant="outline" size="md">
                      <SelectInput />
                      <SelectIcon className="mr-3" as={ChevronDownIcon} />
                    </SelectTrigger>
                    <SelectPortal>
                      <SelectBackdrop />
                      <SelectContent>
                        <SelectDragIndicatorWrapper>
                          <SelectDragIndicator />
                        </SelectDragIndicatorWrapper>
                        {data == null ? null : data.map((item) => <SelectItem label={item.processName} value={item.processId}
                        />)}
                      </SelectContent>
                    </SelectPortal>
                  </Select>
                )}
              />
              <FormControlError>
                <FormControlErrorIcon as={AlertCircle} size="md" />
                <FormControlErrorText>
                  {errors?.process?.message}
                </FormControlErrorText>
              </FormControlError>
            </FormControl>
            <FormControl>
              <FormControlLabel className="mb-2">
                <FormControlLabelText>{t('lottery.description')}</FormControlLabelText>
              </FormControlLabel>
              <Textarea>
                <TextareaInput value={descriptionProcess} />
              </Textarea>
            </FormControl>


          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="outline"
            action="secondary"
            onPress={handleCancel}
          >
            <ButtonText>{t('lottery.cancel')}</ButtonText>
          </Button>
          <Button
            onPress={handleInitProcess}
          >
            <ButtonText>{t('lottery.initRequest')}</ButtonText>
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};


export default SystemApprovalListPopup;

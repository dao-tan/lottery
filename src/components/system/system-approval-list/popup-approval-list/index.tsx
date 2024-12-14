import React, { useRef, useState } from 'react';
import {
  Heading,
  Button,
  ButtonText,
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
  Modal,
  ModalBackdrop,
  ModalContent,
  ModalCloseButton,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Icon,
  CloseIcon,
  VStack,
  Textarea,
  TextareaInput,
} from '../../../ui';
import { useProcess } from '../../../../hooks/domain/process/use-process';
import { AlertCircle } from 'lucide-react-native';
import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { t } from 'i18next';
import { ActivityIndicator } from 'react-native';
import CmFormInput from '../../../ui/cm-input/cm-form-input';

interface CustomSystemApprovalListProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  processTypeId: string;
  processId?: string;
  isDisable?: boolean;
  onRequestIdReceived?: (requestId: string, description: string) => void;//Call back
}

const SystemApprovalListPopup: React.FC<CustomSystemApprovalListProps> = ({
  isOpen,
  onClose,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  processTypeId,
  processId,
  isDisable,
  onRequestIdReceived
}) => {
  const ref = useRef(null);
  const handleCancel = () => {
    if (onClose) onClose();
  };
  const { useGetAllProcessQuery } = useProcess();
  const { data } = useGetAllProcessQuery({ isUsed: true, processTypeId: processTypeId });
  type userSchemaDetails = z.infer<typeof userSchema>;
  const userSchema = z.object({
    process: z
      .string()
      .min(1, t('lottery.required'))
  });
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<userSchemaDetails>({
    resolver: zodResolver(userSchema),
  });
  const [isLoading, setIsLoading] = useState(false);
  const [descriptionProcess, setDescriptionProcess] = useState('');
  const [selectedProcessId, setSelectedProcessId] = useState('');
  const { useInitProcessMutation } = useProcess();
  const { mutateAsync, isSuccess, isPending, isError, error } = useInitProcessMutation();
  const handleInitProcess = async () => {
    console.log(selectedProcessId);
    if (!selectedProcessId) return;
    try {
      setIsLoading(true);
      const requestId = await mutateAsync({ processId: selectedProcessId, title: descriptionProcess });
      console.log(requestId);
      if (onRequestIdReceived) {
        onRequestIdReceived(requestId, descriptionProcess);
      }
      setDescriptionProcess('');
      setSelectedProcessId('');
      setIsLoading(false);
      onClose();
      reset();
    } catch (e) {
      console.log(e);
      setIsLoading(false);
    }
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
            <CmFormInput
              className="w-full ios:pb-20 android:pb-10"
              name="process"
              control={control}
              placeholder={t('lottery.approvalProcess')}
              label={t("lottery.approvalProcess")}
              type="select"
              isReadOnly={isLoading}
              isRequired={true}
              onInputChange={(value: string) => {
                handleChange(value);
              }}
              validationSchema={userSchema}
              options={data?.map((e) => ({
                label: e.processName ?? "",
                value: e.processId ?? "",
              }))}
              errors={errors}
            />
            <FormControl>
              <FormControlLabel className="mb-2">
                <FormControlLabelText>{t('lottery.description')}</FormControlLabelText>
              </FormControlLabel>
              <Textarea isReadOnly={true}>
                <TextareaInput value={descriptionProcess} onChangeText={(value) => {

                }} />
              </Textarea>
            </FormControl>
            {/* <FormControl
              isInvalid={
                !!errors.process
              }
            >
              <FormControlLabel className="mb-2">
                <FormControlLabelText>{t('lottery.approvalProcess')}</FormControlLabelText>
                <FormControlLabelText className='text-red-500'>*</FormControlLabelText>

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
                    <SelectTrigger className='justify-between mb-100' variant="outline" size="md">
                      <SelectInput />
                      <SelectIcon className="mr-3" as={ChevronDownIcon} />
                    </SelectTrigger>
                    <SelectPortal>
                      <SelectBackdrop />
                      <SelectContent className={"pb-20"}>
                        <SelectDragIndicatorWrapper>
                          <SelectDragIndicator />
                        </SelectDragIndicatorWrapper>
                        {data == null ? null : data.map((item, index) => <SelectItem key={index} label={item.processName} value={item.processId}
                        />)}
                      </SelectContent>
                    </SelectPortal>
                  </Select>
                )}
              />
              <FormControlError>
                <FormControlErrorIcon as={AlertCircle} size="md" />
                <FormControlErrorText>
                  {errors?.process?.message && t('lottery.required')}
                </FormControlErrorText>
              </FormControlError>
            </FormControl>
            <FormControl>
              <FormControlLabel className="mb-2">
                <FormControlLabelText>{t('lottery.description')}</FormControlLabelText>
              </FormControlLabel>
              <Textarea>
                <TextareaInput value={descriptionProcess} onChangeText={(value) => {

                }} />
              </Textarea>
            </FormControl> */}



          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="outline"
            action="secondary"
            onPress={handleCancel}
            disabled={isLoading}
          >
            {!isLoading ? <ButtonText>{t('lottery.cancel')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}

          </Button>
          <Button
            onPress={handleSubmit(handleInitProcess)}
            disabled={isLoading}
          >
            {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};


export default SystemApprovalListPopup;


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
    Input,
    InputField,
} from '../../ui';
import { useProcess } from '../../../hooks/domain/process/use-process';
import { AlertCircle, AlertCircleIcon, Keyboard } from 'lucide-react-native';
import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
const ModalComponent = ({
    showModal,
    setShowModal,
}: {
    showModal: boolean;
    setShowModal: any;
}) => {
    // Define the Zod schema
    const userSchema = z.object({
        firstName: z
            .string()
            .min(1, "First name is required")
            .max(50, "First name must be less than 50 characters"),
        lastName: z
            .string()
            .min(1, "Last name is required")
            .max(50, "Last name must be less than 50 characters"),
        gender: z.enum(["male", "female", "other"]),
        phoneNumber: z
            .string()
            .regex(
                /^\+?[1-9]\d{1,14}$/,
                "Phone number must be a valid international phone number"
            ),
        city: z
            .string()
            .min(1, "City is required")
            .max(100, "City must be less than 100 characters"),
        state: z
            .string()
            .min(1, "State is required")
            .max(100, "State must be less than 100 characters"),
        country: z
            .string()
            .min(1, "Country is required")
            .max(100, "Country must be less than 100 characters"),
        zipcode: z
            .string()
            .min(1, "Zipcode is required")
            .max(20, "Zipcode must be less than 20 characters"),
    });
    const ref = useRef(null);
    const {
        control,
        formState: { errors },
        handleSubmit,
        reset,
    } = useForm<userSchemaDetails>({
        resolver: zodResolver(userSchema),
    });

    type userSchemaDetails = z.infer<typeof userSchema>;



    const handleKeyPress = () => {
    };
    const [isEmailFocused, setIsEmailFocused] = useState(false);
    const [isNameFocused, setIsNameFocused] = useState(false);
    const onSubmit = (_data: userSchemaDetails) => {
        setShowModal(false);
        reset();
    };

    return (
        <Modal
            isOpen={showModal}
            onClose={() => {
                setShowModal(false);
            }}
            finalFocusRef={ref}
            size="lg"
        >
            <ModalBackdrop />
            <ModalContent>

                <ModalHeader className="absolute w-full">
                    <Heading size="2xl" className="text-typography-800 pt-4 pl-4">
                        Edit Profile
                    </Heading>
                    <ModalCloseButton>
                        <Icon
                            as={CloseIcon}
                            size="md"
                            className="stroke-background-400 group-[:hover]/modal-close-button:stroke-background-700 group-[:active]/modal-close-button:stroke-background-900 group-[:focus-visible]/modal-close-button:stroke-background-900"
                        />
                    </ModalCloseButton>
                </ModalHeader>

                <ModalBody className="px-10 py-6">
                    <VStack space="2xl">

                        <HStack className="items-center justify-between">
                            <FormControl className="w-[47%]" isInvalid={!!errors.gender}>
                                <FormControlLabel className="mb-2">
                                    <FormControlLabelText>Gender</FormControlLabelText>
                                </FormControlLabel>
                                <Controller
                                    name="gender"
                                    control={control}

                                    render={({ field: { onChange, value } }) => (
                                        <Select onValueChange={onChange} selectedValue={value}>
                                            <SelectTrigger variant="outline" size="md">
                                                <SelectInput placeholder="Select" />
                                                <SelectIcon className="mr-3" as={ChevronDownIcon} />
                                            </SelectTrigger>
                                            <SelectPortal>
                                                <SelectBackdrop />
                                                <SelectContent>
                                                    <SelectDragIndicatorWrapper>
                                                        <SelectDragIndicator />
                                                    </SelectDragIndicatorWrapper>
                                                    <SelectItem label="Male" value="male" />
                                                    <SelectItem label="Female" value="female" />
                                                    <SelectItem label="Others" value="others" />
                                                </SelectContent>
                                            </SelectPortal>
                                        </Select>
                                    )}
                                />
                                <FormControlError>
                                    <FormControlErrorIcon as={AlertCircle} size="md" />
                                    <FormControlErrorText>
                                        {errors?.gender?.message}
                                    </FormControlErrorText>
                                </FormControlError>
                            </FormControl>

                            <FormControl className="w-[47%]" isInvalid={!!errors.phoneNumber}>
                                <FormControlLabel className="mb-2">
                                    <FormControlLabelText>Phone number</FormControlLabelText>
                                </FormControlLabel>
                                <Controller
                                    name="phoneNumber"
                                    control={control}

                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <HStack className="gap-1">
                                            <Select className="w-[28%]">
                                                <SelectTrigger variant="outline" size="md">
                                                    <SelectInput placeholder="+91" />
                                                    <SelectIcon className="mr-1" as={ChevronDownIcon} />
                                                </SelectTrigger>
                                                <SelectPortal>
                                                    <SelectBackdrop />
                                                    <SelectContent>
                                                        <SelectDragIndicatorWrapper>
                                                            <SelectDragIndicator />
                                                        </SelectDragIndicatorWrapper>
                                                        <SelectItem label="93" value="93" />
                                                        <SelectItem label="155" value="155" />
                                                        <SelectItem label="1-684" value="-1684" />
                                                    </SelectContent>
                                                </SelectPortal>
                                            </Select>
                                            <Input className="flex-1">
                                                <InputField
                                                    placeholder="89867292632"
                                                    type="text"
                                                    value={value}
                                                    onChangeText={onChange}
                                                    keyboardType="number-pad"
                                                    onBlur={onBlur}
                                                    onSubmitEditing={handleKeyPress}
                                                    returnKeyType="done"
                                                />
                                            </Input>
                                        </HStack>
                                    )}
                                />
                                <FormControlError>
                                    <FormControlErrorIcon as={AlertCircle} size="md" />
                                    <FormControlErrorText>
                                        {errors?.phoneNumber?.message}
                                    </FormControlErrorText>
                                </FormControlError>
                            </FormControl>
                        </HStack>
                        <HStack className="items-center justify-between">
                            <FormControl
                                className="w-[47%]"
                                isInvalid={(!!errors.city || isEmailFocused) && !!errors.city}
                            >
                                <FormControlLabel className="mb-2">
                                    <FormControlLabelText>City</FormControlLabelText>
                                </FormControlLabel>
                                <Controller
                                    name="city"
                                    control={control}
                                    rules={{
                                        validate: async (value) => {
                                            try {
                                                return true;
                                            } catch (error: any) {
                                                return error.message;
                                            }
                                        },
                                    }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <Select onValueChange={onChange} selectedValue={value}>
                                            <SelectTrigger variant="outline" size="md">
                                                <SelectInput placeholder="Select" />
                                                <SelectIcon className="mr-3" as={ChevronDownIcon} />
                                            </SelectTrigger>
                                            <SelectPortal>
                                                <SelectBackdrop />
                                                <SelectContent>
                                                    <SelectDragIndicatorWrapper>
                                                        <SelectDragIndicator />
                                                    </SelectDragIndicatorWrapper>
                                                    <SelectItem label="Bengaluru" value="Bengaluru" />
                                                    <SelectItem label="Udupi" value="Udupi" />
                                                    <SelectItem label="Others" value="Others" />
                                                </SelectContent>
                                            </SelectPortal>
                                        </Select>
                                    )}
                                />
                                <FormControlError>
                                    <FormControlErrorIcon as={AlertCircle} size="md" />
                                    <FormControlErrorText>
                                        {errors?.city?.message}
                                    </FormControlErrorText>
                                </FormControlError>
                            </FormControl>

                            <FormControl
                                className="w-[47%]"
                                isInvalid={(!!errors.state || isEmailFocused) && !!errors.state}
                            >
                                <FormControlLabel className="mb-2">
                                    <FormControlLabelText>State</FormControlLabelText>
                                </FormControlLabel>
                                <Controller
                                    name="state"
                                    control={control}
                                    rules={{
                                        validate: async (value) => {
                                            try {
                                                return true;
                                            } catch (error: any) {
                                                return error.message;
                                            }
                                        },
                                    }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <Select onValueChange={onChange} selectedValue={value}>
                                            <SelectTrigger variant="outline" size="md">
                                                <SelectInput placeholder="Select" />
                                                <SelectIcon className="mr-3" as={ChevronDownIcon} />
                                            </SelectTrigger>
                                            <SelectPortal>
                                                <SelectBackdrop />
                                                <SelectContent>
                                                    <SelectDragIndicatorWrapper>
                                                        <SelectDragIndicator />
                                                    </SelectDragIndicatorWrapper>
                                                    <SelectItem label="Karnataka" value="Karnataka" />
                                                    <SelectItem label="Haryana" value="Haryana" />
                                                    <SelectItem label="Others" value="Others" />
                                                </SelectContent>
                                            </SelectPortal>
                                        </Select>
                                    )}
                                />
                                <FormControlError>
                                    <FormControlErrorIcon as={AlertCircle} size="md" />
                                    <FormControlErrorText>
                                        {errors?.state?.message}
                                    </FormControlErrorText>
                                </FormControlError>
                            </FormControl>
                        </HStack>
                        <HStack className="items-center justify-between">
                            <FormControl
                                className="w-[47%]"
                                isInvalid={
                                    (!!errors.country || isEmailFocused) && !!errors.country
                                }
                            >
                                <FormControlLabel className="mb-2">
                                    <FormControlLabelText>Country</FormControlLabelText>
                                </FormControlLabel>
                                <Controller
                                    name="country"
                                    control={control}
                                    rules={{
                                        validate: async (value) => {
                                            try {
                                                return true;
                                            } catch (error: any) {
                                                return error.message;
                                            }
                                        },
                                    }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <Select onValueChange={onChange} selectedValue={value}>
                                            <SelectTrigger variant="outline" size="md">
                                                <SelectInput placeholder="Select" />
                                                <SelectIcon className="mr-3" as={ChevronDownIcon} />
                                            </SelectTrigger>
                                            <SelectPortal>
                                                <SelectBackdrop />
                                                <SelectContent>
                                                    <SelectDragIndicatorWrapper>
                                                        <SelectDragIndicator />
                                                    </SelectDragIndicatorWrapper>
                                                    <SelectItem label="India" value="India" />
                                                    <SelectItem label="Sri Lanka" value="Sri Lanka" />
                                                    <SelectItem label="Others" value="Others" />
                                                </SelectContent>
                                            </SelectPortal>
                                        </Select>
                                    )}
                                />
                                <FormControlError>
                                    <FormControlErrorIcon as={AlertCircle} size="md" />
                                    <FormControlErrorText>
                                        {errors?.country?.message}
                                    </FormControlErrorText>
                                </FormControlError>
                            </FormControl>
                            <FormControl
                                className="w-[47%]"
                                isInvalid={!!errors.zipcode || isEmailFocused}
                            >
                                <FormControlLabel className="mb-2">
                                    <FormControlLabelText>Zipcode</FormControlLabelText>
                                </FormControlLabel>
                                <Controller
                                    name="zipcode"
                                    control={control}
                                    rules={{
                                        validate: async (value) => {
                                            try {

                                                return true;
                                            } catch (error: any) {
                                                return error.message;
                                            }
                                        },
                                    }}
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <Input>
                                            <InputField
                                                placeholder="Enter 6 - digit zip code"
                                                type="text"
                                                value={value}
                                                onChangeText={onChange}
                                                onBlur={onBlur}
                                                onSubmitEditing={handleKeyPress}
                                                returnKeyType="done"
                                            />
                                        </Input>
                                    )}
                                />
                                <FormControlError>
                                    <FormControlErrorIcon as={AlertCircle} size="md" />
                                    <FormControlErrorText>
                                        {errors?.zipcode?.message}
                                    </FormControlErrorText>
                                </FormControlError>
                            </FormControl>
                        </HStack>
                        <Button
                            onPress={() => {
                                handleSubmit(onSubmit)();
                            }}
                            className="flex-1 p-2"
                        >
                            <ButtonText>Save Changes</ButtonText>
                        </Button>
                    </VStack>
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};
export default ModalComponent;

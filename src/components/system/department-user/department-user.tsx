import { useEffect, useState } from "react";
import { Text, Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, ActionsheetItem, ActionsheetItemText, Box, Checkbox, CheckboxIcon, CheckboxIndicator, CheckboxLabel, CheckIcon, ChevronLeftIcon, HStack, Icon, Pressable, Divider, VStack, ScrollView, Avatar, AvatarFallbackText, AvatarImage, Button, ButtonText } from "../../ui";
import React from "react";
import { useUser } from "../../../hooks";
import { t } from "i18next";
import { UserRes } from "../../../hooks/domain/user/types";
import { API_URL } from "../../../services/instance";
import { ActivityIndicator } from "react-native";
import Refresh from "../../ui/error/error";
interface CalendarPickerProps {
    onSelectChange: (data: UserRes[]) => void;//Call back
    defaultValues: UserRes[];
    isRequired?: boolean | false
}
const DepartmentUser: React.FC<CalendarPickerProps> = ({
    onSelectChange, defaultValues, isRequired
}) => {
    const { useGetAllUserQuery } = useUser();
    const { data: users, isSuccess: isSuccessUser, isLoading: isUserLoading, isError: isUserError, refetch: getAllUser } = useGetAllUserQuery();
    const [values, setValues] = useState<string[]>([])
    const [userSelected, setUserSelected] = useState<UserRes[]>()
    const [userSelectedLocal, setUserSelectedLocal] = useState<UserRes[]>([])
    const [showActionsheet, setShowActionsheet] = useState(false)
    const handleClose = () => setShowActionsheet(false)
    useEffect(() => {
        setUserSelected(defaultValues);
        setUserSelectedLocal(defaultValues);
    }, [defaultValues])
    useEffect(() => {
        if (isSuccessUser) {
            setValues([...defaultValues.map((e) => e.id)]);
        }
    }, [defaultValues, isSuccessUser, users])
    return (
        <VStack className="w-full">
            <VStack className="flex-1 gap-3">
                <HStack className="justify-between">
                    <HStack>
                        <Text
                            className="font-semibold text-md text-typography-900"
                        >
                            {t('lottery.receiveBy')}
                        </Text>
                        {
                            isRequired && <Text
                                className="font-medium text-red-500"
                            >
                                *
                            </Text>
                        }
                    </HStack>
                    <Button onPress={() => setShowActionsheet(true)}>
                        <ButtonText>{t('lottery.add')}</ButtonText>
                    </Button>
                </HStack>

                <Text
                    numberOfLines={1} // Limit to 2 lines
                    ellipsizeMode="tail" // Add "..." at the end if truncated
                >
                    <HStack className="flex-1 gap-3 flex-wrap">
                        {userSelectedLocal.map(r => (
                            <HStack
                                key={r.id}
                                className="bg-slate-100 rounded-md p-2 gap-2 items-center "
                            >
                                <Avatar size="xs" >
                                    <AvatarFallbackText>{r.fullName}</AvatarFallbackText>
                                    <AvatarImage
                                        source={{
                                            uri: API_URL! + r?.imageUrl,
                                        }}
                                    />
                                </Avatar>
                                <Text
                                    numberOfLines={1} // Limit to 2 lines
                                    ellipsizeMode="tail" >
                                    {r.fullName}
                                </Text>
                            </HStack>
                        ))}

                    </HStack>
                </Text>

            </VStack>

            <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
                <ActionsheetBackdrop />
                <ActionsheetContent className="w-full ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
                    <ActionsheetDragIndicatorWrapper>
                        <ActionsheetDragIndicator />
                    </ActionsheetDragIndicatorWrapper>
                    <Box className=" w-full">
                        <HStack
                            className="py-2 px-3 border-b border-border-100 bg-background-0 items-center justify-between"
                            space="md"
                        >
                            <HStack className="items-center" space="xl">
                                <Pressable
                                    onPress={() => {
                                        setShowActionsheet(false)
                                    }}
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text className="text-slate-900 bold" size="xl">{t('lottery.winningPrize')}</Text>
                            </HStack>
                            <HStack className="items-center">
                                <Checkbox
                                    size="md"
                                    isInvalid={false}
                                    isDisabled={false}
                                    isChecked={true}
                                    // onChange={(value) => setShowActionsheet(value)}
                                    value=""
                                >
                                    <CheckboxIndicator>
                                        <CheckboxIcon as={CheckIcon} />
                                    </CheckboxIndicator>
                                    <CheckboxLabel>{t('lottery.showSelected')}</CheckboxLabel>
                                </Checkbox>
                            </HStack>
                        </HStack>
                    </Box>
                    {isUserLoading ? <ActivityIndicator className="items-center" size="small" /> : (isUserError) ? <Refresh onPress={getAllUser} /> : <ScrollView className="w-full" scrollEnabled={true}>
                        {users && users?.map((e, index) => (

                            <Pressable key={index} onPress={() => {
                                setValues((prevValues) => {
                                    if (prevValues.includes(e.id)) {
                                        return prevValues.filter((item) => item !== e.id);
                                    } else {
                                        return [...prevValues, e.id];
                                    }
                                });

                                setUserSelected((prevState) => {
                                    const exists = prevState.some((item) => item.id === e.id);
                                    if (exists) {
                                        return prevState.filter((item) => item.id !== e.id);
                                    } else {
                                        return [...prevState, e];
                                    }
                                });
                            }}>
                                <VStack className="p-2 gap-5">
                                    <HStack className="justify-between items-center">
                                        <HStack className="flex-1">
                                            <HStack className="gap-3">
                                                <Checkbox
                                                    size="md"
                                                    isInvalid={false}
                                                    isChecked={values.includes(e.id ?? '')}
                                                    isDisabled={false}
                                                    value={''}
                                                    onChange={(isChecked) => {
                                                        setValues((prevValues) =>
                                                            isChecked ? [...prevValues, e.id] : prevValues.filter((id) => id !== e.id)
                                                        );

                                                        setUserSelected((prevState) =>
                                                            isChecked
                                                                ? [...prevState, e]
                                                                : prevState.filter((item) => item.id !== e.id)
                                                        );
                                                    }}
                                                >
                                                    <CheckboxIndicator>
                                                        <CheckboxIcon as={CheckIcon} />
                                                    </CheckboxIndicator>
                                                </Checkbox>
                                                <VStack>
                                                    <Text className="text-base text-typography-900">
                                                        {e.fullName}
                                                    </Text>
                                                    <Text size="sm">{e.email || ''}</Text>
                                                </VStack>
                                            </HStack>
                                        </HStack>

                                    </HStack>
                                    <Divider />
                                </VStack>
                            </Pressable>
                        ))}
                    </ScrollView>}
                    <Button
                        className="w-full mx-3 mt-4"
                        size="md"
                        variant="solid"
                        onPress={() => {
                            setUserSelectedLocal(userSelected)
                            onSelectChange(userSelected)
                            setShowActionsheet(false)
                        }}
                    >
                        <ButtonText>{t('lottery.choose')}({values.length})</ButtonText>
                    </Button>
                </ActionsheetContent>
            </Actionsheet>
        </VStack>
    )
}
export default DepartmentUser;

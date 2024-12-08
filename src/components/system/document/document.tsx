import { t } from "i18next";
import React from "react";
import { Button, ButtonText, Divider, HStack, Icon, Pressable, ScrollView, VStack, Text, ActionsheetContent, Actionsheet, ActionsheetBackdrop, ChevronRightIcon, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, Checkbox, CheckboxIcon, CheckboxIndicator, CheckboxLabel, View, ChevronDownIcon, ChevronLeftIcon, ChevronUpIcon, CheckIcon, Box } from "../../ui";
import { CameraIcon, LinkIcon } from "lucide-react-native";
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

interface CustomCmProcessProps {
    id: string,
    modelChange: (value: string) => void;
}
const CmDocument: React.FC<CustomCmProcessProps> = ({
    id }) => {
    const [showActionSheet, setShowActionSheet] = React.useState(false)
    const handleOpenImagePicker = () => {
        console.log('kkk');

        launchImageLibrary(
            {
                mediaType: "photo",
                selectionLimit: 1, // Chọn 1 ảnh (bạn có thể chỉnh sửa)
            },
            (response) => {
                if (response.didCancel) {
                    console.log("User cancelled image picker");
                } else if (response.errorCode) {
                    console.error("ImagePicker Error: ", response.errorMessage);
                } else {
                    console.log("Selected image: ", response.assets);
                }
            }
        );
    };
    return (
        <VStack className="h-full w-full bg-background-0">

            <ScrollView >
                <VStack className="border border-border-300 rounded-lg p-4  gap-5 m-3" space="sm">
                    <HStack className="flex justify-between items-center">
                        <Text
                            className="text-typography-900 font-bold flex-shrink"
                        >
                            {t('lottery.document')}
                        </Text>
                        <HStack className="gap-2">
                            <Button
                                size="md"
                                variant="solid"
                                onPress={() => setShowActionSheet(true)}
                            >
                                <ButtonText>{t('lottery.add')}</ButtonText>
                            </Button>
                        </HStack>


                    </HStack>
                    <Divider />


                </VStack>
                <Actionsheet isOpen={showActionSheet} onClose={() => setShowActionSheet(false)}>
                    <ActionsheetBackdrop />
                    <ActionsheetContent className=" ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
                        <ActionsheetDragIndicatorWrapper>
                            <ActionsheetDragIndicator />
                        </ActionsheetDragIndicatorWrapper>
                        <Box className="w-full">
                            <HStack
                                className="py-2 px-4 border-b border-border-100 bg-background-0 items-center justify-between"
                                space="md"
                            >
                                <Pressable
                                    onPress={() => setShowActionSheet(false)}
                                    className="p-2"
                                >
                                    <Icon as={ChevronLeftIcon} className="text-slate-900" />
                                </Pressable>
                                <Text className="text-slate-900 font-bold text-lg">
                                    {t('lottery.winningPrize')}
                                </Text>
                                {/* Empty Box to balance spacing for justify-between */}
                                <Box className="p-2" />
                            </HStack>
                        </Box>
                        <ScrollView className="w-full" scrollEnabled={true}>
                            <Text>ssss</Text>
                            <Text>ssss</Text>
                            <Text>ssss</Text>
                            <Text>ssss</Text>
                            <Text>ssss</Text>
                            <Text>ssss</Text>
                            <Text>ssss</Text>
                            <Text>ssss</Text>
                            <Text>ssss</Text>
                        </ScrollView>

                        <HStack
                            className="justify-end gap-5"
                        >

                            <Pressable onPress={handleOpenImagePicker}>
                                <Box className="bg-slate-100 p-3">
                                    <Icon as={CameraIcon} className="text-slate-500" />
                                </Box>
                            </Pressable>
                            <Box
                                className="bg-slate-100 p-3"
                            >
                                <Icon as={LinkIcon} className="text-slate-500" />

                            </Box><Box
                                className="bg-slate-100 p-3"
                            >
                                <Icon as={ChevronDownIcon} className="text-slate-500" />

                            </Box><Box
                                className="bg-slate-100 p-3"
                            >
                                <Icon as={ChevronDownIcon} className="text-slate-500" />

                            </Box>
                        </HStack>
                        <HStack className="justify-between">
                            <Button
                                className="mx-3 mt-4"
                                size="md"
                                variant="solid"
                                onPress={handleOpenImagePicker}
                            >
                                <ButtonText>{t('lottery.choose')}</ButtonText>
                            </Button>
                            <Button
                                className=" mx-3 mt-4"
                                size="md"
                                variant="solid"
                            >
                                <ButtonText>{t('lottery.choose')}</ButtonText>
                            </Button>
                        </HStack>

                    </ActionsheetContent>
                </Actionsheet>

            </ScrollView >
        </VStack>
    );
}
export { CmDocument };

import React from 'react';
import { Text, Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicatorWrapper, ActionsheetDragIndicator, Button, ButtonText, ScrollView, View, VStack, HStack, Pressable, Icon, ChevronLeftIcon } from '@common-ui';
import { t } from 'i18next';
interface CommonActionSheetProps {
    isOpen: boolean;
    onClose: () => void;
    children;
    onReset?: () => void;
    title?: string,
    isShowReset?: boolean,
    titleBottom?: string,
    onConfirm?: () => void;
}
const CommonActionSheet: React.FC<CommonActionSheetProps> = ({ isOpen, onClose, onReset, children, title, isShowReset = false, titleBottom, onConfirm }) => {
    return (
        <Actionsheet isOpen={isOpen} onClose={onClose}>
            <ActionsheetBackdrop />
            <ActionsheetContent className="max-h-[90vh] min-h-[90vh] overflow-hidden text-black text-xl">
                <ActionsheetDragIndicatorWrapper>
                    <ActionsheetDragIndicator />
                </ActionsheetDragIndicatorWrapper>
                <VStack className=" w-full">
                    <HStack
                        className="py-2 border-b border-border-100 bg-background-0 items-center justify-between"
                        space="md"
                    >
                        <HStack className="items-center" space="xl">
                            <Icon onPress={onClose} as={ChevronLeftIcon} size="xl" className="text-slate-900" />
                            {title && <Text className="text-slate-900 bold" size="xl">{t(title)}</Text>
                            }
                        </HStack>
                        {isShowReset && <Text onPress={() => {
                            onReset(); onClose();
                        }}>{t("lottery.reset")}</Text>
                        }
                    </HStack>
                </VStack>
                {/* Nội dung có thể cuộn */}
                <ScrollView className="flex-1 w-full py-3">
                    <VStack className='gap-3'>
                        {children}
                    </VStack>
                </ScrollView>

                {/* Nút ở dưới cùng */}
                <View className="w-full py-4 border-t border-gray-300">
                    <Button onPress={titleBottom ? onConfirm : onClose} className="w-full">
                        <ButtonText>{t(titleBottom ?? 'lottery.close')}</ButtonText>
                    </Button>
                </View>
            </ActionsheetContent>
        </Actionsheet>
    );
};


export default CommonActionSheet;

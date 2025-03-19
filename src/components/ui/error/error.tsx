import React, { useState } from 'react';
import { View, Text, Button, ButtonText, VStack, Icon, Center, SearchIcon } from '@common-ui';
import { ImageIcon } from 'lucide-react-native';

const Refresh = ({ onPress }: { onPress: () => void }) => {
    const [hasError, setHasError] = useState(true); // Giả lập lỗi


    return (
        <VStack className='gap-2 m-5'>
            {hasError ? (
                <Center className='gap-3'>
                    <Text className='text-lg text-gray-600'>
                        {/* Việt hóa/Anh hóa */}
                        {hasError
                            ? "Dữ liệu tải không thành công. Vui lòng thử lại."
                            : "Data loaded successfully!"}
                    </Text>
                    <Button
                        className='w-full'
                        action="secondary"
                        variant="outline"
                        onPress={onPress}
                    >
                        <ButtonText>Làm mới</ButtonText>
                    </Button>
                </Center>
            ) : (
                <Text className='text-xl font-medium text-gray-100'>Dữ liệu đã tải thành công!</Text>
            )}
        </VStack>
    );
};


export default Refresh;

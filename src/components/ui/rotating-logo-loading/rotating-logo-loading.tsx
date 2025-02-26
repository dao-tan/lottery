import { t } from 'i18next';
import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet } from 'react-native';
import { Text, VStack } from '@common-ui'
const RotatingLogoLoading = ({ size = 70, speed = 2500 }) => {
    // Tạo Animated.Value để theo dõi giá trị quay
    const rotateValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Định nghĩa animation quay liên tục
        const animation = Animated.loop(
            Animated.timing(rotateValue, {
                toValue: 1,          // Quay từ 0 đến 1
                duration: speed,     // Thời gian quay hết vòng (ms)
                useNativeDriver: true,
            })
        );

        // Bắt đầu animation
        animation.start();

        // Dọn dẹp khi component unmount
        return () => animation.stop();
    }, [rotateValue, speed]);

    // Nội suy giá trị để chuyển đổi từ 0 -> 1 thành '0deg' -> '360deg'
    const rotateInterpolation = rotateValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <VStack className='items-center'>
            <Animated.View style={[styles.container, { width: size, height: size, transform: [{ rotate: rotateInterpolation }] }]}>
                <Image source={require("@/assets/images/logo-xoso.png")} style={[styles.logo, { width: size, height: size }]} resizeMode="contain" />

            </Animated.View>
            <Text className='font-bold text-typography-900 text-sm'>
                {t('lottery.loading')}...
            </Text>
        </VStack>

    );
};

const styles = StyleSheet.create({
    container: {
        // Có thể thêm các style container khác nếu cần
    },
    logo: {
        width: '100%',
        height: '100%',
    },
});

export { RotatingLogoLoading };

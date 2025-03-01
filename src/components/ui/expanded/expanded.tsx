import React, { useState, useRef } from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";

const ExpandableComponent = ({ title, children }) => {
    const [expanded, setExpanded] = useState(false);
    const animation = useRef(new Animated.Value(0)).current;

    const toggleExpand = () => {
        Animated.timing(animation, {
            toValue: expanded ? 0 : 1,
            duration: 300,
            useNativeDriver: false,
        }).start();
        setExpanded(!expanded);
    };

    const heightInterpolation = animation.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 100], // Thay đổi chiều cao theo nội dung
    });

    return (
        <View className="h-full" style={{ borderWidth: 1, borderColor: "#ccc", margin: 10, borderRadius: 8 }}>
            <TouchableOpacity onPress={toggleExpand} style={{ padding: 10, backgroundColor: "#64748B" }}>
                <Text style={{ color: "white", fontWeight: "bold" }}>{title}</Text>
            </TouchableOpacity>

            <Animated.View style={{ height: heightInterpolation, overflow: "hidden", padding: 10 }}>
                {children}
            </Animated.View>
        </View>
    );
};
export { ExpandableComponent };

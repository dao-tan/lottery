import React, { useState } from "react";
import { View, Text, Button, Alert } from "react-native";
import { NetworkInfo } from "react-native-network-info";
import { PermissionsAndroid, Platform } from "react-native";

const allowedMacs = ["00:1A:2B:3C:4D:5E", "F0:9F:C2:12:34:56"];

export default function AttendanceScreen() {
    const [bssid, setBssid] = useState(null);
    const [status, setStatus] = useState("");

    const requestPermission = async () => {
        if (Platform.OS === "android") {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
            );
            return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
        return true;
    };

    const checkWifi = async () => {
        const hasPermission = await requestPermission();
        if (!hasPermission) {
            Alert.alert("Lỗi", "Cần cấp quyền vị trí để kiểm tra Wi-Fi");
            return;
        }

        try {
            const currentBssid = await NetworkInfo.getBSSID();
            setBssid(currentBssid);
            Alert.alert(currentBssid);
            if (currentBssid && allowedMacs.map(m => m.toLowerCase()).includes(currentBssid.toLowerCase())) {
                setStatus("✅ Điểm danh thành công");
            } else {
                setStatus("❌ Không đúng mạng Wi-Fi cho phép");
            }
        } catch (err) {
            console.error(err);
            Alert.alert("Lỗi", err.message);
        }
    };

    return (
        <View className="flex-1 items-center justify-center p-4">
            <Text className="text-xl font-bold mb-4">Điểm danh qua Wi-Fi</Text>

            <Button title="Kiểm tra Wi-Fi" onPress={checkWifi} />

            {bssid && (
                <Text className="mt-4 text-gray-700">BSSID: {bssid}</Text>
            )}

            {status && (
                <Text className="mt-2 text-lg font-semibold">{status}</Text>
            )}
        </View>
    );
}

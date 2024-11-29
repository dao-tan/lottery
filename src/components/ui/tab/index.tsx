// import React, { useState } from "react";
// import { View, Text, Pressable, StyleSheet } from "react-native";
// import { VStack } from "../vstack";
// type AuthLayoutProps = {
//     children: React.ReactNode;
// };

// const TopTextTabs = (props: AuthLayoutProps) => {
//     const [activeTab, setActiveTab] = useState("Featured");

//     const tabs = ["Featured", "Popular"];

//     return (
//         <View style={styles.container}>
//             {tabs.map((tab) => (
//                 <Pressable
//                     key={tab}
//                     onPress={() => setActiveTab(tab)}
//                     style={styles.tabButton}
//                 >
//                     <Text
//                         style={[
//                             styles.tabText,
//                             activeTab === tab && styles.activeTabText,
//                         ]}
//                     >
//                         {tab}
//                     </Text>
//                     {activeTab === tab && <View style={styles.underline} />}
//                 </Pressable>
//             ))}
//             <VStack className="md:items-center md:justify-center flex-1 w-full  p-5 md:gap-10 gap-16 md:m-auto md:w-1/2 h-full">
//                 {props.children}
//             </VStack>
//         </View>
//     );
// };

// export default TopTextTabs;

// const styles = StyleSheet.create({
//     container: {
//         flexDirection: "row",
//         justifyContent: "center",
//         alignItems: "center",
//     },
//     tabButton: {
//         flex: 1,
//         alignItems: "center",
//         paddingVertical: 10,
//     },
//     tabText: {
//         fontSize: 16,
//         color: "#888", // Màu tab không được chọn
//     },
//     activeTabText: {
//         color: "#000", // Màu tab được chọn
//         fontWeight: "bold",
//     },
//     underline: {
//         height: 2,
//         width: 40,
//         backgroundColor: "#000", // Màu của gạch dưới
//         marginTop: 5,
//     },
// });
// import React, { useEffect, useState } from "react";
// import {
//     HStack,
//     Text,
//     Heading,
//     Avatar,
//     VStack,
//     Button,
//     ButtonText,
//     AvatarFallbackText,
//     AvatarImage,
//     Grid,
//     GridItem,
//     AlertDialog,
//     AlertDialogBackdrop,
//     AlertDialogBody,
//     AlertDialogContent,
//     AlertDialogFooter,
//     AlertDialogHeader,
// } from "../../components/ui";
// import {
//     ClipboardCheck,
//     ReceiptText,
//     ClipboardList,
// } from "lucide-react-native";
// import { useUser } from "../../hooks/domain/user/use-user";
// import { t } from "i18next";
// import { useForm } from "react-hook-form";
// import { z } from "zod";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { RootStackParamList } from "../../navigation/types";
// import { StackNavigationProp } from "@react-navigation/stack";
// import { useNavigation } from "@react-navigation/native";
// import { Paths } from "../../navigation/paths";
// import { API_URL } from "../../services/instance";
// import * as Updates from 'expo-updates';

// const HomeScreen = () => {
//     const [isDialogOpen, setIsDialogOpen] = useState(false);
//     const { useGetCurrentUserQuery } = useUser();
//     const { data: userRes, } = useGetCurrentUserQuery();
//     const checkForUpdates = async () => {
//         try {
//             if (!__DEV__) {
//                 const update = await Updates.checkForUpdateAsync();
//                 if (update.isAvailable) {
//                     setIsDialogOpen(true);

//                 } else {
//                     console.log('Ứng dụng chưa có gì mới');
//                 }
//             }
//         } catch (e) {
//             console.error('Error checking for updates:', e);
//         }
//     };

//     useEffect(() => {
//         checkForUpdates();
//     }, []);
//     return (
//         <VStack className="p-4 h-full gap-4">
//             <HStack className="justify-between items-center" >
//                 <HStack space="md">
//                     {/* <Avatar size="md" >
//                         <AvatarFallbackText>{userRes?.fullName}</AvatarFallbackText>
//                         <AvatarImage
//                             source={{
//                                 uri: API_URL! + userRes?.imageUrl,
//                             }}
//                         />
//                     </Avatar> */}

//                     <VStack>
//                         <Text>{userRes?.fullName}</Text>
//                         <Text>{userRes?.email}</Text>
//                     </VStack>
//                 </HStack>
//             </HStack>
//             <AlertDialog isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)} size="md">
//                 <AlertDialogBackdrop />
//                 <AlertDialogContent>
//                     <AlertDialogHeader>
//                         <Heading className="text-typography-950 font-semibold" size="md">
//                             Cập nhật ứng dụng?
//                         </Heading>
//                     </AlertDialogHeader>
//                     <AlertDialogBody className="mt-3 mb-4">
//                         <Text size="sm">
//                             Đã có bản cập nhật mới. Bạn có muốn cập nhật ngay bây giờ không?
//                         </Text>
//                     </AlertDialogBody>
//                     <AlertDialogFooter className="">
//                         <Button
//                             variant="outline"
//                             action="secondary"
//                             onPress={() => setIsDialogOpen(false)}
//                             size="sm"
//                         >
//                             <ButtonText>{t('lottery.cancel')}</ButtonText>
//                         </Button>
//                         <Button size="sm" onPress={async () => {
//                             await Updates.fetchUpdateAsync();
//                             await Updates.reloadAsync();
//                             setIsDialogOpen(false);
//                         }}>
//                             <ButtonText>{t('lottery.update')}</ButtonText>
//                         </Button>
//                     </AlertDialogFooter>
//                 </AlertDialogContent>
//             </AlertDialog>
//         </VStack>
//     )
// }
// export default HomeScreen;

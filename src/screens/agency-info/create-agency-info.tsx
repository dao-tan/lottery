import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    Box,
    Button,
    ButtonText,
    ChevronLeftIcon,
    HStack,
    Icon,
    Image,
    ImageBackground,
    LinkIcon,
    Pressable,
    ScrollView,
    Text,
    Textarea,
    TextareaInput,
    View,
    VStack
} from "../../components/ui";

import { useAddress } from "@/src/hooks/domain/address/use-address";
import { zodResolver } from "@hookform/resolvers/zod";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Keyboard, RefreshControl } from "react-native";
import { z } from "zod";
import CmFormInput from "../../components/ui/cm-input/cm-form-input";
import CustomAlertDialog from "../../components/ui/custom_dialog/custom_dialog";
import Refresh from "../../components/ui/error/error";
import MobileHeader from "../../components/ui/header/header";
import { AgencyReq } from "../../hooks/domain/agency/types";
import { useAgency } from "../../hooks/domain/agency/use-agency";
import { Paths } from "../../navigation/paths";
import { Actions, RootStackParamList } from "../../navigation/types";
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

// import { compressImage } from "./compress-file";
import { useUploadFile } from "@/src/hooks/domain/upload/use-upload";
import { API_URL } from "@/src/services/instance";
import { CameraIcon, Plus, PlusIcon, TrashIcon, Upload } from 'lucide-react-native';
import { ImageIcon } from 'lucide-react-native';
import { set } from "lodash";
import { isUndefinedOrWhiteSpace } from "@/src/common/util/util";
const CreateAgencyInfoScreen = ({ route }: { route: RouteProp<RootStackParamList, Paths.CreateAgencyInfoScreen> }) => {
    const action = route.params.action;
    const parentId = route.params.parentId;
    const agencyId = route.params.id;
    const Tab = createMaterialTopTabNavigator();
    const agencyReqSchema: z.ZodType<AgencyReq> = z.object({
        businessAgencyId: z.string().min(1, t("lottery.required"),),
        idCardNumber: z.string().min(1, t("lottery.required"),),
        name: z.string().min(1, t("lottery.required"),),
        taxCode: z.string(),
        phoneNumber: z.string(),
        email: z.string(),
        description: z.string(),
        criminalRecords: z.string(),
        provinceCityId: z.string().min(1, t("lottery.required"),),
        districtId: z.string(),
        wardsId: z.string(),
        street: z.string(),
        address: z.string(),
        agencyLevel: z.number(),
        imageUrl: z.string(),
        isUsed: z.boolean(),
        parentId: z.string(),
        shortName: z.string(),
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDialogOpenError, setIsDialogOpenError] = useState(false);
    const [isDialogOpenUserNotExistAgency, setIsDialogOpenUserNotExistAgency] = useState(false);
    const [agencyReq, setAgencyReq] = useState<AgencyReq>({
        businessAgencyId: "",
        idCardNumber: "",
        name: "",
        taxCode: undefined,
        phoneNumber: undefined,
        email: undefined,
        description: undefined,
        criminalRecords: undefined,
        provinceCityId: '',
        districtId: undefined,
        wardsId: undefined,
        street: undefined,
        address: undefined,
        agencyLevel: 0,
        imageUrl: undefined,
        isUsed: true,
        parentId: parentId,
        shortName: undefined,
    });


    const { control, handleSubmit, setValue, formState: { errors }, reset } = useForm<AgencyReqSchema>({
        resolver: zodResolver(agencyReqSchema),
        defaultValues: {
            isUsed: true,
        },
    });
    type AgencyReqSchema = z.infer<typeof agencyReqSchema>;

    const { useCreateAgencyMutation, useUpdateAgencyMutation, useGetCurrentUserAgencyQuery, useGetAgencyByIdQuery } = useAgency();
    const { useGetProvinceCitiesQuery, useGetDistrictsQuery, useGetWardsQuery } = useAddress();
    const { useUploadFileCreateMutation } = useUploadFile();

    const [districtName, setDistrictName] = useState<string>('');
    const [provinceCityName, setProvinceCityName] = useState<string>('');
    const [wardsName, setWardName] = useState<string>('');
    const [image, setImage] = useState<string[]>([]);
    const [fileList, setFileList] = useState<Array<{ uid: string, url: string, name: string, size: number, status: string }>>([]);

    const { data: provinceCities, refetch: getProvinceCities } = useGetProvinceCitiesQuery();
    const { data: districts, refetch: getDistricts } = useGetDistrictsQuery(agencyReq.provinceCityId);
    const { data: wards, refetch: getWards } = useGetWardsQuery(agencyReq.districtId ?? '');
    const { data: res, isLoading: isDetailLoading, isSuccess: isDetailSuccess, isError: isDetailError, refetch: getDetail } =
        action === Actions.Edit ? useGetAgencyByIdQuery(agencyId ?? '') : { data: null, };
    const { mutateAsync: createAgencyAsync, isSuccess: isCreateSuccess } = useCreateAgencyMutation();
    const { mutateAsync: updateAgencyAsync, isSuccess: isUpdateSuccess } = useUpdateAgencyMutation();
    const { mutateAsync: uploadDocument, isSuccess: isUploadSuccess, } = useUploadFileCreateMutation();
    useEffect(() => {
        if (agencyReq.provinceCityId) {
            getProvinceCities();
            getDistricts();
        }
        if (agencyReq.districtId) {
            getWards();
        }
    }, [agencyReq.provinceCityId, agencyReq.districtId])
    useEffect(() => {
        let newAddress = undefined;
        if (provinceCityName.length > 0) {
            newAddress = provinceCityName + ', '
        }
        if (districtName.length > 0) {
            newAddress = provinceCityName + ', ' + districtName + ', '
        }

        if (wardsName.length > 0) {
            newAddress = provinceCityName + ', ' + districtName + ', ' + wardsName + ', '
        }

        if (agencyReq.street) {
            newAddress = provinceCityName + ', ' + districtName + ', ' + wardsName + ', ' + agencyReq.street
        }
        if (newAddress)
            setAgencyReq((prev) => ({ ...prev, address: newAddress }));

    }, [agencyReq.provinceCityId, agencyReq.wardsId, agencyReq.districtId, agencyReq.street])

    const onSubmit = async () => {
        agencyReq.criminalRecords = JSON.stringify(fileList);
        if (action == Actions.New) {
            if (isUndefinedOrWhiteSpace(agencyReq.businessAgencyId) || isUndefinedOrWhiteSpace(agencyReq.name) || isUndefinedOrWhiteSpace(agencyReq.idCardNumber) || isUndefinedOrWhiteSpace(agencyReq.provinceCityId)) { alert(t('lottery.pleaseEnterFullRequired')); return; }
            setIsLoading(true);
            try {
                await createAgencyAsync({ body: agencyReq }).finally(() => {
                    setIsLoading(false);
                    setIsDialogOpen(true);
                    reset();
                })
            } catch (error) {
                setIsDialogOpenError(true);
                setIsLoading(false);
            }
        }
        if (action == Actions.Edit) {
            setIsLoading(true);
            if (!agencyReq.businessAgencyId || !agencyReq.name || !agencyReq.idCardNumber || !agencyReq.provinceCityId) { alert(t('lottery.pleaseEnterFullRequired')); return; }
            setIsLoading(true);
            try {
                await updateAgencyAsync({ id: agencyReq.businessAgencyId!, body: agencyReq }).finally(() => {
                    setIsLoading(false);
                })
                setIsDialogOpen(true);
            } catch (error) {
                setIsLoading(false);
                setIsDialogOpenError(true);
            }
        }

    };
    const [refreshing, setRefreshing] = useState(false);
    const [showUploadImage, setShowUploadImage] = useState(false)
    const [showUploadFile, setShowUploadFile] = useState(false)
    const handleClose = () => {
        setShowUploadImage(false);
        setIsDialogOpenError(false);
        setIsDialogOpenUserNotExistAgency(false);
    }
    const handleKeyPress = () => {
        Keyboard.dismiss();
        handleSubmit(onSubmit)();
    };
    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        navigation.goBack();
    }

    useEffect(() => {
        if (isDetailSuccess && res && action == Actions.Edit) {
            reset({
                businessAgencyId: res.businessAgencyId,
                idCardNumber: res.idCardNumber,
                name: res.name,
                taxCode: res.taxCode,
                phoneNumber: res.phoneNumber,
                email: res.email,
                description: res.description,
                criminalRecords: res.criminalRecords,
                provinceCityId: res.provinceCityId,
                districtId: res.districtId,
                wardsId: res.wardsId,
                street: res.street,
                address: res.address,
                imageUrl: res.imageUrl,
                isUsed: res.isUsed,
                shortName: res.shortName,
            });
            setAgencyReq({
                businessAgencyId: res.businessAgencyId,
                idCardNumber: res.idCardNumber,
                name: res.name,
                taxCode: res.taxCode,
                phoneNumber: res.phoneNumber,
                email: res.email,
                description: res.description,
                criminalRecords: res.criminalRecords,
                parentId: res.parentId,
                provinceCityId: res.provinceCityId,
                districtId: res.districtId,
                wardsId: res.wardsId,
                street: res.street,
                address: res.address,
                imageUrl: res.imageUrl,
                isUsed: res.isUsed,
                shortName: res.shortName,
            });
        }
        setImage([res?.imageUrl ?? '']);
        setProvinceCityName(res?.provinceCityName ?? '');
        setDistrictName(res?.districtName ?? '');
        setWardName(res?.wardsName ?? '');
        setFileList(JSON.parse(res?.criminalRecords ?? '[]'));
    }, [isDetailSuccess]);

    const onRefresh = () => {
        if (getDetail) {
            setRefreshing(true);
            getDetail();
            setRefreshing(false);
        }
    }
    const requestCameraPermissions = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            alert('Camera permissions are required to use this feature.');
            return false;
        }
        return true;
    };
    const pickImage = async () => {
        const hasPermission = await requestCameraPermissions();
        if (!hasPermission) return;
        console.log('aaa');
        let result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
            base64: false,

        });
        if (!result.canceled) {
            const originalUri = result.assets[0];
            // const compressedUri = await compressImage(originalUri.uri, { maxWidth: 800, quality: 0.7 });
            const file = {
                uri: originalUri.uri, // URI từ file nén
                name: originalUri.fileName || '', // Tên file
                type: 'image/jpeg', // MIME type
            };
            var res = await uploadDocument({ body: file });
            setImage([res]);
        }
    };
    const ImageLibrary = async () => {
        const hasPermission = await requestCameraPermissions();
        if (!hasPermission) return;
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.1,
            base64: false,
        });
        if (!result.canceled && result.assets.length > 0) {
            const originalUri = result.assets[0];
            // const compressedUri = await compressImage(originalUri.uri, { maxWidth: 800, quality: 0.7 });
            const file = {
                uri: originalUri, // URI từ file nén
                name: originalUri.fileName || '', // Tên file
                type: 'image/jpeg', // MIME type
            };
            var res = await uploadDocument({ body: file });
            setImage([res]);
        }
    };
    const pickFile = () => {
        DocumentPicker.getDocumentAsync({ type: '*/*' }).then(async (res) => {
            if (res.assets) {
                let filePicked = res.assets[0]
                if (filePicked.size && filePicked.size <= 20 * 1024 * 1024) { // Check if file size is less than or equal to 20MB
                    const file = {
                        uri: filePicked.uri, // URI từ file nén
                        name: filePicked.name || '', // Tên file
                        type: filePicked.mimeType || 'application/octet-stream', // MIME type
                    };
                    var data = await uploadDocument({ body: file })
                    setFileList([...fileList, { uid: data, url: data, name: filePicked.name, size: filePicked.size ?? 0, status: 'done' }]);
                    setShowUploadFile(false);
                } else {
                    alert(t('lottery.fileSizeIsTooLarge'));
                }
            }
        });
    }
    const removeCurrentImage = () => {
        setImage([]);
    }

    useEffect(() => {
        if (image.length > 0) {
            setAgencyReq((prev) => ({ ...prev, imageUrl: image[0] }));
        }
    }, [image]);
    const removeFile = (uid: string) => {
        setFileList(prevFileList => prevFileList.filter(file => file.uid !== uid));
    };
    return (
        <View className="h-full w-full bg-background-0">
            <Box className="md:hidden">
                <MobileHeader title={action == Actions.Edit ? agencyReq.name : t('lottery.addAgency')} />
            </Box>
            <Tab.Navigator
                screenOptions={{
                    tabBarActiveTintColor: '#2563eb',
                    tabBarInactiveTintColor: 'gray',
                    tabBarIndicatorStyle: { backgroundColor: '#2563eb' },
                    tabBarLabelStyle: { fontSize: 14 },
                    tabBarStyle: { backgroundColor: '#f8f8f8' },
                }}
            >
                <Tab.Screen
                    name={t('lottery.general')}
                    children={() => (
                        <VStack className="bg-background-0 flex-1">
                            {isDetailLoading ? <ActivityIndicator className="items-center" size="small" /> : (isDetailError && getDetail) ? <Refresh onPress={getDetail} /> : (
                                <ScrollView showsVerticalScrollIndicator={false}
                                    refreshControl={
                                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                    }
                                    contentContainerStyle={{
                                        paddingBottom: 160,
                                        flexGrow: 1,
                                    }}>
                                    <VStack className="gap-3 p-4 w-full">
                                        <VStack >
                                            <Text
                                                className="text-lg text-black font-medium">
                                                {t('lottery.image')}
                                            </Text>
                                            <HStack>
                                                {
                                                    (image.length != 0 && image[0] != '') && (
                                                        <>
                                                            <Image
                                                                className="w-40 h-40 object-contain"
                                                                size="xl"
                                                                source={{
                                                                    uri: API_URL! + image[0],
                                                                }}
                                                                alt="image"
                                                            />
                                                            <Pressable onPress={() => removeCurrentImage()}>
                                                                <Box className="w-40 h-40 bg-slate-100 items-center top-0 left-0 justify-center">
                                                                    <Icon as={TrashIcon} className="text-slate-500" />
                                                                </Box>
                                                            </Pressable>
                                                        </>
                                                    )
                                                }
                                                {
                                                    (image.length == 0 || image[0] == '') && < Pressable onPress={() => setShowUploadImage(true)}>
                                                        <Box className="w-40 h-40 bg-slate-100 items-center top-0 left-0 justify-center">
                                                            <Icon as={PlusIcon} className="text-slate-500" />
                                                        </Box>
                                                    </Pressable>
                                                }
                                            </HStack>
                                            <AddImage
                                                showUploadImage={showUploadImage}
                                                setShowActionSheet={setShowUploadImage}
                                                pickImage={pickImage}
                                                ImageLibrary={ImageLibrary}
                                            />
                                        </VStack>

                                        <CmFormInput
                                            className="w-full"
                                            name="businessAgencyId"
                                            control={control}
                                            isRequired={true}
                                            label="lottery.agencyCode"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading || action == Actions.Edit}
                                            validationSchema={agencyReqSchema}
                                            onInputChange={function (value: string): void {
                                                agencyReq.businessAgencyId = value.trim()
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="name"
                                            isRequired={true}
                                            control={control}
                                            label="lottery.agencyName"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading}
                                            validationSchema={agencyReqSchema}
                                            onInputChange={function (value: string): void {
                                                agencyReq.name = value.trim()
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="idCardNumber"
                                            isRequired={true}
                                            control={control}
                                            label="lottery.citizenNumber"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading}
                                            validationSchema={agencyReqSchema}
                                            onInputChange={function (value: string): void {
                                                agencyReq.idCardNumber = value.trim()
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="taxCode"
                                            control={control}
                                            label="lottery.faxNumber"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading}
                                            validationSchema={agencyReqSchema}
                                            onInputChange={function (value: string): void {
                                                agencyReq.taxCode = value.trim()
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="phoneNumber"
                                            control={control}
                                            label="lottery.phoneNumber"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading}
                                            validationSchema={agencyReqSchema}
                                            onInputChange={function (value: string): void {
                                                agencyReq.phoneNumber = value.trim()
                                            }}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="email"
                                            control={control}
                                            label="lottery.email"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading}
                                            validationSchema={agencyReqSchema}
                                            onInputChange={function (value: string): void {
                                                agencyReq.email = value.trim()
                                            }}
                                        />
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.note')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput defaultValue={agencyReq.description ?? ''}
                                                onChangeText={(value) => {
                                                    agencyReq.description = value;
                                                }}
                                            />
                                        </Textarea>
                                        <VStack className="gap-3">
                                            <HStack className=" flex justify-between">
                                                <Text
                                                    className="text-lg text-black font-medium max-w-screen-50 "
                                                >
                                                    {t('lottery.legalDocument')}
                                                </Text>
                                                <Pressable onPress={() => setShowUploadFile(true)}>
                                                    <HStack className="border border-slate-100 justify-between items-center rounded-md p-2 bg-slate-50">
                                                        <Icon as={Plus} className=" flex justify-between items-center" />
                                                    </HStack>
                                                </Pressable>
                                            </HStack>
                                            <VStack className="flex gap-3">

                                                {Array.isArray(fileList) && fileList.length > 0 ? (
                                                    fileList.map((element, index) => (
                                                        <HStack key={index} className="justify-between w-full">
                                                            <Text className="">
                                                                {element.name}
                                                            </Text>
                                                            <Pressable onPress={() => { removeFile(element.uid) }} className="bg-slate-50 p-2 rounded-md">
                                                                <Icon as={TrashIcon} className="text-red-500" />
                                                            </Pressable>
                                                        </HStack>

                                                    ))
                                                ) : null}
                                                <UploadFile
                                                    showUploadFile={showUploadFile}
                                                    setShowActionSheet={setShowUploadFile}
                                                    pickFile={pickFile}
                                                />
                                            </VStack>
                                        </VStack>
                                    </VStack>

                                </ScrollView>)}
                        </VStack>
                    )}
                />
                <Tab.Screen
                    name={t('lottery.address')}
                    children={() => (
                        <VStack className="bg-background-0 flex-1">
                            {isDetailLoading ? <ActivityIndicator className="items-center" size="small" /> : (isDetailError && getDetail) ? <Refresh onPress={getDetail} /> : (
                                <ScrollView showsVerticalScrollIndicator={false}
                                    refreshControl={
                                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                                    }
                                    contentContainerStyle={{
                                        paddingBottom: 160,
                                        flexGrow: 1,
                                    }}>
                                    <VStack className="gap-3 p-4 w-full">
                                        <CmFormInput
                                            className="w-full"
                                            name="provinceCityId"
                                            control={control}
                                            isRequired={true}
                                            label="lottery.province"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            type="select"
                                            validationSchema={agencyReqSchema}
                                            onInputChange={(value: string) => {
                                                setAgencyReq((prev) => ({ ...prev, provinceCityId: value.trim() }));
                                                const selectedProvince = provinceCities?.find((item) => item.provinceCityId == value.trim());
                                                setProvinceCityName(selectedProvince ? selectedProvince.name : '');
                                            }}
                                            options={provinceCities ? provinceCities.map((item) => {
                                                return {
                                                    value: item.provinceCityId,
                                                    label: item.name
                                                }
                                            }
                                            ) : []}
                                        />
                                        < CmFormInput
                                            className="w-full"
                                            name="districtId"
                                            control={control}
                                            label="lottery.district"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading}
                                            validationSchema={agencyReqSchema}
                                            type="select"
                                            onInputChange={
                                                function (value: string): void {
                                                    setAgencyReq((prev) => ({ ...prev, districtId: value.trim() }));
                                                    const selectedDistrict = districts?.find((item) => item.districtId == value.trim());
                                                    setDistrictName(selectedDistrict?.name ?? '');
                                                }
                                            }
                                            options={districts ? districts.map((item) => {
                                                return {
                                                    value: item.districtId,
                                                    label: item.name
                                                }
                                            }
                                            ) : []}
                                        />

                                        <CmFormInput
                                            className="w-full"
                                            name="wardsId"
                                            control={control}
                                            label="lottery.wards"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading}
                                            type="select"
                                            validationSchema={agencyReqSchema}
                                            onInputChange={function (value: string): void {
                                                setAgencyReq((prev) => ({ ...prev, wardsId: value.trim() }));
                                                const selectedWard = wards?.find((item) => item.wardId == value.trim());
                                                setWardName(selectedWard ? selectedWard.name : '');
                                            }}
                                            options={wards?.map((item) => {
                                                return {
                                                    value: item.wardId,
                                                    label: item.name
                                                }
                                            }
                                            )}
                                        />
                                        <CmFormInput
                                            className="w-full"
                                            name="street"
                                            control={control}
                                            label="lottery.street"
                                            handleKeyPress={handleKeyPress}
                                            errors={errors}
                                            isReadOnly={isLoading}
                                            validationSchema={agencyReqSchema}
                                            onInputChange={function (value: string): void {
                                                setAgencyReq((prev) => ({ ...prev, street: value.trim() }));
                                            }}
                                        />
                                        <Text className="text-lg text-black font-medium">
                                            {t('lottery.address')}
                                        </Text>
                                        <Textarea size="lg" isReadOnly={isLoading}>
                                            <TextareaInput
                                                defaultValue={agencyReq.address}
                                                onChangeText={(value) => {
                                                    agencyReq.address = value;
                                                }}
                                            />
                                        </Textarea>
                                    </VStack>
                                </ScrollView>)}
                        </VStack>
                    )}
                />
            </Tab.Navigator>
            {
                !isDetailLoading ? <Button
                    className="m-3 bg-blue-600"
                    size="md"
                    variant="solid"
                    onPress={onSubmit}
                    disabled={isLoading}
                >
                    {!isLoading ? <ButtonText>{t('lottery.save')}</ButtonText> : <ActivityIndicator className="items-center" size="small" />}
                </Button> : null
            }

            <CustomAlertDialog
                isOpen={isDialogOpen}
                onClose={handleCloseDialog}
                title={t('lottery.savedSuccessfully')}
                description={t('lottery.dataSuccessfully')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
            <CustomAlertDialog
                isOpen={isDialogOpenError}
                onClose={handleClose}
                title={t('lottery.idExit')}
                description={t('lottery.ticketRewardedOrderIdAlreadyInSystem')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
            <CustomAlertDialog
                isOpen={isDialogOpenUserNotExistAgency}
                onClose={handleClose}
                title={t('lottery.userIsNotInTheAgent')}
                description={t('lottery.uerCurrentlyLoggedInIsNotInTheAgent')}
                cancelText={t('lottery.close')}
                onCancel={() => handleClose}
            />
        </View >
    );
};
const AddImage = ({ showUploadImage,
    setShowActionSheet,
    pickImage,
    ImageLibrary
}: {
    showUploadImage: boolean,
    setShowActionSheet: (boolean: boolean) => void
    pickImage: () => void,
    ImageLibrary: () => void
}) => {
    return (
        <Actionsheet isOpen={showUploadImage} onClose={() => setShowActionSheet(false)}>
            <ActionsheetBackdrop />
            <ActionsheetContent className="min-h-[50%] max-h-[50%] ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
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
                            {t('lottery.document')}
                        </Text>
                        <Box className="p-2" />
                    </HStack>
                </Box>
                <HStack
                    className="justify-end gap-5 pt-5"
                >

                    <Pressable onPress={pickImage}>
                        <Box className="bg-slate-100 p-3">
                            <Icon as={CameraIcon} className="text-slate-500" />
                        </Box>
                    </Pressable>

                    <Pressable onPress={ImageLibrary}>
                        <Box
                            className="bg-slate-100 p-3"
                        >
                            <Icon as={ImageIcon} className="text-slate-500" />

                        </Box>
                    </Pressable>
                </HStack>
            </ActionsheetContent>
        </Actionsheet>
    )
}
const UploadFile = (
    {
        showUploadFile,
        setShowActionSheet,
        pickFile,
    }: {
        showUploadFile: boolean,
        setShowActionSheet: (boolean: boolean) => void,
        pickFile: () => void,
    }
) => {
    return (
        <Actionsheet isOpen={showUploadFile} onClose={() => setShowActionSheet(false)}>
            <ActionsheetBackdrop />
            <ActionsheetContent className="min-h-[50%] max-h-[50%] ios:pb-20 android:pb-10" style={{ maxHeight: '90%', borderRadius: 12 }}>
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
                            {t('lottery.document')}
                        </Text>
                        <Box className="p-2" />
                    </HStack>
                </Box>
                <HStack
                    className="justify-end gap-5 pt-5"
                >

                    <Pressable onPress={pickFile}>
                        <Box className="bg-slate-100 p-3">
                            <Icon as={PlusIcon} className="text-slate-500" />
                        </Box>
                    </Pressable>

                </HStack>
            </ActionsheetContent>
        </Actionsheet>
    )
}
export { CreateAgencyInfoScreen };


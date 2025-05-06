import {
  HStack,
  Text,
  Heading,
  Avatar,
  VStack,
  Icon,
  Pressable,
  Divider,
  Button,
  ButtonText,
  AvatarFallbackText,
  AvatarImage,
  ScrollView,
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogCloseButton,
  CloseIcon,
  AlertDialogFooter,
  RefreshControl,
} from "@common-ui";
import LogoutAlertDialog from "./logout-alert-dialog";
import { API_URL } from "../../services/instance";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/types";
import { Paths } from "../../navigation/paths";
import React, { useCallback, useState } from "react";
import { UserRes } from "../../hooks/domain/user/types";
import { t } from "i18next";
import { removeItem } from "../../common/local_storage";
import CmScannerQrCode from "../../components/system/scanner/scaner";
import { useMenuPage } from "../../hooks/domain/menu-page/use-menu-page";
import { versionNumber } from "../../common/util/util";

const MobileProfilePage = () => {
  const { useGetMenuPage } = useMenuPage();
  const { data: menuPermissions, refetch: getMenu } = useGetMenuPage();

  const [isScannerOpen, setScannerOpen] = useState(false);
  const [openLogoutAlertDialog, setOpenLogoutAlertDialog] =
    useState(false);
  const [openDeleteAlertDialog, setOpenDeleteAlertDialog] =
    useState(false);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const handleLogout = () => {
    removeItem('tokenUser');
    setOpenLogoutAlertDialog(false);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: Paths.SignIn }],
      })
    );
  };
  const navigateTicketChecking = (id: string) => {
    navigation.navigate(Paths.TicketChecking, { id });
  };
  if (isScannerOpen) {
    return (<CmScannerQrCode isOpen={isScannerOpen} onInputChange={(e) => {
      navigateTicketChecking(e.split('/').pop())
    }} onClose={() => setScannerOpen(false)} />)
  }
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(async () => {
      setRefreshing(false);
      await getMenu();
    }, 2000);
  }, []);
  return (
    <ScrollView refreshControl={
      <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
    }
    >
      <VStack className="p-4" space="lg">
        <Divider className="my-2" />
        <VStack className="w-full items-center">
          <LogoutButton
            openLogoutAlertDialog={openLogoutAlertDialog}
            setOpenLogoutAlertDialog={setOpenLogoutAlertDialog}
          />
          {/* <Button className="w-full m-3 bg-red-500"
            action="secondary"
            onPress={() => {
              setOpenDeleteAlertDialog(true);
            }}
          >
            <ButtonText>{t("lottery.deleteAccount")}</ButtonText>
          </Button> */}
          <Text className="text-red-500 text-md text-center pt-3">
            {t("lottery.version")}: {versionNumber}
          </Text>
        </VStack>
      </VStack>
      <LogoutAlertDialog
        setOpenLogoutAlertDialog={setOpenLogoutAlertDialog}
        openLogoutAlertDialog={openLogoutAlertDialog}
      />
      <AlertDialog closeOnOverlayClick={false} isOpen={openDeleteAlertDialog} onClose={() => setOpenDeleteAlertDialog(false)}>
        <AlertDialogBackdrop />
        <AlertDialogContent className="p-4">
          <AlertDialogHeader>
            <Heading>{t("lottery.doYouWantToDeleteAccount")}</Heading>
            <AlertDialogCloseButton>
              <Icon as={CloseIcon} />
            </AlertDialogCloseButton>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="outline" action="secondary" onPress={() => setOpenDeleteAlertDialog(false)}>
              <ButtonText>{t("lottery.cancel")}</ButtonText>
            </Button>
            <Button action="negative" onPress={handleLogout}>
              <ButtonText className="text-white">{t("lottery.yes")}</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ScrollView>
  );
};

const ProfileCard = ({ userDetailRes }: { userDetailRes: UserRes }) => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const navigationToProfileDetail = () => {
    navigation.navigate(Paths.ProfileDetailScreen, { userDetailRes })
  }
  return (
    <Pressable onPress={navigationToProfileDetail}>
      <HStack className="justify-between items-center" >
        <HStack space="md">

          <Avatar size="md" >
            <AvatarFallbackText>{userDetailRes.fullName}</AvatarFallbackText>
            <AvatarImage
              source={{
                uri: API_URL! + userDetailRes?.imageUrl,
              }}
            />
          </Avatar>

          <VStack>
            <Text>{userDetailRes?.fullName}</Text>
            <Text>Email: {userDetailRes?.email}</Text>
          </VStack>
        </HStack>
      </HStack>
    </Pressable>
  );
};


const LogoutButton = ({ setOpenLogoutAlertDialog }: any) => {
  return (
    <Button className="w-full"
      action="secondary"
      variant="outline"
      onPress={() => {
        setOpenLogoutAlertDialog(true);
      }}
    >
      <ButtonText>{t("lottery.logOut")}</ButtonText>
    </Button>
  );
};
export default MobileProfilePage;

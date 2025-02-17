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
  AlertDialogBody,
  AlertDialogFooter,
  ButtonIcon,
  RefreshControl,
} from "@common-ui";
import {
  Blinds,
  ChevronRight,
  Settings,
  Tablets,
  User,
  MessageCircleQuestionIcon,
  HeadsetIcon,
  QrCodeIcon,
} from "lucide-react-native";
import LogoutAlertDialog from "./logout-alert-dialog";
import { useUser } from "../../hooks/domain/user/use-user";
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

const MobileProfilePage = () => {
  const { useGetMenuPage } = useMenuPage();
  const { data: menuPermissions, refetch: getMenu } = useGetMenuPage();

  const [isScannerOpen, setScannerOpen] = useState(false);
  const [openLogoutAlertDialog, setOpenLogoutAlertDialog] =
    useState(false);
  const [openDeleteAlertDialog, setOpenDeleteAlertDialog] =
    useState(false);
  const { useGetCurrentUserQuery } = useUser();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { data: userRes, error, isLoading } = useGetCurrentUserQuery();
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
        {userRes != null ? <ProfileCard userDetailRes={userRes} /> : null}
        <Divider className="my-2" />
        <LogoutButton
          openLogoutAlertDialog={openLogoutAlertDialog}
          setOpenLogoutAlertDialog={setOpenLogoutAlertDialog}
        />
        <Button
          onPress={() => {
            setOpenDeleteAlertDialog(true);
          }}
        >
          <ButtonText>{t("lottery.deleteAccount")}</ButtonText>
        </Button>
        {/* <Button variant="link" className="w-full border border-primary" onPress={() => setScannerOpen(true)}>
          <ButtonIcon className="mr-2 text-primary" as={QrCodeIcon} />
          <ButtonText className="text-primary">{t('lottery.checkTicket')}</ButtonText>
        </Button> */}

      </VStack>
      <LogoutAlertDialog
        setOpenLogoutAlertDialog={setOpenLogoutAlertDialog}
        openLogoutAlertDialog={openLogoutAlertDialog}
      />
      <AlertDialog isOpen={openDeleteAlertDialog} onClose={() => setOpenDeleteAlertDialog(false)}>
        <AlertDialogBackdrop />
        <AlertDialogContent className="p-4">
          <AlertDialogHeader>
            <Heading>{t("lottery.doYouWantToDeleteAccount")}</Heading>
            <AlertDialogCloseButton>
              <Icon as={CloseIcon} />
            </AlertDialogCloseButton>
          </AlertDialogHeader>
          {/* <AlertDialogBody className="" contentContainerClassName="">
            <Text className="mb-6">{t("lottery.logOutDes")}</Text>
          </AlertDialogBody> */}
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
const PersonalInfoSection = () => {
  return (
    <VStack >
      <HStack className="justify-between">
        <HStack space="md">
          <Icon as={User} />
          <Text>Personal Info</Text>
        </HStack>
        <Pressable>
          <Icon as={ChevronRight} />
        </Pressable>
      </HStack>
      <HStack className="justify-between">
        <HStack space="md">
          <Icon as={Settings} />
          <Text>Account</Text>
        </HStack>
        <Pressable>
          <Icon as={ChevronRight} />
        </Pressable>
      </HStack>
    </VStack>
  );
};

const HostingSection = () => {
  return (
    <VStack space="lg">
      <Heading className="mb-1">Hosting</Heading>
      <HStack className="justify-between">
        <HStack space="md">
          <Icon as={Blinds} />
          <Text>Host a home</Text>
        </HStack>
        <Pressable>
          <Icon as={ChevronRight} />
        </Pressable>
      </HStack>
      <HStack className="justify-between">
        <HStack space="md">
          <Icon as={Tablets} />
          <Text>Host an experience</Text>
        </HStack>
        <Pressable>
          <Icon as={ChevronRight} />
        </Pressable>
      </HStack>
    </VStack>
  );
};

const SupportSection = () => {
  return (
    <VStack space="lg">
      <Heading className="mb-1">Support</Heading>
      <HStack className="justify-between">
        <HStack space="md">
          <Icon as={MessageCircleQuestionIcon} />
          <Text>Get Help</Text>
        </HStack>
        <Pressable>
          <Icon as={ChevronRight} />
        </Pressable>
      </HStack>
      <HStack className="justify-between">
        <HStack space="md">
          <Icon as={HeadsetIcon} />
          <Text>Contact Support</Text>
        </HStack>
        <Pressable>
          <Icon as={ChevronRight} />
        </Pressable>
      </HStack>
    </VStack>
  );
};

const LogoutButton = ({ setOpenLogoutAlertDialog }: any) => {
  return (
    <Button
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

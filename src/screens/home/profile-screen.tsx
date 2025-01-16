import {
  HStack,
  Text,
  Heading,
  Avatar,
  VStack,
  Link,
  Icon,
  Pressable,
  Divider,
  Button,
  ButtonText,
  AvatarFallbackText,
  AvatarImage,
  LinkText,
  ScrollView,
  Box,
} from "../../components/ui";
import {
  Blinds,
  ChevronRight,
  Settings,
  Tablets,
  User,
  MessageCircleQuestionIcon,
  HeadsetIcon,
} from "lucide-react-native";
import LogoutAlertDialog from "./logout-alert-dialog";
import { useUser } from "../../hooks/domain/user/use-user";
import { API_URL } from "../../services/instance";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/types";
import { Paths } from "../../navigation/paths";
import { ActivityIndicator } from "react-native";
import React from "react";
import { UserRes } from "../../hooks/domain/user/types";
import { t } from "i18next";

const MobileProfilePage = () => {
  const [openLogoutAlertDialog, setOpenLogoutAlertDialog] =
    React.useState(false);
  const { useGetCurrentUserQuery } = useUser();

  const { data: userRes, error, isLoading } = useGetCurrentUserQuery();
  // if (isLoading) {
  //   return <ActivityIndicator className="items-center" size="small" />
  // }
  return (
    <ScrollView
    //  style={{ display: isActive ? "flex" : "none" }}
    >
      <VStack className="p-4" space="lg">
        <Heading className="mb-1">{t("lottery.profile")}</Heading>

        {userRes != null ? <ProfileCard userDetailRes={userRes} /> : null}
        <Divider className="my-2" />
        {/* <HostingSection />
        <Divider className="my-2" />
        <SupportSection />
        <Divider className="my-2" /> */}
        <LogoutButton
          openLogoutAlertDialog={openLogoutAlertDialog}
          setOpenLogoutAlertDialog={setOpenLogoutAlertDialog}
        />
      </VStack>
      <LogoutAlertDialog
        setOpenLogoutAlertDialog={setOpenLogoutAlertDialog}
        openLogoutAlertDialog={openLogoutAlertDialog}
      />
    </ScrollView>
  );
};

const ProfileCard = ({ userDetailRes }: { userDetailRes: UserRes }) => {
  console.log('saa' + userDetailRes?.fullName);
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

import {
  Text,
  Heading,
  Icon,
  Button,
  CloseIcon,
  ButtonText,
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogCloseButton,
  AlertDialogBody,
  AlertDialogFooter,
} from "../../components/ui";
import { removeItem } from "../../common/local_storage";
import { Paths } from "../../navigation/paths";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/types";
import React from "react";
import { t } from "i18next";

const LogoutAlertDialog = ({
  openLogoutAlertDialog,
  setOpenLogoutAlertDialog,
}: any) => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const handleClose = () => {
    removeItem('tokenUser');
    setOpenLogoutAlertDialog(false);
  };
  const handleLogout = () => {
    removeItem('tokenUser');
    setOpenLogoutAlertDialog(false);
    // navigation.navigate(Paths.SignIn);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: Paths.SignIn }],
      })
    );
  };
  return (
    <AlertDialog isOpen={openLogoutAlertDialog} onClose={handleClose}>
      <AlertDialogBackdrop />
      <AlertDialogContent className="p-4">
        <AlertDialogHeader>
          <Heading>{t("lottery.logOut")}</Heading>
          <AlertDialogCloseButton>
            <Icon as={CloseIcon} />
          </AlertDialogCloseButton>
        </AlertDialogHeader>
        <AlertDialogBody className="" contentContainerClassName="">
          <Text className="mb-6">{t("lottery.logOutDes")}</Text>
        </AlertDialogBody>
        <AlertDialogFooter>
          <Button variant="outline" action="secondary" onPress={handleClose}>
            <ButtonText>{t("lottery.cancel")}</ButtonText>
          </Button>
          <Button action="negative" onPress={handleLogout}>
            <ButtonText className="text-white">{t("lottery.logOut")}</ButtonText>
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default LogoutAlertDialog;

import { Moon, Sun } from 'lucide-react-native';
import React, { useContext } from 'react';

import { ThemeContext } from '../../App';
import { Fab, FabIcon } from '../../components/ui';

const MobileModeChangeButton = () => {
  const { colorMode, toggleColorMode } = useContext(ThemeContext);
  return (
    <Fab onPress={toggleColorMode} className="md:hidden bottom-4 right-4">
      <FabIcon
        as={colorMode === 'light' ? Moon : Sun}
        className="fill-typography-50"
      />
    </Fab>
  );
};

export default MobileModeChangeButton;

import React from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicatorWrapper, ActionsheetDragIndicator } from '@common-ui';

const CommonActionSheet = ({ isOpen, onClose, children }) => {
    return (
        <Actionsheet isOpen={isOpen} onClose={onClose}>
            <ActionsheetBackdrop />
            <ActionsheetContent className="w-full ios:pb-20 android:pb-10">
                <ActionsheetDragIndicatorWrapper>
                    <ActionsheetDragIndicator />
                </ActionsheetDragIndicatorWrapper>
                {children}
            </ActionsheetContent>
        </Actionsheet>
    );
};

export { CommonActionSheet };

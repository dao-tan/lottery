import React from 'react';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicatorWrapper, ActionsheetDragIndicator } from '@common-ui';

const CommonActionSheet = ({ isOpen, onClose, children }) => {
    return (
        <Actionsheet isOpen={isOpen} onClose={onClose}>
            <ActionsheetBackdrop />
            <ActionsheetContent className="max-h-[90vh] min-h-[90vh] overflow-y-auto text-black text-xl">
                <ActionsheetDragIndicatorWrapper>
                    <ActionsheetDragIndicator />
                </ActionsheetDragIndicatorWrapper>
                {children}
            </ActionsheetContent>
        </Actionsheet>
    );
};

export { CommonActionSheet };

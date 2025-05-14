import React from 'react';
import SegmentedControl from '@react-native-segmented-control/segmented-control';

const CustomSegmentedControl = ({ style, values, selectedIndex, onChange, }: { style?, values: string[], selectedIndex, onChange: (index: number) => void }) => {
    return (
        <SegmentedControl
            style={{
                height: 40,
                margin: 5,

                borderRadius: 8,
                ...style, // Allow overriding default styles
            }}
            backgroundColor="#E5E7EB"
            tintColor="#0093D8"
            activeFontStyle={{ color: "#fff" }}
            fontStyle={{ color: "#000000" }}
            values={values}
            selectedIndex={selectedIndex}
            onChange={(event) => {
                onChange(event.nativeEvent.selectedSegmentIndex);
            }}
        />
    );
};

export default CustomSegmentedControl;
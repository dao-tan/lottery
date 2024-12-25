import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useAccessControl } from '../../../hooks/domain/access-control/use-access-control';

const AccessControl = ({ accessId, children, url }: { accessId: string, children: React.ReactNode, url: string }) => {
    const [hasAccess, setHasAccess] = useState(false);
    const { getUiAuthorityQuery } = useAccessControl(); // Custom hook to get access control data
    const { data: accessData } = getUiAuthorityQuery(url);

    useEffect(() => {
        if (accessData && accessData[accessId]) {
            console.log(accessData);

            setHasAccess(true);
        } else {
            setHasAccess(false);
        }
    }, [accessData, accessId]);

    if (!hasAccess) {
        return null;
    }

    return <View>{children}</View>;
};

export default AccessControl;
import {
    IonContent,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonMenu,
    IonMenuToggle,
    IonNote,
} from '@ionic/react';
import { useEffect, useState } from 'react';

import { Link, useLocation } from 'react-router-dom';
interface LoaderProps {
    active: boolean;
}

const Loader: React.FC<LoaderProps> = ({ active }) => {
    const [loading, setLoading] = useState(active);
    useEffect(() => {
        setLoading(active)
    }, [active])
    return (
        <>
            {loading == true &&
                <div className="loader-items margin-y-20">
                    <div className="lds-spinner">
                        <div />
                        <div />
                        <div />
                        <div />
                        <div />
                        <div />
                        <div />
                        <div />
                        <div />
                        <div />
                        <div />
                        <div />
                    </div>
                </div>
            }
        </>
    );
};

export default Loader;

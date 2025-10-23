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
interface NameProps {
    value: string;
}

const UserName: React.FC<NameProps> = ({ value }) => {
    const [name, setName] = useState(value);
    const [classname, setClassname] = useState('img-avatar');

    useEffect(() => {
        setName(value);
    }, [value]);

    return (
        <Link to={"/user/" + name}>
            { name }
        </Link >
    );
};


export default UserName;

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
interface AvatarProps {
    image: string;
    newClassname?: string;
    height?: number;
    width?: number;
}

const Avatar: React.FC<AvatarProps> = ({ image, newClassname, height, width }) => {
    const [avatar, setAvatar] = useState(image);
    const [classname, setClassname] = useState('img-avatar');

    useEffect(() => {
        setAvatar(image);
    }, [image]);

    useEffect(() => {
        if (newClassname) {
            setClassname(newClassname);
        }
    }, [newClassname]);

    const style = {
        width: width ? `${width}px` : undefined,
        height: height ? `${height}px` : undefined,
    };

    const imageUrl = avatar
        ? import.meta.env.VITE_REACT_APP_USER_URL + avatar
        : '/images/produtor.png';

    return (
        <picture>
            <source srcSet={imageUrl} type="image/webp" />
            <img className={classname} src={imageUrl} alt="" style={style} />
        </picture>
    );
};


export default Avatar;

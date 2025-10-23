import React, { useState, useEffect } from 'react';
import {
    IonButtons, IonContent, IonHeader, IonMenuButton, IonPage, IonTitle, IonToolbar, useIonViewDidEnter,
    useIonViewDidLeave,
    useIonViewWillEnter,
    useIonViewWillLeave,
    Gesture,
    GestureDetail,
    IonAvatar,
    IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle,
    IonCol, IonGrid, IonRow, IonRange, IonLabel,
    IonButton,
    useIonRouter
} from '@ionic/react';
import { useHistory, useParams } from 'react-router';
import { RangeValue } from '@ionic/core';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/avatar/Avatar';
var scene;
const Profile: React.FC = () => {
    const router = useIonRouter();
    const [scale, setScale] = useState<number>(1);
    const { name } = useParams<{ name: string; }>();
    const { user, isAuthenticated, logout } = useAuth();
    const history = useHistory();
    useEffect(() => {
        // AdMob.initialize('ca-app-pub-4140624637451558~8480629474');
        // loadInterstitialVideo()
        // showInterstitialVideo();
        // setTimeout(() => {
        //     loadInterstitialVideo()
        //     showInterstitialVideo();
        // }, 600000);
        document.getElementById('loaderPage').style.display = 'none';
    }, []);


    const handleLogout = async (postId: number, page: number) => {
        logout();
        history.push("/")
    };


    return (
        <>
            <div className="space-sticky" />
            <section className="un-intro-card">
                <div className="un-cc-description">
                    <div className="">
                        <div className="d-flex flex-column align-items-center my-3">
                            <div
                                className="position-relative rounded-circle p-1"
                                style={{
                                    width: 116,
                                    height: 116,
                                    background:
                                        'radial-gradient(circle at 30% 30%, rgba(255,0,132,.18), transparent 60%), linear-gradient(135deg,#f58529,#dd2a7b,#8134af,#515bd4)',
                                    cursor: 'pointer',
                                }}
                            >
                                <div
                                    className="bg-white rounded-circle w-100 h-100 d-flex align-items-center justify-content-center overflow-hidden"
                                    style={{ border: '4px solid #fff' }}
                                >
                                    {user?.user?.image ? (
                                        <img
                                            src={import.meta.env.VITE_REACT_APP_USER_URL + user?.user?.image}
                                            alt="Avatar"
                                            className="w-100 h-100"
                                            style={{ objectFit: 'cover' }}
                                        />
                                    ) : (
                                        <div
                                            className="d-flex align-items-center justify-content-center"
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                background: '#e9eef5',
                                                color: '#556',
                                                fontWeight: 700,
                                                letterSpacing: 1,
                                                fontSize: 24,
                                            }}
                                        >
                                            {(user?.user?.name || 'Usuário')
                                                .split(' ')
                                                .slice(0, 2)
                                                .map((s) => s.charAt(0).toUpperCase())
                                                .join('')}
                                        </div>
                                    )}
                                </div>

                                {/* bolinha da câmera */}
                                <div
                                    className="position-absolute d-flex align-items-center justify-content-center rounded-circle bg-primary text-white"
                                    style={{
                                        width: 36,
                                        height: 36,
                                        right: -6,
                                        bottom: -6,
                                        border: '3px solid #fff',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.16)',
                                        pointerEvents: 'none',
                                    }}
                                >
                                    <i className="ri-camera-line"></i>
                                </div>
                            </div>


                        </div>
                    </div>
                    <div className="text-content">
                        <h2>Bem vindo, {user?.user?.name}.</h2>
                        <p>
                            Altere suas configurações.
                        </p>
                    </div>
                </div>
            </section>
            <section className="un-navMenu-default with-visit">
                <ul className="nav flex-column">
                    <li className="nav-item">
                        <a className="nav-link" href="component-header.html">
                            <div className="item-content-link">
                                <div className="icon bg-pink-1 color-pink">
                                    <i className="fas fa-user" />
                                </div>
                                <h3 className="link-title">Editar Perfil</h3>
                            </div>
                            <div className="other-cc">
                                <span className="badge-text" />
                                <div className="icon-arrow">
                                    <i className="ri-arrow-drop-right-line" />
                                </div>
                            </div>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link" href="component-header.html">
                            <div className="item-content-link">
                                <div className="icon bg-blue-1 color-blue">
                                    <i className="fas fa-image" />
                                </div>
                                <h3 className="link-title">Minhas Postagens</h3>
                            </div>
                            <div className="other-cc">
                                <span className="badge-text" />
                                <div className="icon-arrow">
                                    <i className="ri-arrow-drop-right-line" />
                                </div>
                            </div>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link" href="#">
                            <div className="item-content-link">
                                <div className="icon bg-red-1 color-red">
                                    <i className="fas fa-trash" />
                                </div>
                                <h3 className="link-title">Excluir Conta</h3>
                            </div>
                            <div className="other-cc">
                                <span className="badge-text" />
                                <div className="icon-arrow">
                                    <i className="ri-arrow-drop-right-line" />
                                </div>
                            </div>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a className="nav-link" href="#" onClick={handleLogout}>
                            <div className="item-content-link">
                                <div className="icon bg-dark-1 color-dark">
                                    <i className="fas fa-xmark" />
                                </div>
                                <h3 className="link-title">Sair da Conta</h3>
                            </div>
                            <div className="other-cc">
                                <span className="badge-text" />
                                <div className="icon-arrow">
                                    <i className="ri-arrow-drop-right-line text-dark" />
                                </div>
                            </div>
                        </a>
                    </li>
                </ul>
            </section>


        </>
    );
};

export default Profile;

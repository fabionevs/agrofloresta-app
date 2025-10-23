import React, { useState, useEffect } from 'react';
import {
    IonApp, IonRouterOutlet, IonSplitPane, setupIonicReact, useIonViewDidEnter,
    useIonViewDidLeave,
    useIonViewWillEnter,
    useIonViewWillLeave,
    IonContent,
    IonAlert,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Link, Redirect, Route } from 'react-router-dom';
import { App as CapacitorApp } from '@capacitor/app';

import Menu from './components/Menu';
import MenuStatic from './components/MenuStatic';
import Home from './pages/Home';
import Post from './pages/post/Index';
import Apario from './pages/apiaries/Index';
import Iscas from './pages/iscas/Index';
import Profile from './pages/profile/Index';
import Explore from './pages/Explore';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import './theme/variables.css'

setupIonicReact();

import { AuthProvider, useAuth } from './context/AuthContext';
import { ModalProvider } from './context/ModalContext';
import Header from './components/Header';
import { AdMob } from '@capacitor-community/admob';
import { Preferences } from '@capacitor/preferences';
import VerifyEmail from './pages/auth/VerifyEmail';
import Auth from './services/Auth';


function PrivateRoute({ ...rest }) {
    return (
        <>
            <IonRouterOutlet className="safe-area" id="main" style={{ overflow: 'auto' }}>
                <>
                    <Route path="/" exact={true}>
                        <Home />
                    </Route>
                    <Route path="/search" exact={true}>
                        <Explore />
                    </Route>
                    <Route path="/post">
                        <Post />
                    </Route>
                    <Route path="/apiaries">
                        <Apario />
                    </Route>
                    <Route path="/iscas">
                        <Iscas />
                    </Route>
                    <Route path="/login" exact={true}>
                        <Login />
                    </Route>
                    <Route path="/signup" exact={true}>
                        <Signup />
                    </Route>
                    <Route path="/profile" exact={true}>
                        <Profile />
                    </Route>
                    <Route exact={true} path="/verify-email">
                        <VerifyEmail />
                    </Route>
                </>
            </IonRouterOutlet>
        </>
    );
}
const App: React.FC = () => {

    const COOLDOWN_MS = 10 * 60 * 1000; // 20 minutos
    const LAST_SHOWN_KEY = 'ad_last_shown';
    const adRoutes = ['/login', '/iscas/create'];


    const [updateAlert, setUpdateAlert] = useState(false);

    const canShowAd = async () => {
        const { value } = await Preferences.get({ key: LAST_SHOWN_KEY });
        const last = value ? parseInt(value, 10) : 0;
        return Date.now() - last >= COOLDOWN_MS;
    };

    const markShown = () =>
        Preferences.set({ key: LAST_SHOWN_KEY, value: String(Date.now()) });

    const showInterstitial = async () => {
        await AdMob.prepareInterstitial({
            adId: 'ca-app-pub-4140624637451558/3120878894', // ID de teste do Google
            isTesting: false
        });
        await AdMob.showInterstitial();
    };

    const checkAppVersion = async () => {
        const appVersion = await Auth.checkAppVersion();
        console.log(appVersion);
        if (import.meta.env.VITE_REACT_APP_VERSION !== appVersion.version) {
            setUpdateAlert(true);
        }
    };

    const runAd = async () => {
        if (await canShowAd()) {
            try {
                await showInterstitial();
            } finally {
                await markShown();
            }
        }
    };

    useEffect(() => {
        AdMob.initialize();
        checkAppVersion();

        // Tenta mostrar quando volta do background (respeitando cooldown)
        const sub = CapacitorApp.addListener('appStateChange', async ({ isActive }) => {
            if (!isActive) return;
            checkAppVersion();
            runAd();
        });

        return () => {
            sub.then(h => h.remove()); // addListener retorna uma Promise
        };
    }, []);

    useEffect(() => {
        if (!adRoutes.includes(location.pathname)) {
            return null;
        }
        runAd();
    }, [location.pathname]);

    return (
        <>
            <section className="loader-page" id="loaderPage">
                <div className="spinner_flash" />
            </section>
            <IonReactRouter>
                <AuthProvider>
                    <Header />
                    <div
                        className="modal transition-bottom screenFull defaultModal mdlladd__rate fade"
                        id="mdllUploadItem"
                        tabIndex={-1}
                        aria-labelledby="exampleModalLabel"
                        aria-hidden="true"
                    >
                        <div className="modal-dialog">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h1 className="title-modal">Upload Item</h1>
                                    <button
                                        type="button"
                                        className="btn btnClose"
                                        data-bs-dismiss="modal"
                                        aria-label="Close"
                                    >
                                        <i className="ri-close-fill" />
                                    </button>
                                </div>
                                <div className="modal-body">
                                    <div className="content-upload-item text-center">
                                        <p>
                                            Crie uma postagem ou cadastre uma ísca no seu banco de Iscas.
                                        </p>
                                        <div className="grid_buttonUpload">
                                            <Link to="/post/create" className="btn btn-create bg-warning text-white margin-b-20" aria-label="btnNavigation">
                                                Criar Post
                                            </Link>
                                            <Link to="/iscas/create" className="btn btn-create bg-white border border-solid border-snow text-dark" aria-label="btnNavigation">
                                                Cadastrar Ísca
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer border-0">
                                    <div className="env-pb" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <IonAlert
                        isOpen={updateAlert}
                        onDidDismiss={() => {
                            window.open("https://play.google.com/store/apps/details?id=io.agrofloresta.app", "_blank")
                        }}
                        header="Aviso"
                        subHeader="Atualização necessária."
                        message="O seu aplicativo está desatualizado, clique em atualizar."
                        buttons={['Atualizar']}
                    />

                    <ModalProvider>
                        <Menu />
                        <IonSplitPane contentId="main">
                            <PrivateRoute />
                        </IonSplitPane>
                    </ModalProvider>
                    <MenuStatic />
                </AuthProvider>
            </IonReactRouter >

            <script defer src="/assets/vendors/zuck_stories/zuck.min.js"></script>
            <script defer src="/assets/vendors/smoothscroll/smoothscroll.min.js"></script>
            <script defer src="/assets/vendors/swiper/swiper-bundle.min.js"></script>
            <script defer src="/assets/vendors/nouislider/nouislider.min.js"></script>
            <script defer src="/assets/vendors/nouislider/wNumb.min.js"></script>
            <script defer src="/assets/vendors/nouislider/rangeSlider.js"></script>
            <script defer src="/assets/js/custom.js"></script>
            <script defer src="/assets/js/pwa-services.js"></script>
        </>
    );
};

export default App;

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
import { useParams } from 'react-router';
import { RangeValue } from '@ionic/core';
import ExploreContainer from '../components/ExploreContainer';
import './Home.css';
import { AdMob, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';
import { BaitsService, Isca } from '../../services/BaitsService';
import { tempoDecorrido } from '../../utils/DateUtils'
import { Link } from 'react-router-dom';
import MultiMarkerMap from '../../components/map/MultiMarkerMap';

const List: React.FC = () => {
    const router = useIonRouter();
    const [baits, setBaits] = useState<Isca[]>([]);
    const [scale, setScale] = useState<number>(1);
    const { name } = useParams<{ name: string; }>();
    useEffect(() => {
        async function fetchData() {
            const data = await BaitsService.listBaits();
            setBaits(data);
        }
        fetchData();
    }, []);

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


    return (
        <>
            <div className="space-sticky" />
            <section className="margin-t-15 unList-bestSeller mb-5">
                {/* un-title-default */}
                <div className="un-title-default">
                    <div className="text">
                        <h2>Minhas Iscas/Caixas</h2>
                        <p>Aqui você monitora suas Iscas e caixas.</p>
                    </div>
                </div>
                <div className="content-list-sellers">
                    <Link to="/iscas/create" className="btn btn-md-arrow bg-primary text-white w-100">
                        <p>Cadastrar Nova Ísca</p>
                        <div className="ico">
                            <i className="fas fa-plus"></i>
                        </div>
                    </Link>
                    <ul className="nav flex-column pt-3">
                        <MultiMarkerMap baits={baits} show={true} />
                        {baits.map((bait) => (
                            <li className="nav-item">
                                <div className="nav-link item-user-seller">
                                    <Link to={'/iscas/show/' + bait.id} className="item-user-img visited">
                                        <picture style={{ paddingRight: '10px' }}>
                                            <source srcSet={'/images/marker.webp'} type="image/webp" />
                                            <img className="" style={{ width: '40px', height: '40px' }} src={'/images/marker.webp'} alt="" />
                                        </picture>
                                        <div className="txt-user">
                                            <h5>
                                                {bait.name}
                                            </h5>
                                            <p>
                                                {tempoDecorrido(bait.created_at)}
                                            </p>
                                        </div>
                                    </Link>
                                    <div className="other-option">
                                        <Link to={'/iscas/show/' + bait.id} className="item-user-img visited">
                                            <button type="button" className="btn btn-box-check">
                                                <div className="icon-box">
                                                    <i className="fas fa-eye" />
                                                </div>
                                            </button>
                                        </Link>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

        </>
    );
};

export default List;

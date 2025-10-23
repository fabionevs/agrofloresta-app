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
    useIonRouter,
    IonAlert
} from '@ionic/react';
import { useParams } from 'react-router';
import { RangeValue } from '@ionic/core';
import ExploreContainer from '../../components/ExploreContainer';
import './Home.css';
import { BaitsService, Isca } from '../../services/BaitsService';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { saveFileLocally, getFileUrl, getFileBase64 } from '../../utils/files';
import { tempoDecorrido } from '../../utils/DateUtils'
import LeafletMap from '../../components/map/LeafletMap';

var scene;
const Home: React.FC = () => {
    const router = useIonRouter();
    const { id } = useParams<{ id: string }>();
    const [scale, setScale] = useState<number>(1);
    const [bait, setBait] = useState<Isca | null>(null);
    const [fileUris, setFileUris] = useState<string[]>([]);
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

    useEffect(() => {
        const carregar = async () => {
            const result = await BaitsService.getBaitById(Number(id));
            console.log(result)
            setBait(result ?? null);
        };
        carregar();
    }, []);

    useEffect(() => {
        const carregarFile = async () => {
            if (!bait?.files) return;
            const uris = await Promise.all(
                bait.files.map(file => getFileUrl(file.path))
            );
            console.log(uris)
            setFileUris(uris);
        };
        carregarFile();
    }, [bait]);

    const excluirIsca = async () => {
        const result = await BaitsService.deleteBait(Number(id));
        router.push('/iscas');
    };

    return (
        <>
            <div className="space-sticky" />
            <section className="un-details-blog mb-5">
                <div className="body">
                    <div className="title-blog">
                        <h2>{bait?.name}</h2>
                        <div className="others">
                            <div className="time">
                                <i className="ri-time-line" />
                                <span>{tempoDecorrido(bait?.created_at)}</span>
                            </div>
                            {/* <div className="views">
                                <i className="ri-eye-line" />
                                <span>{bait?.relatos?.length} relatos</span>
                            </div> */}
                        </div>
                    </div>
                    <div className="description">
                        <p>
                            {bait?.description}
                        </p>
                    </div>
                    <div className="text mt-3">
                        <h2>Localização</h2>
                        <p>Você se encontra no marcador vermelho. Movimente-se até encontrar sua ísca.</p>
                    </div>
                    <LeafletMap
                        initialLat={bait?.latitude}
                        initialLng={bait?.longitude}
                        draggable={false}
                        watchPosition={false}
                        show={true}
                    />
                </div>
                <div className="un-navMenu-default without-visit py-3 bg-white">
                    <ul className="nav flex-column">
                        <li className="nav-item">
                            <a className="nav-link visited" href="#" id="present-alert">
                                <div className="item-content-link">
                                    <div className="icon bg-red-1 color-red">
                                        <i className="fas fa-x" />
                                    </div>
                                    <h3 className="link-title">Excluir Ísca</h3>
                                </div>
                                <div className="other-cc">
                                    <div className="icon-arrow">
                                        <i className="ri-arrow-drop-right-line" />
                                    </div>
                                </div>
                            </a>
                        </li>
                    </ul>
                </div>

                <div className="head">
                    <div className="cover_img">
                        <Swiper
                            spaceBetween={20}
                            slidesPerView={1}
                            pagination={{ clickable: true }}
                            onClick={() => console.log('abrir modal ou ação')}
                            modules={[Pagination, Autoplay]}

                        >
                            {bait?.files?.map((file, i) => {
                                const isImage = ['jpeg', 'jpg', 'png', 'webp'].includes(file.format.toLowerCase());
                                const isVideo = ['mp4', 'webm'].includes(file.format.toLowerCase());
                                const uri = fileUris[i];
                                return (
                                    <SwiperSlide key={i}>
                                        {isImage && (
                                            <img
                                                src={uri}
                                                alt={`file-${i}`}
                                                style={{ objectFit: 'cover', maxHeight: '500px', width: '100%' }}
                                            />
                                        )}

                                        {isVideo && (
                                            <video
                                                width="100%"
                                                loop
                                                autoPlay
                                                muted
                                                controls
                                                style={{ objectFit: 'cover', maxHeight: '500px', width: '100%' }}
                                            >
                                                <source src={uri} type={`video/${file.format}`} />
                                            </video>
                                        )}
                                    </SwiperSlide>
                                );
                            })}
                        </Swiper>
                    </div>
                </div>
            </section>
            <IonAlert
                header="Tem certeza que deseja excluir a ísca?"
                trigger="present-alert"
                buttons={[
                    {
                        text: 'Cancel',
                        role: 'cancel',
                        handler: () => {
                        },
                    },
                    {
                        text: 'OK',
                        role: 'confirm',
                        handler: () => {
                            excluirIsca();
                        },
                    },
                ]}
                onDidDismiss={({ detail }) => console.log(`Dismissed with role: ${detail.role}`)}
            ></IonAlert>
        </>
    );
};

export default Home;

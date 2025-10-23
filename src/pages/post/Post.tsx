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
import ExploreContainer from '../../components/ExploreContainer';
import './Home.css';
import { Link } from 'react-router-dom';
var scene;
const Home: React.FC = () => {
    const router = useIonRouter();
    const [scale, setScale] = useState<number>(1);
    const { name } = useParams<{ name: string; }>();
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
            <header className="default heade-sticky">
                <div className="un-title-page go-back">
                    <Link to="/" className="icon">
                        <i className="ri-arrow-drop-left-line" />
                    </Link>
                    <h1>Criar Postagem</h1>
                </div>
            </header>
            <section className="un-details-blog">
                <div className="head">
                    <div className="cover_img">
                        <picture>
                            <source srcSet="images/other/24.webp" type="image/webp" />
                            <img src="images/other/24.jpg" alt="" />
                        </picture>
                        <video width="100%" autoPlay muted loop>
                            <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4" />
                            Your browser does not support HTML video.
                        </video>
                        <div className="btn-xs-size bg-dark text-white rounded-pill position-absolute start-0 top-0 m-3">
                            Digital Art
                        </div>
                    </div>
                </div>
                <div className="body">
                    <div className="title-blog">
                        <div className="others">
                            <div className="time">
                                <i className="ri-time-line" />
                                <span>2 hour ago</span>
                            </div>
                            <div className="views">
                                <i className="ri-eye-line" />
                                <span>295 views</span>
                            </div>
                        </div>
                        <h2>The King of Crunk Lil Jon drops NFTs on Unic.</h2>
                    </div>
                    <div className="description">
                        <p>
                            Grammy Award-winning producer, DJ, and TV star Lil Jon is bringing
                            something innovative to the NFT game.
                        </p>
                        <p>The four categories of available NFT’s include;</p>
                        <p>
                            <span className="weight-500 text-dark">Signature Ad-libs:</span> Two
                            unique audio collections of Lil Jon’s famous ad-libs, 15 of each
                            individually numbered NFT issued.
                        </p>
                        <p>
                            <span className="weight-500 text-dark">Famous Catch-phrases:</span>{" "}
                            Includes video of Lil Jon’s signature catch-phrases: YEAHH!!! WHAT!?
                            OKAYYY!!!
                        </p>
                        <p>
                            For the last decade, the words “YEAHH,” “OKAYYY,” and “WHAT!?” have been
                            synonymous with Lil Jon.
                        </p>
                    </div>
                    <div className="bok-next-prev margin-t-40 margin-b-40">
                        <a href="page-news-details.html" className="prev">
                            <span>Prev post</span>
                            <div className="icon">
                                <i className="ri-arrow-left-line" />
                            </div>
                        </a>
                        <a href="page-news-details.html" className="next">
                            <div className="icon">
                                <i className="ri-arrow-right-line" />
                            </div>
                            <span>Next Post</span>
                        </a>
                    </div>
                </div>
                <div className="footer">
                    <div className="un-title-default px-0 margin-b-20">
                        <div className="text">
                            <h2>Other similar posts</h2>
                        </div>
                        <div className="un-block-right">
                            <a
                                href="page-news-list.html"
                                className="icon-back"
                                aria-label="iconBtn"
                            >
                                <i className="ri-arrow-drop-right-line" />
                            </a>
                        </div>
                    </div>
                    <ul className="nav flex-column">
                        <article className="nav-item item-blog-list">
                            <a className="nav-link" href="page-news-details.html">
                                <div className="image-blog">
                                    <picture>
                                        <source srcSet="images/other/31.webp" type="image/webp" />
                                        <img src="images/other/31.jpg" alt="" />
                                    </picture>
                                    <div className="text-blog">
                                        <h2>Four Signs a Person Is Secretly Unhappy with Their Life</h2>
                                        <div className="others">
                                            <div className="time">
                                                <i className="ri-time-line" />
                                                <span>2 hour ago</span>
                                            </div>
                                            <div className="views">
                                                <i className="ri-eye-line" />
                                                <span>295 views</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </a>
                        </article>
                        <article className="nav-item item-blog-list">
                            <a className="nav-link" href="page-news-details.html">
                                <div className="image-blog">
                                    <picture>
                                        <source srcSet="images/other/32.webp" type="image/webp" />
                                        <img src="images/other/32.jpg" alt="" />
                                    </picture>
                                    <div className="text-blog">
                                        <h2>The biggest drop in Times Square since New Years Eve</h2>
                                        <div className="others">
                                            <div className="time">
                                                <i className="ri-time-line" />
                                                <span>2 hour ago</span>
                                            </div>
                                            <div className="views">
                                                <i className="ri-eye-line" />
                                                <span>295 views</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </a>
                        </article>
                        <article className="nav-item item-blog-list">
                            <a className="nav-link" href="page-news-details.html">
                                <div className="image-blog">
                                    <picture>
                                        <source srcSet="images/other/40.webp" type="image/webp" />
                                        <img src="images/other/40.jpg" alt="" />
                                    </picture>
                                    <div className="text-blog">
                                        <h2>Save Thousands Of Lives Through This NFT</h2>
                                        <div className="others">
                                            <div className="time">
                                                <i className="ri-time-line" />
                                                <span>2 hour ago</span>
                                            </div>
                                            <div className="views">
                                                <i className="ri-eye-line" />
                                                <span>295 views</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </a>
                        </article>
                    </ul>
                </div>
            </section>

        </>
    );
};

export default Home;

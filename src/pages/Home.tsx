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
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import Post from '../services/Post';
import { BaitsService } from '../services/BaitsService';
import ListPostCard from '../components/post/ListPostCard';

const Home: React.FC = () => {
    const router = useIonRouter();
    const [scale, setScale] = useState<number>(1);
    const { name } = useParams<{ name: string; }>();
    const [loading, setLoading] = useState(false);
    const [baits, setBaits] = useState(0);
    const [posts, setPosts] = useState<any[]>([]);

    useEffect(() => {
        document.getElementById('loaderPage').style.display = 'none';
        getCountBaits();
        getPosts()
    }, []);



    const getCountBaits = async () => {
        const count = await BaitsService.countBaits();
        setBaits(count);
    };

    const getPosts = async () => {
        try {
            setLoading(true)
            const response = await Post.searchLastFivePostsByCategories();
            setPosts(response)
            setLoading(false)
        } catch (error) {
            setLoading(false)
            console.error('Erro ao carregar post:', error);
        }
    };

    return (
        <>
            <div className="space-sticky" />
            <section className="margin-t-15 unList-bestSeller">
                {/* un-title-default */}
                <div className="un-title-default">
                    <div className="text">
                        <h2>Bem vindo</h2>
                        <p>Abelhas APP o maior portal de troca de conhecimento sobre abelhas do mundo.</p>
                    </div>
                </div>
                <div className="content-list-sellers">
                    <ul className="nav row" style={{ paddingLeft: 0 }}>
                        <li className="nav-item  col-6">
                            <div className="nav-link item-user-seller">
                                <Link to="/iscas" className="item-user-img visited">

                                    <picture style={{ paddingRight: '10px' }}>
                                        <source srcSet="https://cdn3.iconfinder.com/data/icons/farming-gardening-2/512/bee_nest-bee-farming-nature-128.png" type="image/webp" />
                                        <img className="" style={{ width: '40px', height: '40px' }} src="https://cdn3.iconfinder.com/data/icons/farming-gardening-2/512/bee_nest-bee-farming-nature-128.png" alt="" />
                                    </picture>
                                    <div className="txt-user">
                                        <h5>
                                            Verificar Minhas Iscas
                                        </h5>
                                        <p>
                                            {baits} Iscas
                                        </p>
                                    </div>
                                </Link>
                            </div>
                        </li>
                        <li className="nav-item col-6">
                            <div className="nav-link item-user-seller">
                                <Link to="/search" className="item-user-img visited">
                                    <picture style={{ paddingRight: '10px' }}>
                                        <source srcSet="https://cdn4.iconfinder.com/data/icons/spring-flat/58/003_-_Bee-512.png" type="image/webp" />
                                        <img className="" style={{ width: '40px', height: '40px' }} src="https://cdn4.iconfinder.com/data/icons/spring-flat/58/003_-_Bee-512.png" alt="" />
                                    </picture>
                                    <div className="txt-user">
                                        <h5>
                                            Explore postagens
                                        </h5>
                                        <p>
                                            curta e comente
                                        </p>
                                    </div>
                                </Link>
                            </div>
                        </li>
                        <li className="nav-item col-6">
                            <div className="nav-link item-user-seller">
                                <Link to="/apiaries" className="item-user-img visited">
                                    <picture style={{ paddingRight: '10px' }}>
                                        <source srcSet='/images/produtor.png' type="image/webp" />
                                        <img className="" style={{ width: '40px', height: '40px' }} src='/images/produtor.png' alt="" />
                                    </picture>
                                    <div className="txt-user">
                                        <h5>
                                            Produtores de Mel
                                        </h5>
                                        <p>
                                            encontre na sua região
                                        </p>
                                    </div>
                                </Link>
                            </div>
                        </li>
                        <li className="nav-item col-6">
                            <div className="nav-link item-user-seller">
                                <Link to="/post/create" className="item-user-img visited">
                                    <picture style={{ paddingRight: '10px' }}>
                                        <source srcSet='/images/hexagon.png' type="image/webp" />
                                        <img className="" style={{ width: '40px', height: '40px' }} src='/images/hexagon.png' alt="" />
                                    </picture>
                                    <div className="txt-user">
                                        <h5>
                                            Criar Postagem
                                        </h5>
                                        <p>
                                            conteúdos ou dúvidas
                                        </p>
                                    </div>
                                </Link>
                            </div>
                        </li>
                        {/*
                        <li className="nav-item col-6">
                            <div className="nav-link item-user-seller">
                                <a href="page-creator-profile.html" className="item-user-img visited">
                                    <picture style={{ paddingRight: '10px' }}>
                                        <source srcSet="https://cdn3.iconfinder.com/data/icons/honey-5/500/kom47_6_bee_house_isometric_food_summer-512.png" type="image/webp" />
                                        <img className="" style={{ width: '40px', height: '40px' }} src="https://cdn3.iconfinder.com/data/icons/honey-5/500/kom47_6_bee_house_isometric_food_summer-512.png" alt="" />
                                    </picture>
                                    <div className="txt-user">
                                        <h5>
                                            Apiários e Meliponários
                                        </h5>
                                        <p>
                                            perto de você
                                        </p>
                                    </div>
                                </a>
                            </div>
                        </li>
                        <li className="nav-item col-6">
                            <div className="nav-link item-user-seller">
                                <a href="page-creator-profile.html" className="item-user-img visited">
                                    <picture style={{ paddingRight: '10px' }}>
                                        <source srcSet="https://cdn4.iconfinder.com/data/icons/spring-flat/58/003_-_Bee-512.png" type="image/webp" />
                                        <img className="" style={{ width: '40px', height: '40px' }} src="https://cdn4.iconfinder.com/data/icons/spring-flat/58/003_-_Bee-512.png" alt="" />
                                    </picture>
                                    <div className="txt-user">
                                        <h5>
                                            Mercado do Produtor
                                        </h5>
                                        <p>
                                            Em breve perto de você
                                        </p>
                                    </div>
                                </a>
                            </div>
                        </li>*/}
                    </ul>
                </div>
                <div className="un-title-default">
                    <div className="text">
                        <h2>Últimas Postagens</h2>
                        <hr />
                    </div>
                    <Loader active={loading} />
                </div>
            </section>
            <section className="discover-nft-random" style={{ marginBottom: '100px' }}>
                <div className="content-NFTs-body">
                    <div className='row'>
                        {posts.map((cat: any, index: number) => (
                            <>
                                {cat?.posts?.map((p: any, idx: number) => (
                                    <div className="col-6 mb-3">
                                        <ListPostCard
                                            key={idx}
                                            post={p}
                                            compact
                                        />
                                    </div>
                                ))}
                            </>
                        ))}
                    </div>
                </div>
                {/* lds-spinner */}
                <Loader active={loading} />
            </section>

        </>
    );
};

export default Home;

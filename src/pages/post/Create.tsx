import React, { useState, useEffect, useRef } from 'react';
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
    IonToggle
} from '@ionic/react';
import { useLocation, useParams } from 'react-router';
import { RangeValue } from '@ionic/core';
import './Home.css';
import { Link } from 'react-router-dom';
import Post from '../../services/Post';
import Categories from '../../services/Categories';
import { Geolocation } from '@capacitor/geolocation';

const Home: React.FC = () => {
    const router = useIonRouter();
    const [category, setCategory] = useState<number>(null);
    const [files, setFiles] = useState([] as any);
    const [uploadLoader, setUploadLoader] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState([] as any);
    const textareaRef = useRef(null);
    const [categories, setCategories] = useState([]);
    const [text, setText] = useState(null);
    useEffect(() => {
        // AdMob.initialize('ca-app-pub-4140624637451558~8480629474');
        // loadInterstitialVideo()
        // showInterstitialVideo();
        // setTimeout(() => {
        //     loadInterstitialVideo()
        //     showInterstitialVideo();
        // }, 600000);
        document.getElementById('loaderPage').style.display = 'none';
        const instance = (window as any).bootstrap?.Modal.getInstance(document.getElementById('mdllUploadItem')) ?? (window as any).bootstrap?.Modal.getOrCreateInstance(document.getElementById('mdllUploadItem'));
        instance?.hide();

        getCategories()
    }, []);


    const upload = async (e: any) => {
        let upFiles: any = e.target.files;
        let upFilesResponse: any = uploadedFiles;
        let error = false;
        setUploadLoader(true);
        for (let i = 0; i < upFiles.length; i++) {
            let fileFinal;
            await Post.upload(upFiles[i]).then((response: any) => {
                if (response.success == true) {
                    setUploadLoader(false);
                    setUploadedFiles(prevItems => [...prevItems, response]);
                }
            });
        }
    };

    const handleInput = (e) => {
        const el = textareaRef.current;
        if (el) {
            el.style.height = 'auto'; // reseta
            el.style.height = el.scrollHeight + 'px'; // ajusta
        }
        setText(e.target.value)
    };
    const getLocation = async () => {
        try {
            const coordinates = await Geolocation.getCurrentPosition({
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            });
            return { lat: coordinates.coords.latitude, long: coordinates.coords.longitude }
        } catch (error) {
            console.error('Erro ao pegar localização:', error);
        }
    };

    const sendForm = async () => {
        if (category === null) {
            alert('category null')
            return false;
        }
        if (text === null) {
            alert('text null')
            return false;
        }
        const coord = await getLocation();
        Post.create({
            files: uploadedFiles,
            content: text,
            category_id: category,
            latitude: coord.lat,
            longitude: coord.long
        }).then(
            (value: any) => {
                router.push('/search');
            },
            (error: any) => {
            }
        );
    };

    function getCategories() {
        Categories.list().then(
            (value: any) => {
                setCategories(value)
            },
            (error: any) => {
            }
        );
    }


    return (
        <>
            <div className="space-sticky" />
            <>
                <header className="default heade-sticky">
                    <div className="un-title-page go-back">
                        <Link to="/" className="icon">
                            <i className="ri-arrow-drop-left-line" />
                        </Link>
                        <h1>Criar Postagem</h1>
                    </div>
                </header>
                <div className="space-sticky" />
                <div className='row'>
                    <div className='col-12'>
                        <div className="alert alert-secondary" role="alert">
                            <h3>Atenção</h3>
                            É permitido apenas conteúdos sobre <b>abelhas</b> e todas as postagens são moderadas. Usuários que não seguirem as regras serão banidos. <br /><br />Não é permitido:
                            <ul>
                                <li>Conteúdos que não sejam sobre abelhas</li>
                                <li>Conteúdo impróprio</li>
                                <li>Mal comportamento</li>
                            </ul>
                            É permitido:
                            <ul>
                                <li>Links de notícias</li>
                                <li>Videos do youtube</li>
                            </ul>
                        </div>
                    </div>
                </div>
                <section className="un-create-collectibles">
                    <div className="form-group upload-form">
                        <h2>Midias</h2>
                        <p>Envie os arquivos para criar sua postagem</p>
                        <div className="upload-input-form">
                            <input type="file" onChange={upload} multiple accept="image/*,video/*" />
                            <div className="content-input">
                                <div className="icon">
                                    <i className="ri-upload-cloud-line" />
                                </div>
                                <span>Clique aqui para enviar imagens e videos.</span>
                            </div>
                        </div>
                        <section className="margin-t-12 stories-grid-page">
                            {uploadLoader === true &&
                                <div className="loader-items margin-t-20">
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
                            <div className="display-stories">
                                <div
                                    className="wrapper-stories stories story-preview carousel snapssenger "
                                    id="storiesBox"
                                >
                                    {uploadedFiles.length > 0 && uploadedFiles.map((val: any, i: any) =>
                                        <div
                                            className="story swiper-slide "
                                        >
                                            <a className="item-link" href="">
                                                <span className="item-preview">
                                                    {['jpeg', 'jpg', 'png', 'webp'].includes(val.format) && (
                                                        <img src={import.meta.env.VITE_REACT_APP_UPLOAD_URL + val.token} />
                                                    )}

                                                    {['webm', 'mp4'].includes(val.format) && (
                                                        <video width="100%" loop autoPlay muted>
                                                            <source
                                                                src={import.meta.env.VITE_REACT_APP_UPLOAD_URL + val.token}
                                                                type={`video/${val.format}`}
                                                            />
                                                        </video>
                                                    )}
                                                </span>
                                                <span
                                                    className="info"
                                                    itemProp="author"
                                                    itemType="http://schema.org/Person"
                                                >
                                                    <div className="btn btn-primary btn-sm w-100"><i className="ri-close-circle-line"></i> Excluir</div>
                                                </span>
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>
                    <div className="form-group">
                        <label>
                            Escreva algo:
                        </label>
                        <textarea
                            className="form-control"
                            placeholder='Digite seu texto.'
                            ref={textareaRef}
                            onInput={handleInput}
                            rows={10}
                        />
                    </div>

                </section>
                <section className="un-activity-toggle">
                    <h2>Selecione a Categoria</h2>
                    <p>Selecione a categoria que deseja criar a sua postagem.</p>
                    <nav className="nav flex-column">
                        {categories.map(cat => (
                            <div className="nav-link border-0 px-0 mb-0 pt-1" onClick={(event) => setCategory(cat.id)}>
                                <div className="text">
                                    <h2>{cat.name}</h2>
                                    <p>{cat.description}</p>
                                </div>
                                <label className="switch_toggle toggle_lg">
                                    <input type="checkbox" checked={category === cat.id} />
                                    <span className="handle"></span>
                                </label>
                            </div>
                        ))}
                    </nav>
                </section>
                <div className="space-sticky-footer" />
                <footer className="footer-pages-forms" style={{ position: 'sticky' }}>
                    <div className="content">
                        <Link to="/" className="btn btn-bid-items btn-create bg-white border border-solid border-snow text-dark" style={{ minWidth: '100px' }}>
                            <p style={{ color: '#000' }}>Sair</p>
                            <div className="ico">
                                <i className="ri-arrow-drop-left-line" style={{ color: '#000' }} />
                            </div>
                        </Link>
                        <button onClick={sendForm} className="btn btn-bid-items">
                            <p>Criar Postagem</p>
                            <div className="ico">
                                <i className="ri-arrow-drop-right-line" />
                            </div>
                        </button>
                    </div>
                </footer>
            </>

        </>
    );
};

export default Home;

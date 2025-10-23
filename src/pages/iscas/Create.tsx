import React, { useState, useRef, useEffect } from 'react';
import { useIonRouter } from '@ionic/react';
import { Geolocation } from '@capacitor/geolocation';
import { BaitsService } from '../../services/BaitsService';
import { saveFileLocally, getFileBase64 } from '../../utils/files';
import { Filesystem, Directory } from '@capacitor/filesystem';
import LeafletMap from '../../components/map/LeafletMap';
import { Link } from 'react-router-dom';

const CreateIsca: React.FC = () => {
    const router = useIonRouter();
    const [name, setName] = useState('');
    const [species, setSpecies] = useState('');
    const [description, setDescription] = useState('');
    const [localFiles, setLocalFiles] = useState<{ path: string; format: string }[]>([]);
    const textareaRef = useRef(null);
    const [previews, setPreviews] = useState<{ [path: string]: string }>({});

    const [currentLat, setCurrentLat] = useState<number | null>(null);
    const [currentLng, setCurrentLng] = useState<number | null>(null);

    useEffect(() => {
        document.getElementById('loaderPage')?.style?.setProperty('display', 'none');
        const instance = (window as any).bootstrap?.Modal.getInstance(document.getElementById('mdllUploadItem')) ?? (window as any).bootstrap?.Modal.getOrCreateInstance(document.getElementById('mdllUploadItem'));
        instance?.hide();
    }, []);

    useEffect(() => {
        const loadPreviews = async () => {
            const result: any = {};
            for (const file of localFiles) {
                const base64 = await getFileBase64(file.path);
                result[file.path] = base64;
            }
            setPreviews(result);
        };
        if (localFiles.length > 0) {
            loadPreviews();
        }
    }, [localFiles]);

    const handleInput = (e: any) => {
        const el = textareaRef.current;
        if (el) {
            el.style.height = 'auto';
            el.style.height = el.scrollHeight + 'px';
        }
        setDescription(e.target.value);
    };

    const getLocation = async () => {
        try {
            const coordinates = await Geolocation.getCurrentPosition({ enableHighAccuracy: true });
            return {
                latitude: coordinates.coords.latitude,
                longitude: coordinates.coords.longitude,
            };
        } catch (error) {
            alert('Erro ao obter localização');
            return { latitude: 0, longitude: 0 };
        }
    };

    const uploadFiles = async (e: any) => {
        const files = e.target.files;
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const format = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
            if (localFiles.some(f => f.path.includes(file.name))) continue;

            const saved = await saveFileLocally(file);
            setLocalFiles(prev => [...prev, { ...saved, format }]);
        }
    };

    const saveIsca = async () => {
        if (!name) {
            alert('Informe o nome da isca');
            return;
        }

        try {
            const fallbackCoord = await getLocation();

            const bait = {
                name,
                species,
                description,
                latitude: currentLat ?? fallbackCoord.latitude,
                longitude: currentLng ?? fallbackCoord.longitude,
                created_at: new Date().toISOString(),
                files: localFiles,
                relatos: [],
            };

            const baitId = await BaitsService.insertBait(bait);
            if (!baitId) {
                alert('Erro ao salvar isca!');
                return;
            }

            router.push('/iscas/show/' + baitId);
        } catch (err: any) {
            console.error('❌ Erro no saveIsca:', err.message ?? err);
            alert('Ocorreu um erro ao salvar a isca. Verifique os dados e tente novamente.');
        }
    };

    const removeLocalFile = async (path: string) => {
        try {
            await Filesystem.deleteFile({ path, directory: Directory.Data });
            setLocalFiles(prev => prev.filter(f => f.path !== path));
            setPreviews(prev => {
                const copy = { ...prev };
                delete copy[path];
                return copy;
            });
        } catch (err) {
            console.error('Erro ao excluir arquivo:', err);
            alert('Não foi possível excluir o arquivo.');
        }
    };

    return (
        <>
            <div className="space-sticky" />
            <div className="create-bait">
                <header className="heade-sticky">
                    <div className="un-title-default">
                        <div className="text">
                            <h2>Cadastre Sua Ísca</h2>
                            <p>Cadastre uma nova ísca inserindo suas informações, fotos, vídeos e selecione a localização pelo mapa.</p>
                        </div>
                    </div>
                </header>

                <section className="un-create-collectibles">
                    <div className="form-group">
                        <label>Nome da isca</label>
                        <input className="form-control" placeholder="Ex: Isca da trilha A" onInput={(e) => setName(e.currentTarget.value)} />
                    </div>

                    <div className="form-group">
                        <label>Espécie (opcional)</label>
                        <input className="form-control" placeholder="Ex: Jataí" onInput={(e) => setSpecies(e.currentTarget.value)} />
                    </div>

                    <div className="form-group">
                        <label>Observações</label>
                        <textarea className="form-control" placeholder="Ex: Perto da pedra, sombra constante..." ref={textareaRef} onInput={handleInput} rows={3} />
                    </div>

                    <div className="text">
                        <h2>Selecione a localização</h2>
                        <p>Movimente-se ou selecione pelo marcador no mapa.</p>
                    </div>

                    <div className="form-group">
                        <LeafletMap
                            draggable={true}
                            watchPosition={true}
                            onPositionChange={(lat, lng) => {
                                setCurrentLat(lat);
                                setCurrentLng(lng);
                            }}
                        />
                    </div>

                    {localFiles.length > 0 && (
                        <section className="stories-grid-page">
                            <div className="display-stories">
                                <div className="wrapper-stories stories story-preview carousel snapssenger">
                                    {localFiles.map((val, i) => (
                                        <div className="story swiper-slide" key={i}>
                                            <a className="item-link" href="#">
                                                <span className="item-preview">
                                                    {['jpeg', 'jpg', 'png', 'webp'].includes(val.format) && previews[val.path] && (
                                                        <img src={previews[val.path]} />
                                                    )}
                                                    {['webm', 'mp4'].includes(val.format) && previews[val.path] && (
                                                        <video width="100%" loop autoPlay muted>
                                                            <source src={previews[val.path]} type={`video/${val.format}`} />
                                                        </video>
                                                    )}
                                                </span>
                                                <span className="info">
                                                    <div className="btn btn-primary btn-sm w-100" onClick={() => removeLocalFile(val.path)}>
                                                        <i className="ri-close-circle-line"></i> Excluir
                                                    </div>
                                                </span>
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    )}

                    <footer className="footer-pages-forms" style={{ position: 'sticky' }}>
                        <div className="content">
                            <Link to='/iscas' className="btn btn-bid-items btn-create bg-white border border-solid border-snow text-dark" style={{ minWidth: '100px' }}>
                                <p style={{ color: '#000' }}>Cancelar</p>
                                <div className="ico"><i className="ri-arrow-drop-left-line" style={{ color: '#000' }} /></div>
                            </Link>
                            <button onClick={saveIsca} className="btn btn-bid-items">
                                <p>Salvar Isca</p>
                                <div className="ico"><i className="ri-arrow-drop-right-line" /></div>
                            </button>
                        </div>
                    </footer>
                </section>
            </div>
        </>
    );
};

export default CreateIsca;

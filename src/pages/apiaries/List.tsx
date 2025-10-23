// src/pages/apiaries/MeliponariosList.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    IonRange,
    IonLabel,
} from '@ionic/react';
import { Geolocation } from '@capacitor/geolocation';
import { RangeValue } from '@ionic/core';

import { ApiariesService } from '../../services/Apiaries';
import { tempoDecorrido } from '../../utils/DateUtils';
import Loader from '../../components/Loader';
import Paginate from '../../components/paginate/Paginate';
import Avatar from '../../components/avatar/Avatar';

type SearchMode = 'recent' | 'nearby';

type Apiary = {
    id: number;
    user_id?: number;
    latitude: number;
    longitude: number;
    instagram?: string | null;
    phone?: string | null;
    city: string;
    state: string;
    country: string;
    content?: string | null;
    created_at: string;
    updated_at: string;
    // opcionais se você enviar no payload
    name?: string | null;
    owner_name?: string | null;
    owner_avatar_url?: string | null;
    distance_km?: number; // só vem no modo nearby
    user?: any
};

function formatDistance(km?: number) {
    if (km == null) return '';
    if (km < 1) return `${Math.round(km * 1000)} m`;
    if (km < 100) return `${km.toFixed(1)} km`;
    return `${Math.round(km)} km`;
}

const MeliponariosList: React.FC = () => {
    const [apiaries, setApiaries] = useState<Apiary[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [links, setLinks] = useState<any>({});
    const [page, setPage] = useState<number>(1);

    const [searchTerm, setSearchTerm] = useState<string>('');
    const [mode, setMode] = useState<SearchMode>('recent');

    const [lat, setLat] = useState<number | null>(null);
    const [lng, setLng] = useState<number | null>(null);
    const [radiusKm, setRadiusKm] = useState<number>(100);
    const [geoError, setGeoError] = useState<string>('');

    useEffect(() => {
        const el = document.getElementById('loaderPage');
        if (el) el.style.display = 'none';
    }, []);

    useEffect(() => {
        setPage(1);
        ensureLocation();
    }, [mode]);

    // debounce busca
    useEffect(() => {
        const t = setTimeout(() => fetchApiaries(page), 400);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchTerm, mode, radiusKm, lat, lng]);

    // ao mudar página
    useEffect(() => {
        fetchApiaries(page);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page]);

    async function ensureLocation() {
        try {
            setGeoError('');
            const perm = await Geolocation.checkPermissions();
            if (perm.location !== 'granted') {
                const req = await Geolocation.requestPermissions();
                if (req.location !== 'granted') {
                    setGeoError('Permissão de localização negada. Você pode permitir nas configurações do app.');
                    return;
                }
            }
            const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000 });
            setLat(pos.coords.latitude);
            setLng(pos.coords.longitude);
        } catch {
            setGeoError('Não foi possível obter sua localização agora.');
        }
    }

    async function fetchApiaries(goToPage?: number) {
        setLoading(true);
        try {
            const params: any = {
                page: goToPage ?? 1,
                per_page: 20,
                term: searchTerm || undefined,
                mode,
                lat: lat ? lat : undefined,
                lng: lng ? lng : undefined,
                radius_km: mode === 'nearby' ? radiusKm : undefined,
            };

            const res = await ApiariesService.list(params);

            if (Array.isArray(res)) {
                setApiaries(res);
                setLinks({});
                setPage(1);
            } else {
                setApiaries(res.data ?? []);
                setLinks(res.links ?? {});
                setPage(res.current_page ?? goToPage ?? 1);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    function onPaginate(nextPage: number) {
        setPage(nextPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function handleLink(to, param) {
        window.open(to + param, '_blank')
    }

    return (
        <>
            <div className="space-sticky" />

            {/* Header de busca + modos */}
            <section className="main-search-header">
                <div className="content-search">
                    <div className="form-group with_icon">
                        <div className="input_group">
                            <input
                                type="search"
                                className="form-control rounded-pill"
                                placeholder="Digite e aguarde a busca"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <div className="icon">
                                <i className="ri-search-2-line" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className='row'>
                    <div className='col-12'>
                        <div className="btn-group w-100 p-3" role="group">
                            <button
                                type="button"
                                className={`btn ${mode === 'recent' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setMode('recent')}
                            >
                                <i className="ri-time-line" /> No Brasil
                            </button>
                            <button
                                type="button"
                                className={`btn ${mode === 'nearby' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setMode('nearby')}
                            >
                                <i className="ri-map-pin-line" /> Perto de mim
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Controles "Perto de mim" */}
            {mode === 'nearby' && (
                <section className="p-3 pt-0">
                    {geoError && (
                        <div className="alert alert-warning mb-3" role="alert">
                            {geoError}
                        </div>
                    )}

                    <div className="card p-3">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <strong>Raio de busca</strong>
                            <span>{radiusKm} km</span>
                        </div>
                        <IonRange
                            aria-label="Raio de busca em km"
                            min={1}
                            max={300}
                            step={1}
                            value={radiusKm as RangeValue}
                            onIonChange={(e) => setRadiusKm(Number(e.detail.value))}
                        >
                            <IonLabel slot="start">1km</IonLabel>
                            <IonLabel slot="end">300km</IonLabel>
                        </IonRange>
                    </div>
                </section>
            )}

            {loading === false && (
                <div className="unList-bestSeller bg-white">
                    <div className="content-list-sellers">
                        <ul className="nav flex-column">
                            {apiaries.map((a) => (
                                <li className="nav-item" key={a.id}>
                                    <div className="nav-link item-user-seller">
                                        <div className="item-user-img">
                                            <Avatar newClassname={"avt-img"} image={a?.user?.image} />
                                            <div className="txt-user">
                                                <h5 className='mb-2'>
                                                    {a?.name}
                                                </h5>
                                                <h5 className='mb-2'>
                                                    <span><i className='fas fa-car'></i> {formatDistance(a.distance_km)} de você</span>
                                                </h5>
                                                <h5 className='mb-2'>
                                                    <span><i className='fas fa-location-dot'></i> {a.city}, {a.state}, {a.country}</span>
                                                </h5>
                                                {a?.instagram &&
                                                    <button className='btn btn-instagram' onClick={() => { handleLink('https://www.instagram.com/', a.instagram) }}>
                                                        <span><i className='fab fa-instagram'></i> {a.instagram} </span>
                                                    </button>
                                                }
                                                {a?.content &&
                                                    <p>
                                                        {a.content}
                                                    </p>
                                                }
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <Loader active={loading} />

                        <div className="d-flex justify-content-center">
                            <Paginate links={links} onPaginate={(n) => {
                                setPage(n);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }} />
                        </div>
                    </div>
                </div >
            )}
        </>
    );
};

export default MeliponariosList;

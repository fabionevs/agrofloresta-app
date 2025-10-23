import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  useIonRouter,
  IonRange,
  IonLabel,
} from '@ionic/react';
import { Geolocation } from '@capacitor/geolocation';
import { RangeValue } from '@ionic/core';

import Categories from '../services/Categories';
import Post from '../services/Post';

import ListPostCard from '../components/post/ListPostCard';
import Loader from '../components/Loader';
import Paginate from '../components/paginate/Paginate';

import './Home.css';

type SearchMode = 'recent' | 'nearby';

const Home: React.FC = () => {
  const router = useIonRouter();

  const [page, setPage] = useState<number>(1);
  const [categories, setCategories] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [links, setLinks] = useState<any>({});
  const [mode, setMode] = useState<SearchMode>('recent');

  // localização + raio
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(300);
  const [geoError, setGeoError] = useState<string>('');

  useEffect(() => {
    const el = document.getElementById('loaderPage');
    if (el) el.style.display = 'none';
    getCategories();
  }, []);

  useEffect(() => {
    // quando troca o modo, resetar página e (se for nearby) tentar pegar geolocalização
    setPage(1);
    if (mode === 'nearby') {
      ensureLocation();
    } else {
      setGeoError('');
    }
  }, [mode]);

  // Debounce para termo/categorias/modo/raio/localizacao
  useEffect(() => {
    const t = setTimeout(() => {
      fetchPosts(page);
    }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, selectedCategories, mode, radiusKm, lat, lng]);

  // Buscar ao mudar de página
  useEffect(() => {
    fetchPosts(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  function getCategories() {
    Categories.list().then(
      (value: any) => setCategories(value),
      () => { }
    );
  }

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
    } catch (e) {
      setGeoError('Não foi possível obter sua localização agora.');
    }
  }

  function toggleCategory(id: string) {
    setSelectedCategories(prev =>
      prev.includes(id) ? prev.filter(catId => catId !== id) : [...prev, id]
    );
    setPage(1);
  }

  function onPaginate(nextPage: number) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function fetchPosts(goToPage?: number) {
    setLoading(true);
    try {
      const payload: any = {
        term: searchTerm || null,
        categories: selectedCategories,
        page: goToPage ?? 1,
        mode, // 'recent' | 'nearby'
      };

      if (mode === 'nearby') {
        payload.lat = lat;
        payload.lng = lng;
        payload.radius_km = radiusKm;
      }

      const value: any = await Post.search(payload);
      setPosts(value.data);
      setLinks(value.links);
      setPage(value.current_page);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="space-sticky" />

      {/* Header de busca */}
      <section className="main-search-header">
        <div className='row'>
          <div className='col-12'>
            <div className="text" style={{ paddingLeft: '20px' }}>
              <h2>Explore</h2>
              <p>Selecione por categoria e tenha acesso às melhores postagens</p>
            </div>
          </div>
        </div>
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
                <i className="ri-time-line" /> Recentes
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

      {/* Controles do modo "Perto de mim" */}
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

      {/* Filtros por categoria */}
      <section className="categories-tag-search">
        <div className="content-tags">
          <button type="button" className="btn btn-tag-filter" onClick={() => setSelectedCategories([])}>
            <input type="checkbox" checked={selectedCategories.length === 0} readOnly />
            <span>Todas</span>
          </button>
          {categories.map((category: any) => (
            <button
              key={category.id}
              type="button"
              className="btn btn-tag-filter"
              onClick={() => toggleCategory(category.id)}
            >
              <input type="checkbox" checked={selectedCategories.includes(category.id)} readOnly />
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </section>

      {loading === false && (
        <section className="discover-nft-random" style={{ marginBottom: '100px' }}>
          <div className="content-NFTs-body">
            {posts.map((post: any) => (
              <>
                <ListPostCard key={post.id} post={post} />
              </>
            ))}
          </div>

          <Loader active={loading} />

          <div className="d-flex justify-content-center">
            <Paginate links={links} onPaginate={onPaginate} />
          </div>
        </section>
      )}
      <div className="d-flex justify-content-center">
        <div className="toast status-connection" role="alert" aria-live="assertive" aria-atomic="true" />
      </div>

    </>
  );
};

export default Home;

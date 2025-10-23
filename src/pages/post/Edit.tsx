// src/pages/posts/Edit.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  IonContent,
  IonPage,
  useIonRouter,
} from '@ionic/react';
import './Home.css';
import Post from '../../services/Post';
import Categories from '../../services/Categories';
import { Geolocation } from '@capacitor/geolocation';

type RouteParams = { id: string };

type UploadedFile = {
  token: string;   // ex.: hash/slug usado para compor a URL
  format: string;  // ex.: "jpg", "png", "webp", "mp4"
};

const UPLOAD_URL = import.meta.env.VITE_REACT_APP_UPLOAD_URL;

const Edit: React.FC = () => {
  const router = useIonRouter();
  const { id } = useParams<RouteParams>();

  const [category, setCategory] = useState<number | null>(null);
  const [uploadLoader, setUploadLoader] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [text, setText] = useState<string>('');
  const [youtubeUrl, setYoutubeUrl] = useState<string>('');
  const [pageLoading, setPageLoading] = useState<boolean>(true);

  // ===== Helpers =====
  const autoResizeTextarea = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    }
  };

  // ===== Efeito inicial: esconder loaders, fechar modal e carregar dados =====
  useEffect(() => {
    document.getElementById('loaderPage')?.style?.setProperty('display', 'none');

    const modalEl = document.getElementById('mdllUploadItem');
    const bs = (window as any).bootstrap;
    if (modalEl && bs?.Modal) {
      const instance = bs.Modal.getInstance(modalEl) ?? bs.Modal.getOrCreateInstance(modalEl);
      instance?.hide();
    }

    (async () => {
      try {
        await Promise.all([getCategories(), loadPost()]);
      } finally {
        setPageLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ===== Carregar categorias =====
  async function getCategories() {
    try {
      const list: any = await Categories.list();
      setCategories(list || []);
    } catch (e) {
      console.error('Erro ao carregar categorias', e);
    }
  }

  // ===== Carregar post (show) e preencher campos =====
  async function loadPost() {
    try {
      const response: any = await Post.show(id);
      const p: any = response.post;

      setCategory(p?.category_id ?? null);
      setText(p?.content ?? '');
      setYoutubeUrl(p?.youtube_url ?? '');

      // files já devem vir normalizados { token, format } pelo resource.
      const files: UploadedFile[] = Array.isArray(p?.files)
        ? p.files.map((f: any) => ({
            token: f.token,
            format: (f.format || '').toLowerCase(),
          }))
        : [];
      setUploadedFiles(files);

      // ajustar a altura do textarea com o conteúdo carregado
      setTimeout(() => autoResizeTextarea(), 0);
    } catch (e) {
      console.error('Erro ao carregar post', e);
      alert('Não foi possível carregar a postagem.');
    }
  }

  // ===== Upload de arquivos =====
  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const upFiles = e.target.files;
    if (!upFiles || !upFiles.length) return;

    setUploadLoader(true);
    try {
      for (let i = 0; i < upFiles.length; i++) {
        const response: any = await Post.upload(upFiles[i]);
        if (response?.success === true) {
          setUploadedFiles(prev => [
            ...prev,
            { token: response.token, format: (response.format || '').toLowerCase() },
          ]);
        }
      }
    } catch (err) {
      console.error('Erro no upload', err);
      alert('Falha ao enviar arquivo(s).');
    } finally {
      setUploadLoader(false);
      // permite re-enviar o mesmo arquivo
      e.target.value = '';
    }
  };

  // ===== Remover arquivo (apenas da lista local) =====
  const removeFile = (idx: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== idx));
  };

  // ===== Textarea onInput =====
  const handleTextareaInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    setText((e.target as HTMLTextAreaElement).value);
    autoResizeTextarea();
  };

  // ===== Pegar localização =====
  const getLocation = async () => {
    try {
      const coordinates = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      });
      return { lat: coordinates.coords.latitude, long: coordinates.coords.longitude };
    } catch (error) {
      console.error('Erro ao pegar localização:', error);
      return { lat: null, long: null };
    }
  };

  // ===== Salvar edição (update -> PUT /post/{post}) =====
  const sendForm = async () => {
    if (category === null) {
      alert('category null');
      return;
    }
    if (!text || text.trim() === '') {
      alert('text null');
      return;
    }

    const coord = await getLocation();

    const payload: any = {
      files: uploadedFiles,       // [{ token, format }]
      content: text,
      category_id: category,
      latitude: coord.lat,
      longitude: coord.long,
    };
    if (youtubeUrl && youtubeUrl.trim() !== '') {
      payload.youtube_url = youtubeUrl.trim();
    }

    try {
      await Post.update(id, payload); // deve chamar PUT /post/{post}
      router.push('/search');
    } catch (error) {
      console.error('Erro ao salvar edição', error);
      alert('Erro ao salvar as alterações.');
    }
  };

  // ===== Preview de mídia =====
  const renderThumb = (val: UploadedFile) => {
    const src = `${UPLOAD_URL}${val.token}`;
    if (['jpeg', 'jpg', 'png', 'webp'].includes(val.format)) {
      return <img src={src} />;
    }
    if (['webm', 'mp4'].includes(val.format)) {
      return (
        <video width="100%" loop autoPlay muted>
          <source src={src} type={`video/${val.format}`} />
        </video>
      );
    }
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ width: '100%', height: 160, background: '#f2f2f2' }}>
        <i className="ri-file-3-line" />
      </div>
    );
  };

  return (
    <IonPage>
      <div className="space-sticky" />
      <header className="default heade-sticky">
        <div className="un-title-page go-back">
          <Link to="/" className="icon">
            <i className="ri-arrow-drop-left-line" />
          </Link>
        <h1>Editar Postagem</h1>
        </div>
      </header>
      <div className="space-sticky" />

      <IonContent fullscreen>
        <section className="un-create-collectibles">
          <div className="form-group upload-form">
            <h2>Midias</h2>
            <p>Envie os arquivos para sua postagem</p>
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
              {uploadLoader && (
                <div className="loader-items margin-t-20">
                  <div className="lds-spinner">
                    <div /><div /><div /><div /><div /><div />
                    <div /><div /><div /><div /><div /><div />
                  </div>
                </div>
              )}

              <div className="display-stories">
                <div
                  className="wrapper-stories stories story-preview carousel snapssenger"
                  id="storiesBox"
                >
                  {uploadedFiles.length > 0 &&
                    uploadedFiles.map((val: UploadedFile, i: number) => (
                      <div className="story swiper-slide" key={`${val.token}-${i}`}>
                        <a className="item-link" href="#" onClick={(e) => e.preventDefault()}>
                          <span className="item-preview">
                            {renderThumb(val)}
                          </span>
                          <span
                            className="info"
                            itemProp="author"
                            itemType="http://schema.org/Person"
                          >
                            <button
                              type="button"
                              className="btn btn-primary btn-sm w-100"
                              onClick={() => removeFile(i)}
                            >
                              <i className="ri-close-circle-line" /> Excluir
                            </button>
                          </span>
                        </a>
                      </div>
                    ))}
                </div>
              </div>
            </section>
          </div>

          <div className="form-group">
            <label>Video do youtube?</label>
            <input
              className="form-control"
              placeholder="Digite seu link do youtube"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Escreva algo:</label>
            <textarea
              className="form-control"
              placeholder="Digite seu texto."
              ref={textareaRef}
              onInput={handleTextareaInput}
              value={text}
              rows={5}
            />
          </div>
        </section>

        <section className="un-activity-toggle">
          <h2>Selecione a Categoria</h2>
          <p>Selecione a categoria que deseja para sua postagem.</p>
          <nav className="nav flex-column">
            {categories.map((cat: any) => (
              <div
                key={cat.id}
                className="nav-link border-0 px-0 mb-0 pt-1"
                onClick={() => setCategory(cat.id)}
              >
                <div className="text">
                  <h2>{cat.name}</h2>
                  <p>{cat.description}</p>
                </div>
                <label className="switch_toggle toggle_lg">
                  <input type="checkbox" readOnly checked={category === cat.id} />
                  <span className="handle"></span>
                </label>
              </div>
            ))}
          </nav>
        </section>

        <div className="space-sticky-footer" />
        <footer className="footer-pages-forms" style={{ position: 'sticky' }}>
          <div className="content">
            <Link
              to="/"
              className="btn btn-bid-items btn-create bg-white border border-solid border-snow text-dark"
              style={{ minWidth: '100px' }}
            >
              <p style={{ color: '#000' }}>Sair</p>
              <div className="ico">
                <i className="ri-arrow-drop-left-line" style={{ color: '#000' }} />
              </div>
            </Link>
            <button
              onClick={sendForm}
              className="btn btn-bid-items"
              disabled={pageLoading}
            >
              <p>Salvar alterações</p>
              <div className="ico">
                <i className="ri-arrow-drop-right-line" />
              </div>
            </button>
          </div>
        </footer>
      </IonContent>
    </IonPage>
  );
};

export default Edit;

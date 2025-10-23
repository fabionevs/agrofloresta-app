import {
  useIonRouter,
} from '@ionic/react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { useModal } from '../../context/ModalContext';
import PostView from './PostView'
import LikePost from '../like/LikePost';
import LikeComment from '../like/LikeComment';
import { useState, memo, useEffect } from 'react';
import Avatar from '../avatar/Avatar';
import { distancia } from '../../utils/Distance';
import UserName from '../avatar/UserName';

type ListPostCardProps = {
  post: any;
  compact?: boolean;
};

const truncate = (txt: string, n: number) =>
  !txt ? '' : (txt.length > n ? txt.slice(0, n - 1) + '…' : txt);

const ListPostCard: React.FC<ListPostCardProps> = ({ post, compact = false }) => {
  const router = useIonRouter();
  const { showModal } = useModal();
  const [postData, setPostData] = useState(post);

  useEffect(() => {
    const videos = document.querySelectorAll('video');
    videos.forEach(video => {
      video.addEventListener('click', () => {
        video.muted = !video.muted;
      });
    });

    return () => {
      videos.forEach(video => {
        video.removeEventListener('click', () => {});
      });
    };
  }, []);

  const abrirModal = (id: number) => {
    showModal(
      <PostView
        id={id}
        post={postData}
        onPostLikeChange={handlePostLikeChange}
        onCommentLikeChange={handleCommentLikeChange}
      />
    );
  };

  const handlePostLikeChange = (id: number, liked: boolean) => {
    setPostData(prev => ({
      ...prev,
      has_liked: liked,
      total_likes: liked ? prev.total_likes + 1 : prev.total_likes - 1,
    }));
  };

  const handleCommentLikeChange = (commentId: number, liked: boolean) => {
    if (postData.top_comment?.id === commentId) {
      const updatedTopComment = {
        ...postData.top_comment,
        has_liked: liked,
        likes_count: liked
          ? postData.top_comment.likes_count + 1
          : postData.top_comment.likes_count - 1,
      };

      setPostData(prev => ({
        ...prev,
        top_comment: updatedTopComment,
      }));
    }
  };

  // limites para o modo compacto
  const mediaMaxH = compact ? 180 : 500;
  const contentLimit = compact ? 90 : 300;
  const showTopComment = !compact && !!postData?.top_comment;

  return (
    <div className={`item-card-gradual ${compact ? 'item-card-compact' : ''}`}>
      {/* Cabeçalho mais enxuto no compacto */}
      <div className="head-card d-flex justify-content-between align-items-center">
        <div className="creator-name d-flex align-items-center gap-2">
          <div className="image-user">
            <Avatar image={postData?.user?.image} width={compact ? 28 : 40} height={compact ? 28 : 40} />
          </div>
          <h3 className={`m-0 ${compact ? 'fs-6' : ''}`}><UserName value={postData?.user?.name} /></h3>
        </div>
        <LikePost post={postData} onLikeChange={handlePostLikeChange} />
      </div>

      {/* Mídia: mantém Swiper, mas com altura reduzida e sem setas; paginação discreta */}
      <div className="d-flex flex-wrap justify-content-center">
        <Swiper
          spaceBetween={12}
          slidesPerView={1}
          pagination={compact ? { clickable: true } : { clickable: true }}
          modules={[Pagination]}
          onClick={() => abrirModal(postData.id)}
        >
          {postData?.files?.length > 0 && postData.files.map((val: any, i: number) => (
            <SwiperSlide key={i}>
              {['jpeg', 'jpg', 'png', 'webp'].includes(val.format) && (
                <img
                  src={import.meta.env.VITE_REACT_APP_UPLOAD_URL + val.link}
                  style={{ objectFit: 'cover', maxHeight: `${mediaMaxH}px`, width: '100%' }}
                />
              )}
              {['webm', 'mp4'].includes(val.format) && (
                <video
                  width="100%"
                  loop
                  autoPlay
                  muted
                  style={{ objectFit: 'cover', maxHeight: `${mediaMaxH}px`, width: '100%' }}
                >
                  <source
                    src={import.meta.env.VITE_REACT_APP_UPLOAD_URL + val.link}
                    type={`video/${val.format}`}
                  />
                </video>
              )}
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Texto reduzido no compacto */}
      <div className={`title-card-nft ${compact ? 'py-2' : ''}`} onClick={() => abrirModal(postData.id)}>
        <div className={`text-dark ${compact ? 'fs-6' : ''}`}>
          {truncate(postData.content, contentLimit)}
        </div>
      </div>

      {/* Esconde bloco de comentários no compacto */}
        <div className="">
          <div className="unList-creatores bg-white">
            <div className="content-list-creatores">
              <ul className="nav flex-column">
                {showTopComment && (
                  <li className="nav-item">
                    <div className="nav-link">
                      <div className="item-user-img">
                        <Avatar newClassname={'avt-img'} image={postData?.top_comment?.user?.image} />
                        <div className="txt-user">
                          <h5><UserName value={postData?.top_comment?.user?.name} /></h5>
                          <p>{postData?.top_comment?.content}</p>
                        </div>
                      </div>
                      <LikeComment comment={postData.top_comment} onLikeChange={handleCommentLikeChange} />
                    </div>
                  </li>
                )}
                <li className="nav-item" onClick={() => abrirModal(postData.id)}>
                  <div className="nav-link">
                    {!compact && (
                    <div className="item-user-img">
                      <div className="txt-user">
                        <h5>Ver Mais</h5>
                      </div>
                    </div>
                    )}
                    <div className="other-option">
                      {postData?.distance_km &&
                        <div className="color-text rounded-pill bg-secondary text-white btn-xs-size mr-3" style={{marginRight: '5px'}}>
                          <i className="fa-solid fa-location-dot pr-2" style={{marginRight: '5px'}}></i> {distancia(postData?.distance_km)} de distância
                        </div>
                      }
                      <div className="color-text rounded-pill bg-yellow  btn-xs-size ">
                        {postData?.category?.name}
                      </div>
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
    </div>
  );
};

export default memo(ListPostCard);

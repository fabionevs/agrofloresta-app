import {
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenu,
  IonMenuToggle,
  IonNote,
  useIonRouter,
} from '@ionic/react';

import { Link, useLocation } from 'react-router-dom';
import { archiveOutline, archiveSharp, bookmarkOutline, heartOutline, heartSharp, mailOutline, mailSharp, paperPlaneOutline, paperPlaneSharp, trashOutline, trashSharp, warningOutline, warningSharp } from 'ionicons/icons';
import classNames from 'classnames';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectFade, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { useAuth } from '../../context/AuthContext';
import LikeComment from '../like/LikeComment';
import LikePost from '../like/LikePost';
import Comments from '../../services/Comments';
import { useEffect, useState } from 'react';
import { tempoDecorrido } from '../../utils/DateUtils';
import Loader from '../Loader';
import Avatar from '../avatar/Avatar';
import UserName from '../avatar/UserName';

interface PostViewCardProps {
  post: any;
  onPostLike: (id: number, liked: boolean) => void;
  onCommentLike: (id: number, liked: boolean) => void;
}
const PostViewCard: React.FC<PostViewCardProps> = ({ post, onPostLike, onCommentLike }) => {

  const router = useIonRouter();
  const { user, isAuthenticated } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([] as any);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(1);


  useEffect(() => {
    const videos = document.querySelectorAll('video');
    videos.forEach(video => {
      video.addEventListener('click', () => {
        video.muted = !video.muted;
      });
    });

    return () => {
      videos.forEach(video => {
        video.removeEventListener('click', () => { });
      });
    };
  }, []);

  useEffect(() => {
    if (user) {
      console.log('Usuário logado:', user);
    } else {
      console.log('Nenhum usuário logado.');
    }
  }, [user])

  useEffect(() => {
    getComments(post.id, pagination)
  }, [])

  const handleCommentInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCommentText(e.target.value);
  };

  const sendComment = async () => {
    if (!commentText.trim()) {
      alert('Comentário vazio. Escreva algo!');
      return;
    }

    try {
      setLoading(true)
      const response = await Comments.create({
        post_id: post.id,
        content: commentText,
      });
      console.log(response);
      setCommentText('');
      setComments((prevComments: any) => [response, ...prevComments]);
      setLoading(false)
      // Aqui você poderia atualizar os comentários (re-fetch) se necessário
    } catch (error) {
      setLoading(false)
      console.error('Erro ao comentar:', error);
    }
  };

  const getComments = async (postId: number, page: number) => {
    try {
      setLoading(true)
      const response = await Comments.list(postId, page);
      if (response.current_page < response.last_page) {
        setPagination(response.current_page)
      }
      if (response.current_page === response.last_page) {
        setPagination(0)
      }
      setComments((prevComments: any) => [...prevComments, ...response.data]);
      setLoading(false)
    } catch (error) {
      setLoading(false)
      console.error('Erro ao carregar post:', error);
    }
  };





  return (
    <>
      <div className="space-sticky" />
      <div className="item-card-gradual">
        <div className="head-card d-flex justify-content-between align-items-center">
          <div className="creator-name">
            <div className="image-user">
              <picture>
                <Avatar image={post?.user?.image} />
              </picture>
              <div className="icon">
                <i className="ri-checkbox-circle-fill" />
              </div>
            </div>
            <h3><UserName value={post?.user?.name} /></h3>
          </div>
          <LikePost post={post} onLikeChange={onPostLike} />
        </div>
        <div className="cover-nft">
          <picture>
            <source srcSet="images/other/26.webp" type="image/webp" />
          </picture>
        </div>
        <div className="d-flex flex-wrap justify-content-center">
          <Swiper
            spaceBetween={20}
            slidesPerView={1}
            onSlideChange={() => console.log('slide change')}
            onSwiper={(swiper) => console.log(swiper)}
            pagination={{
              clickable: true,
            }}
            modules={[Pagination]}
          >
            {post.files.length > 0 && post.files.map((val: any, i: any) =>
              <>
                {['jpeg', 'jpg', 'png', 'webp'].includes(val.format) && (
                  <>
                    <SwiperSlide>
                      <img src={import.meta.env.VITE_REACT_APP_UPLOAD_URL + val.link} style={{ objectFit: 'cover', maxHeight: '500px', width: '100%' }} />
                    </SwiperSlide>
                  </>
                )}

                {['webm', 'mp4'].includes(val.format) && (
                  <SwiperSlide>
                    <video width="100%" loop autoPlay muted style={{ objectFit: 'cover', maxHeight: '100%', width: '100%' }} controls>
                      <source
                        src={import.meta.env.VITE_REACT_APP_UPLOAD_URL + val.link}
                        type={`video/${val.format}`}
                      />
                    </video>
                  </SwiperSlide>
                )}
              </>
            )}
          </Swiper >
        </div>
        <div className="un-details-blog">
          <div className="unList-creatores bg-white">
            <div className="body">
              <div className="title-blog">
                <div className="others">
                  <div className="time">
                    <i className="fa-regular fa-clock" />
                    <span>{tempoDecorrido(post.created_at)}</span>
                  </div>
                  <div className="views">
                    <i className="fa-regular fa-eye" />
                    <span>{post.total_views} visualizações</span>
                  </div>
                  <div className="views">
                    <i className="fa-regular fa-images" />
                    <span>{post.category.name}</span>
                  </div>
                </div>
              </div>
              <div className="description">
                <p>{post.content}</p>
              </div>
            </div>

          </div>

        </div>
        <div className="unList-creatores bg-white">
          <div className="content-list-creatores">
            <h5>Comentários</h5>
            <div className="d-flex align-items-center">
              <>
                <Avatar newClassname='rounded-circle' image={user?.user?.image} width={32} height={32} />
                <textarea className="form-control shadow-none" style={{ borderRadius: '10px' }} maxLength={1000} placeholder="Adicione um comentário..." height={80} value={commentText} onInput={handleCommentInput} />
                <button className="btn effect-click btn-sm-size bg-primary text-white rounded-pill" onClick={sendComment}>Comentar</button>
              </>
            </div>
            <ul className="nav flex-column">
              <Loader active={loading} />
              {comments?.length > 0 && comments.map((comment, index) => (
                <li className="nav-item" key={index}>
                  <div className="nav-link" >
                    <div className="item-user-img">
                      <picture>
                        <Avatar newClassname={'avt-img'} image={comment?.user?.image} />
                      </picture>
                      <div className="txt-user">
                        <h5><UserName value={comment?.user?.name} /></h5>
                        <p>{comment?.content}</p>
                      </div>
                    </div>
                    <LikeComment comment={comment} onLikeChange={onCommentLike} />
                  </div>
                </li>
              ))}
              {pagination !== 0 &&
                <li className="nav-item" onClick={() => {
                  let page = pagination + 1;
                  getComments(post.id, page)
                }}>
                  <div className="nav-link">
                    <div className="item-user-img">
                      <div className="txt-user">
                        <h5>Ver Mais Comentários</h5>
                      </div>
                    </div>
                    <div className="other-option">
                      <div className="color-text rounded-pill bg-snow btn-xs-size">
                        Página {pagination}
                      </div>
                    </div>
                  </div>
                </li>
              }
            </ul>
          </div>
        </div>
      </div>

    </>
  );
};

export default PostViewCard;

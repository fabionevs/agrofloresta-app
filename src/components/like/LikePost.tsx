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
import { useEffect, useState } from 'react';
import Post from '../../services/Post';

const LikePost: React.FC<{ post: any, onLikeChange: (id: number, liked: boolean) => void }> = ({ post, onLikeChange }) => {

  const router = useIonRouter();
  const { user } = useAuth();
  const [liked, setLiked] = useState<boolean>(false);
  const [likes, setLikes] = useState<number>(0);

  useEffect(() => {
    setLiked(post.has_liked);
    setLikes(post.total_likes);
  }, [post])

   const like = (id: number) => {
    Post.like(id).then(
      (value: any) => {
        setLiked(value.liked);
        setLikes(prev => value.liked ? prev + 1 : prev - 1);
        onLikeChange(id, value.liked); // <- aqui a mágica acontece
      },
      (error: any) => {
        console.error(error);
      }
    );
  };

  return (
    <>
      <div className="btn-like-click" id="like-post">
        <div className="btnLike" style={{ marginLeft: '10px' }} onClick={() => { like(post.id) }}>
          {liked ? (
            <i
              key="liked"
              className="fas fa-heart color-red"
              style={{ marginRight: '5px' }}
            />
          ) : (
            <i
              key="not-liked"
              className="fa-regular fa-heart"
              style={{ marginRight: '5px' }}
            />
          )}
          {likes}
        </div>
      </div>
    </>
  );
};

export default LikePost;

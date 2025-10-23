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
import Comments from '../../services/Comments';
import { useEffect, useState } from 'react';

const LikeComment: React.FC<{ comment: any, onLikeChange: (id: number, liked: boolean) => void }> = ({ comment, onLikeChange }) => {

  const router = useIonRouter();
  const { user } = useAuth();
  const [liked, setLiked] = useState<boolean>(false);
  const [likes, setLikes] = useState<number>(0);

  useEffect(() => {
    setLiked(comment.has_liked);
    setLikes(comment.likes_count);
  }, [comment])

  const like = (id: number) => {
    Comments.like(id).then(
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
      <div id="like-comments" className={classNames({
        'color-text rounded-pill bg-snow btn-xs-size': true,
      })} onClick={() => { like(comment.id) }}>
        {liked ? (
          <i className="fas fa-heart color-red" style={{ marginRight: '5px' }}></i>
        ) : (
          <i className="fa-regular fa-heart" style={{ marginRight: '5px' }}></i>
        )}
        {likes}
      </div>
    </>
  );
};

export default LikeComment;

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
import ExploreContainer from '../ExploreContainer';
import { Link } from 'react-router-dom';
import { useModal } from '../../context/ModalContext';
import PostViewCard from './PostViewCard'
import Post from '../../services/Post'
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectFade, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import Avatar from '../avatar/Avatar';
import { tempoDecorrido } from '../../utils/DateUtils';

interface PostViewProps {
    id: number;
    post: any;
    onPostLikeChange: (id: number, liked: boolean) => void;
    onCommentLikeChange: (id: number, liked: boolean) => void;
}

const PostView: React.FC<PostViewProps> = ({ id, post, onPostLikeChange, onCommentLikeChange }) => {
    const router = useIonRouter();
    const { name } = useParams<{ name: string; }>();
    const [postData, setPostData] = useState(post);
    const [articles, setArticles] = useState([] as any);
    useEffect(() => {
        // AdMob.initialize('ca-app-pub-4140624637451558~8480629474');
        // loadInterstitialVideo()
        // showInterstitialVideo();
        // setTimeout(() => {
        //     loadInterstitialVideo()
        //     showInterstitialVideo();
        // }, 600000);
        document.getElementById('loaderPage').style.display = 'none';
        getPost(post.id)
    }, []);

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


    const getPost = async (postId: number) => {
        try {
            const response = await Post.show(postId);
            setPostData(response.post);
            setArticles(response.similar_posts[0].posts)
        } catch (error) {
            console.error('Erro ao carregar post:', error);
        }
    };

    const changePost = async (postId: number) => {
        getPost(postId)
    };

    const handlePostLikeChange = (id: number, liked: boolean) => {
        // atualiza local
        setPostData(prev => ({
            ...prev,
            has_liked: liked,
            total_likes: liked ? prev.total_likes + 1 : prev.total_likes - 1,
        }));
        // sincroniza com ListPostCard
        onPostLikeChange(id, liked);
    };

    const handleCommentLikeChange = (commentId: number, liked: boolean) => {
        const updatedComments = postData.top_comments?.map((comment: any) =>
            comment.id === commentId
                ? {
                    ...comment,
                    has_liked: liked,
                    likes_count: liked ? comment.likes_count + 1 : comment.likes_count - 1,
                }
                : comment
        );

        setPostData(prev => ({
            ...prev,
            top_comments: updatedComments,
        }));

        // se esse comentário for o mesmo do top_comment do ListPostCard, ele será atualizado lá também
        onCommentLikeChange(commentId, liked);
    };


    return (
        <>
            {post &&

                <>

                    {post &&
                        <PostViewCard
                            post={postData}
                            onPostLike={handlePostLikeChange}
                            onCommentLike={handleCommentLikeChange}
                        />
                    }
                    {articles.length > 0 &&
                        <section className="un-details-blog">
                            <div className="head">
                                <div className="cover_img">
                                </div>
                            </div>
                            <div className="footer">
                                <div className="un-title-default px-0 margin-b-20">
                                    <div className="text">
                                        <h2>Postagens Similares</h2>
                                    </div>
                                </div>
                                <ul className="nav flex-column">
                                    {articles.map((post: any) => (
                                        <article className="nav-item item-blog-list">
                                            <a className="nav-link" href="#" onClick={() => { changePost(post.id) }}>
                                                <div className="image-blog">
                                                    {post.files.length > 0 ? (
                                                        // Coloque aqui o que deve renderizar se post.files tiver itens
                                                        <>
                                                            {['jpeg', 'jpg', 'png', 'webp'].includes(post.files[0].format) && (
                                                                <>
                                                                    <img src={import.meta.env.VITE_REACT_APP_UPLOAD_URL + post.files[0].link} style={{ height: '100px', width: '100%' }} />
                                                                </>
                                                            )}

                                                            {['webm', 'mp4'].includes(post.files[0].format) && (
                                                                <video loop autoPlay muted style={{ height: '100px', width: '100%' }}>
                                                                    <source
                                                                        src={import.meta.env.VITE_REACT_APP_UPLOAD_URL + post.files[0].link}
                                                                        type={`video/${post.files[0].format}`}
                                                                    />
                                                                </video>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <Avatar image={post?.user?.image} width={32} height={32} />
                                                    )}
                                                    <div className="text-blog">
                                                        <h2>
                                                            {post.content.length > 200
                                                                ? post.content.substring(0, 200) + '...'
                                                                : post.content}
                                                        </h2>
                                                        <div className="others">
                                                            <div className="time">
                                                                <i className="ri-time-line" />
                                                                <span>{tempoDecorrido(post.created_at)}</span>
                                                            </div>
                                                            <div className="views">
                                                                <i className="ri-eye-line" />
                                                                <span>{post.total_views} visualizações</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </a>
                                        </article>
                                    ))}
                                </ul>
                            </div>
                        </section>
                    }
                </>
            }
        </>
    );
};

export default PostView;

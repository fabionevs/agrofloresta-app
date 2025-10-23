import {
    useIonRouter,
} from '@ionic/react';

import classNames from 'classnames';
import UserName from '../avatar/UserName';

const Menu: React.FC = ({ comments }: { comments: any }) => {

    const router = useIonRouter();

    const goToPost = (id) => {
        router.push('/post/show/' + id);
    };

    return (
        <>
            {comments?.length > 0 && comments.map((comment, index) => (
                <li className="nav-item" key={index}>
                    <div className="nav-link" >
                        <div className="item-user-img">
                            <picture>
                                <source srcSet={import.meta.env.VITE_REACT_APP_UPLOAD_URL + comment?.user?.image} type="image/webp" />
                                <img className="avt-img" src={import.meta.env.VITE_REACT_APP_UPLOAD_URL + comment?.user?.image} alt="user" />
                            </picture>
                            <div className="txt-user">
                                <h5><UserName value={comment?.user?.name} /></h5>
                                <p>{comment?.content}</p>
                            </div>
                        </div>
                        <div className={classNames({
                            'color-text rounded-pill bg-snow btn-xs-size': comment.has_liked === false,
                        })}>
                            {comment.has_liked === true ? (
                                <i className="fas fa-heart color-red" style={{ marginRight: '5px' }}></i>
                            ) : (
                                <i className="far fa-heart" style={{ marginRight: '5px' }}></i>
                            )}
                            {comment.likes_count}
                        </div>
                    </div>
                </li>
            ))}
        </>
    );
};

export default Menu;

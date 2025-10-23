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
} from '@ionic/react';

import { Link, useLocation } from 'react-router-dom';
import { archiveOutline, archiveSharp, bookmarkOutline, heartOutline, heartSharp, mailOutline, mailSharp, paperPlaneOutline, paperPlaneSharp, trashOutline, trashSharp, warningOutline, warningSharp } from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import Avatar from './avatar/Avatar';

const Header: React.FC = () => {

  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    console.log(user)
  }, [user]);

  return (
    <header className="default heade-sticky border-b-gradient safe-area" >
      <div className="un-title-page">
        <img style={{ width: '32px', height: '32px' }} src="/images/logo.png" alt="Ícone" className="icon-title"></img>
        <h1>Abelhas App</h1>
      </div>
      <div className="un-block-right">
        {isAuthenticated &&
          <>
            {/* <div className="un-notification">
              <a href="page-activity.html" aria-label="activity">
                <i className="ri-notification-line" />
              </a>
              <span className="bull-activity" />
            </div> */}
            {location.pathname !== '/verify-email' &&
              <>
                <div className="un-user-profile">
                  <Link to={'/profile'}>
                    <Avatar image={user?.user?.image} />
                  </Link>
                </div>
                <div className="menu-sidebar">
                  <button
                    type="button"
                    name="sidebarMenu"
                    aria-label="sidebarMenu"
                    className="btn"
                    data-bs-toggle="modal"
                    data-bs-target="#mdllSidebar-connected"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={19}
                      height="9.3"
                      viewBox="0 0 19 9.3"
                    >
                      <g
                        id="Group_8081"
                        data-name="Group 8081"
                        transform="translate(-329 -37)"
                      >
                        <rect
                          id="Rectangle_3986"
                          data-name="Rectangle 3986"
                          width={19}
                          height="2.3"
                          rx="1.15"
                          transform="translate(329 37)"
                          fill="#222032"
                        />
                        <rect
                          id="Rectangle_3987"
                          data-name="Rectangle 3987"
                          width={19}
                          height="2.3"
                          rx="1.15"
                          transform="translate(329 44)"
                          fill="#222032"
                        />
                      </g>
                    </svg>
                  </button>
                </div>
              </>
            }
          </>
        }
      </div>
    </header>
  );
};

export default Header;

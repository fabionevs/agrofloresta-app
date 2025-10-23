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
import Avatar from './avatar/Avatar';
import { useAuth } from '../context/AuthContext';
import { BaitsService } from '../services/BaitsService';
import { useEffect, useState } from 'react';
import UserName from './avatar/UserName';

const Menu: React.FC = () => {

  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [baits, setCountBaits] = useState(0);

  useEffect(() => {
    BaitsService.countBaits().then((response: any) => {
      setCountBaits(response)
    })
  }, []);

  useEffect(() => {
    const modalEl = document.getElementById('mdllSidebar-connected');
    const bs = (window as any).bootstrap;
    if (modalEl && bs?.Modal) {
      const instance = bs.Modal.getInstance(modalEl) ?? bs.Modal.getOrCreateInstance(modalEl);
      instance?.hide();
    }
  }, [location.pathname]);

  return (
    <div
      className="modal sidebarMenu -left fade"
      id="mdllSidebar-connected"
      tabIndex={-1}
      aria-labelledby="exampleModalLabel"
      aria-hidden="true"
    >
      <div className="modal-dialog modal-dialog-scrollable">
        <div className="modal-content" id="menu-modal">
          <div className="modal-header d-block pb-1">
            {/* un-user-profile */}
            {isAuthenticated &&
              <div className="un-user-profile">
                <div className="image_user">
                  <picture>
                    <Avatar image={user?.user?.image} />
                  </picture>
                </div>
                <div className="text-user">
                  <h3><UserName value={user?.user?.name} /></h3>
                </div>
              </div>
            }
            <button
              type="button"
              className="btn btnClose"
              data-bs-dismiss="modal"
              aria-label="Close"
            >
              <i className="ri-close-fill" />
            </button>
            {/* cover-balance */}
          </div>
          <div className="modal-body">
            <ul className="nav flex-column -active-links">
              <li className="nav-item">
                <Link to={'/'} className='nav-link'>
                  <div className="icon_current">
                    <i className="ri-home-5-line" />
                  </div>
                  <div className="icon_active">
                    <i className="ri-home-5-fill" />
                  </div>
                  <span className="title_link">Página Inicial</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to={'/search'} className='nav-link'>
                  <div className="icon_current">
                    <i className="ri-compass-line" />
                  </div>
                  <div className="icon_active">
                    <i className="ri-compass-fill" />
                  </div>
                  <span className="title_link">Explore</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to={'/profile'} className='nav-link'>
                  <div className="icon_current">
                    <i className="ri-pages-line" />
                  </div>
                  <div className="icon_active">
                    <i className="ri-pages-fill" />
                  </div>
                  <span className="title_link">Minha Conta</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to={'/iscas'} className='nav-link'>
                  <div className="icon_current">
                    <i className="ri-pages-line" />
                  </div>
                  <div className="icon_active">
                    <i className="ri-pages-fill" />
                  </div>
                  <span className="title_link">Minhas Iscas</span>
                  <span className="xs-badge">{baits}</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to={'/post/create'} className='nav-link'>
                  <div className="icon_current">
                    <i className="ri-pages-line" />
                  </div>
                  <div className="icon_active">
                    <i className="ri-pages-fill" />
                  </div>
                  <span className="title_link">Criar Post</span>
                </Link>
              </li>
              <li className="nav-item">
                <Link to={'/iscas/create'} className='nav-link'>
                  <div className="icon_current">
                    <i className="ri-pages-line" />
                  </div>
                  <div className="icon_active">
                    <i className="ri-pages-fill" />
                  </div>
                  <span className="title_link">Cadastrar Ísca</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Menu;

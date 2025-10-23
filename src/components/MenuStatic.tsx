import { Link, useLocation } from 'react-router-dom';
import './Menu.css';

interface MenuItem {
  title: string;
  url: string;
  icon: string;
}

const menuItems: MenuItem[] = [
  {
    title: 'Casa',
    url: '/',
    icon: '/images/colmeia.png',
  },
  {
    title: 'Explore',
    url: '/search',
    icon: '/images/abelha.png',
  },
  {
    title: 'Iscas',
    url: '/iscas',
    icon: '/images/colmeia2.png',
  },
  {
    title: 'Produtores',
    url: '/apiaries',
    icon: '/images/produtor.png',
  },
];

// Rotas onde o menu não deve aparecer
const hiddenRoutes = ['/login', '/register', '/post/create', '/iscas/create', '/verify-email', '/apiaries/create'];

interface MenuProps {
  show?: boolean;
}

const Menu: React.FC<MenuProps> = ({ show = true }) => {
  const location = useLocation();

  if (!show || hiddenRoutes.includes(location.pathname)) {
    return null;
  }

  return (
    <footer className="un-bottom-navigation filter-blur">
      <div className="em_body_navigation border-0 -active-links">

        {/* Primeiros dois itens */}
        {menuItems.slice(0, 2).map((item, index) => (
          <div className="item_link" key={index}>
            <Link to={item.url} className="btn btn_navLink" aria-label="btnNavigation">
              <div className="icon_current">
                <img src={item.icon} alt={item.title} style={{ width: '30px', height: '30px' }} />
                <span>{item.title}</span>
              </div>
            </Link>
          </div>
        ))}

        {/* Botão central */}
        <div className="item_link">
          <button
            type="button"
            name="uploadItem"
            aria-label="uploadItem"
            className="btn btn_navLink without_active"
            data-bs-toggle="modal"
            data-bs-target="#mdllUploadItem"
          >
            <div className="btn btnCircle_default">
              <i className="ri-add-line" />
            </div>
          </button>
        </div>

        {/* Últimos dois itens */}
        {menuItems.slice(2).map((item, index) => (
          <div className="item_link" key={index + 2}>
            <Link to={item.url} className="btn btn_navLink" aria-label="btnNavigation">
              <div className="icon_current">
                <img src={item.icon} alt={item.title} style={{ width: '30px', height: '30px' }} />
                <span>{item.title}</span>
              </div>
            </Link>
          </div>
        ))}

      </div>
    </footer>
  );
};

export default Menu;

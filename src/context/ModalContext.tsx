// ModalContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';
import Header from '../components/Header';

type ModalContextType = {
  showModal: (content: ReactNode) => void;
  hideModal: () => void;
};

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) throw new Error('useModal must be used within a ModalProvider');
  return context;
};

export const ModalProvider = ({ children }: { children: ReactNode }) => {
  const [modalContent, setModalContent] = useState<ReactNode>(null);
  const [show, setShow] = useState(false);

  const showModal = (content: ReactNode) => {
    setModalContent(content);
    setShow(true);
  };

  const hideModal = () => setShow(false);

  return (
    <ModalContext.Provider value={{ showModal, hideModal }}>
      {children}
      {show && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)', width: '100%', height: '100%' }}>
          <div className="modal-dialog" style={{ height: '100%' }}>
            <div className="modal-content" style={{ height: '100%' }}>
              <header className="default heade-sticky">
                <div className="un-title-page">
                  <img style={{ width: '32px', height: '32px' }} src="/images/logo.png" alt="Ícone" className="icon-title"></img>
                  <h1>Abelhas App</h1>
                </div>
                <div className="un-block-right">
                  <div className="un-user-profile">
                    <button onClick={hideModal} className="btn effect-click bg-yellow text-white rounded-pill mb-1 mt-1 end-0" style={{ zIndex: 9999, fontSize: '20px' }} data-bs-dismiss="modal">
                      <i className="fas fa-arrow-left" style={{ fontSize: '20px' }}></i> Voltar
                    </button>
                  </div>
                </div>
              </header>
              <div className="modal-body">
                {modalContent}
              </div>
            </div>
          </div>
        </div>
      )}
    </ModalContext.Provider>
  );
};
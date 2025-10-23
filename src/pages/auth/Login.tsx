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
    useIonRouter,
    IonInput
} from '@ionic/react';
import { SocialLogin } from '@capgo/capacitor-social-login';
import { useParams } from 'react-router';
import Auth from '../../services/Auth';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import { Link, useHistory } from 'react-router-dom';
import Loader from '../../components/Loader';
const Login: React.FC = () => {
    const router = useIonRouter();
    const [scale, setScale] = useState<number>(1);
    const { name } = useParams<{ name: string; }>();
    const [loading, setLoading] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { login, isAuthenticated } = useAuth();
    const history = useHistory();

    useEffect(() => {
        document.getElementById('loaderPage').style.display = 'none';
    }, []);

    // Handlers for input changes
    const handleUsernameChange = (event: any) => {
        setUsername(event.target.value);
    };

    const handlePasswordChange = (event: any) => {
        setPassword(event.target.value);
    };


    const handleSubmit = (e: any) => {
        e.preventDefault();
        Auth.login({ email: username, password: password }).then(
            (response: any) => {
                console.log(response)
                if (response.success == true) {
                    login(response)
                    history.push("/")
                }
            },
            (error: any) => {
                console.log(error)
            }
        );
    };

    const loginWithGoogle = async () => {
        try {
            await SocialLogin.initialize({
                google: {
                    webClientId: '632738728522-dogkclfqksnp9eb8b5lmmsed46ak6d3b.apps.googleusercontent.com',        // Required for Android and Web
                }
            });
            const result = await SocialLogin.login({
                provider: 'google',
                options: {
                    scopes: ['email', 'profile'],
                },
            });

            // Isso é seu oauthToken
            const idToken = result.idToken;

            // Envia para backend Laravel
            handleSocialLogin('google', idToken)

            // Salvar token e user...
        } catch (err) {
            console.error('Erro ao logar com Google:', err);
        }
    };

    const handleSocialLogin = (provider: string, token: string) => {
        if (!['google', 'facebook'].includes(provider)) {
            return false;
        }

        Auth.socialLogin({
            provider: provider, // ou 'facebook'
            token: token
        }).then(
            (response: any) => {
                if (response.success == true) {
                    login(response)
                    history.push("/")
                }
            },
            (error: any) => {
                console.log(error)
            }
        );
    };




    return (
        <>
            <div className="space-sticky" />
            <section className="account-section padding-20">
                <div className="display-title">
                    <h1>Efetuar Login</h1>
                </div>

                {/* <div className="dividar_or mb-3">
                    <span>login através das redes sociais</span>
                </div>


                <a href="#" onClick={() => {
                    handleSocialLogin('facebook')
                }} className="btn btn-md-arrow text-primary border border-solid border-primary color-primary w-100 mt-3" style={{ justifyContent: 'center' }}>
                    <div className="ico">
                        <i className="ri-facebook-circle-fill color-primary" />
                    </div>
                    <p>
                        Login Facebook
                    </p>
                </a>


                <a href="#" onClick={loginWithGoogle} className="btn btn-md-arrow text-red border border-solid border-red color-red w-100 mt-3" style={{ justifyContent: 'center' }}>
                    <div className="ico ">
                        <i className="fa-brands fa-google color-red" />
                    </div>
                    <p>
                        Login Google
                    </p>
                </a> */}

                <div className="dividar_or mt-5">
                    <span>digite login e senha</span>
                </div>
                <div className="content__form margin-t-24">
                    <form>
                        <div className="form-group icon-left">
                            <label>Email</label>
                            <div className="input_group">
                                <input
                                    type="email"
                                    className="form-control"
                                    placeholder='example@mail.com'
                                    value={username}
                                    onChange={handleUsernameChange}
                                    required
                                />
                                <div className="icon">
                                    <i className="ri-mail-open-line" />
                                </div>
                            </div>
                        </div>
                        <div className="form-group icon-left">
                            <label>Senha</label>
                            <div className="input_group">
                                <input
                                    type="password"
                                    className="form-control"
                                    placeholder='Digite sua senha'
                                    value={password}
                                    onChange={handlePasswordChange}
                                    required
                                />
                                <div className="icon">
                                    <i className="ri-lock-password-line" />
                                </div>
                            </div>
                            <a
                                href="page-reset-password.html"
                                className="text-primary size-13 margin-t-14 d-block text-decoration-none weight-500"
                            >
                                Esqueceu a senha?
                            </a>
                        </div>
                        <Loader active={loading} />
                    </form>
                    <a href="#" className="btn btn-md-arrow bg-primary text-white w-100 mt-3 mb-5" onClick={(e: any) => {
                        handleSubmit(e)
                    }} style={{ justifyContent: 'center' }}>
                        <p >
                            Efetuar Login
                        </p>
                    </a>
                </div>
                <div className="dividar_or mt-3 mb-3">
                    <span>Ainda não é usuário?</span>
                </div>
                <Link to={'/signup'} className="btn btn-md-arrow text-dark border border-solid border-primary color-primary w-100 mt-3" style={{ justifyContent: 'center' }}>
                    <div className="ico text-dark ml-2">
                        <i className="fas fa-user-plus" style={{ fontSize: '15px' }} />
                    </div>
                    <p>
                        Cadastre-se
                    </p>
                </Link>
            </section>
        </>
    );
};

export default Login;

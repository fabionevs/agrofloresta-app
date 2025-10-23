// pages/auth/Signup.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';
import SignupService from '../../services/Signup';
import { useAuth } from '../../context/AuthContext';
import { IonCheckbox, IonItem } from '@ionic/react';

const USERNAME_REGEX = /^[a-z0-9._]+$/; // letras, números, ponto e underscore

const Signup: React.FC = () => {
    const history = useHistory();
    const { login } = useAuth();
    const ref = useRef<HTMLAnchorElement>(null);

    // username = name (mantém compatibilidade com API atual)
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [avatar, setAvatar] = useState<File | null>(null);

    const [loading, setLoading] = useState(false);
    const [errMsg, setErrMsg] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<{ [k: string]: string }>({});
    const [isTouched, setIsTouched] = useState<boolean>(false);
    const [isValid, setIsValid] = useState<boolean | undefined>();

    // checagem de username
    const [checkingUsername, setCheckingUsername] = useState(false);
    const [usernameExists, setUsernameExists] = useState<boolean | null>(null);
    const usernameValid = !!name && USERNAME_REGEX.test(name);

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const formRef = useRef<HTMLFormElement | null>(null);

    // esconde loader se existir
    useEffect(() => {
        const el = document.getElementById('loaderPage');
        if (el) el.style.display = 'none';
    }, []);

    // preview local do avatar
    const previewUrl = useMemo(() => {
        if (!avatar) return null;
        return URL.createObjectURL(avatar);
    }, [avatar]);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    // debounce: checar username via service (GET /check-username?username=...)
    useEffect(() => {
        if (!name || !usernameValid) {
            setUsernameExists(null);
            setCheckingUsername(false);
            return;
        }

        const t = setTimeout(async () => {
            setCheckingUsername(true);
            try {
                const data = await SignupService.checkUsername({ username: name });
                setUsernameExists(!!data?.exists);
            } catch (e) {
                console.error('Erro ao verificar username', e);
                setUsernameExists(null);
            } finally {
                setCheckingUsername(false);
            }
        }, 500);

        return () => clearTimeout(t);
    }, [name, usernameValid]);

    const handlePickAvatar = () => fileInputRef.current?.click();

    const handleFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!/image\/(png|jpeg|jpg|webp)/.test(file.type)) {
            setErrMsg('Escolha uma imagem PNG/JPG/WEBP.');
            return;
        }
        if (file.size > 200 * 1024 * 1024) {
            setErrMsg('Máximo de 200MB.');
            return;
        }

        setErrMsg(null);
        setFieldErrors((p) => ({ ...p, avatar: '' }));
        setAvatar(file);
    };

    const handleClearAvatar = () => {
        setAvatar(null);
        setFieldErrors((p) => ({ ...p, avatar: '' }));
    };

    const validateCheckbox = (event: CheckboxCustomEvent<{ checked: boolean }>) => {
        setIsTouched(true);
        setIsValid(event.detail.checked);
    };



    const handleSubmit: React.FormEventHandler = async (e) => {
        e.preventDefault();
        setErrMsg(null);
        setFieldErrors({});

        if (!name.trim() || !email.trim() || !password.trim()) {
            setErrMsg('Preencha username, e-mail e senha.');
            return;
        }
        if (!usernameValid) {
            setErrMsg('Username inválido. Use apenas letras, números, ponto e underscore.');
            return;
        }
        if (checkingUsername) {
            setErrMsg('Aguarde a verificação do username.');
            return;
        }
        if (usernameExists) {
            setErrMsg('Esse nome de usuário já está em uso.');
            setFieldErrors((p) => ({ ...p, name: 'Esse nome de usuário já está em uso.' }));
            return;
        }
        if (password.length < 6) {
            setErrMsg('A senha deve ter pelo menos 6 caracteres.');
            setFieldErrors((p) => ({ ...p, password: 'A senha deve ter pelo menos 6 caracteres.' }));
            return;
        }

        setLoading(true);
        try {
            // Envia tudo no register (FormData com avatar)
            const fd = new FormData();
            fd.append('name', name);      // username
            fd.append('email', email);
            fd.append('password', password);

            if (avatar) fd.append('avatar', avatar);

            const res = await SignupService.register(fd);
            if (!res?.success) {
                throw new Error(res?.message || 'Falha ao registrar.');
            }

            await login(res);

            if (!res?.user?.email_verified) {
                let url = `/verify-email?email=${encodeURIComponent(res?.user?.email || email)}`;

                if (isValid) {
                    url += `&apiary=true`;
                }

                history.replace(url);
                return;
            }

            history.push('/');
        } catch (err: any) {
            console.error(err);

            const data = err?.response?.data;
            const apiErrors = data?.errors;

            if (apiErrors && typeof apiErrors === 'object') {
                const mapped: { [k: string]: string } = {};
                Object.keys(apiErrors).forEach((k) => {
                    const arr = apiErrors[k];
                    if (Array.isArray(arr) && arr.length) mapped[k] = arr[0];
                });

                // compat: se backend usar "username" em vez de "name"
                if (mapped.username && !mapped.name) mapped.name = mapped.username;

                setFieldErrors(mapped);

                const firstError =
                    data?.message ||
                    Object.values(mapped)?.[0] ||
                    'Não foi possível completar o registro.';
                setErrMsg(firstError);
            } else {
                setErrMsg(data?.message || err?.message || 'Não foi possível completar o registro.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleFooterSubmit = (e: React.MouseEvent) => {
        e.preventDefault();
        formRef.current?.requestSubmit();
    };

    const canSubmit =
        !!name &&
        usernameValid &&
        usernameExists === false &&
        !!email &&
        !!password &&
        password.length >= 6 &&
        !checkingUsername &&
        !loading;

    return (
        <>
            <div className="space-sticky" />

            <section className="account-section padding-20" style={{ marginBottom: '200px' }}>
                <div className="display-title text-center">
                    <h1>Crie sua conta</h1>
                </div>

                {/* Avatar */}
                <div className="d-flex flex-column align-items-center my-3">
                    <div
                        className="position-relative rounded-circle p-1"
                        style={{
                            width: 116,
                            height: 116,
                            background:
                                'radial-gradient(circle at 30% 30%, rgba(255,0,132,.18), transparent 60%), linear-gradient(135deg,#f58529,#dd2a7b,#8134af,#515bd4)',
                            cursor: 'pointer',
                        }}
                        onClick={handlePickAvatar}
                    >
                        <div
                            className="bg-white rounded-circle w-100 h-100 d-flex align-items-center justify-content-center overflow-hidden"
                            style={{ border: '4px solid #fff' }}
                        >
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt="Avatar"
                                    className="w-100 h-100"
                                    style={{ objectFit: 'cover' }}
                                />
                            ) : (
                                <div
                                    className="d-flex align-items-center justify-content-center"
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        background: '#e9eef5',
                                        color: '#556',
                                        fontWeight: 700,
                                        letterSpacing: 1,
                                        fontSize: 24,
                                    }}
                                >
                                    {(name || 'Usuário')
                                        .split(' ')
                                        .slice(0, 2)
                                        .map((s) => s.charAt(0).toUpperCase())
                                        .join('')}
                                </div>
                            )}
                        </div>

                        {/* bolinha da câmera */}
                        <div
                            className="position-absolute d-flex align-items-center justify-content-center rounded-circle bg-primary text-white"
                            style={{
                                width: 36,
                                height: 36,
                                right: -6,
                                bottom: -6,
                                border: '3px solid #fff',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.16)',
                                pointerEvents: 'none',
                            }}
                        >
                            <i className="ri-camera-line"></i>
                        </div>
                    </div>

                    {avatar ? (
                        <button
                            type="button"
                            className="btn btn-link text-muted small mt-2"
                            onClick={handleClearAvatar}
                        >
                            Remover foto
                        </button>
                    ) : (
                        <div className="text-secondary small mt-2">Toque para escolher sua foto</div>
                    )}

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                        capture="environment"
                    />
                </div>

                {/* Form */}
                <div className="content__form margin-t-24">
                    <form ref={formRef} onSubmit={handleSubmit}>
                        {/* USERNAME */}
                        <div className="form-group icon-left mb-3">
                            <label className="form-label">Username</label>
                            <div className="input_group position-relative">
                                <input
                                    type="text"
                                    className={`form-control ${fieldErrors.name ? 'is-invalid' : ''}`}
                                    placeholder="ex: joaosilva"
                                    value={name}
                                    onChange={(e) => {
                                        const value = e.target.value.toLowerCase().replace(/\s+/g, '');
                                        const sanitized = value.replace(/[^a-z0-9._]/g, '');
                                        setName(sanitized);
                                        setFieldErrors((p) => ({ ...p, name: '' }));
                                    }}
                                    onFocus={() => setFieldErrors((p) => ({ ...p, name: '' }))}
                                    autoComplete="username"
                                    required
                                />
                                <div className="icon">
                                    <i className="ri-user-3-line" />
                                </div>

                                <span className="position-absolute end-0 top-50 translate-middle-y me-2">
                                    {checkingUsername && usernameValid ? (
                                        <i className="fas fa-spinner fa-spin text-secondary" />
                                    ) : usernameExists === false && usernameValid ? (
                                        <i className="fas fa-check text-success" />
                                    ) : usernameExists === true && usernameValid ? (
                                        <i className="fas fa-times text-danger" />
                                    ) : null}
                                </span>
                            </div>
                            <div className="feedback-text">
                                O nome de usuário deve ser único e conter apenas letras, números e ponto/underscore.
                            </div>
                            {fieldErrors.name && (
                                <div className="invalid-feedback d-block">{fieldErrors.name}</div>
                            )}
                        </div>

                        {/* EMAIL */}
                        <div className="form-group icon-left mb-3">
                            <label className="form-label">Email</label>
                            <div className="input_group position-relative">
                                <input
                                    type="email"
                                    className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                                    placeholder='e.g. "example@mail.com"'
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        setFieldErrors((p) => ({ ...p, email: '' }));
                                    }}
                                    onFocus={() => setFieldErrors((p) => ({ ...p, email: '' }))}
                                    autoComplete="email"
                                    required
                                />
                                <div className="icon">
                                    <i className="ri-mail-open-line" />
                                </div>
                            </div>
                            {fieldErrors.email && (
                                <div className="invalid-feedback d-block">{fieldErrors.email}</div>
                            )}
                        </div>

                        {/* SENHA */}
                        <div className="form-group icon-left mb-2">
                            <label className="form-label">Senha</label>
                            <div className="input_group position-relative">
                                <input
                                    type="password"
                                    className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                                    placeholder="mínimo 6 caracteres"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setFieldErrors((p) => ({ ...p, password: '' }));
                                    }}
                                    onFocus={() => setFieldErrors((p) => ({ ...p, password: '' }))}
                                    autoComplete="new-password"
                                    minLength={6}
                                    required
                                />
                                <div className="icon">
                                    <i className="ri-lock-password-line" />
                                </div>
                            </div>
                            <div className="feedback-text">
                                A senha deve ter pelo menos <span className="text-dark">6 caracteres</span>.
                            </div>
                            {fieldErrors.password && (
                                <div className="invalid-feedback d-block">{fieldErrors.password}</div>
                            )}
                        </div>

                        {/* Erro geral */}
                        {errMsg && (
                            <div className="alert alert-danger mt-3" role="alert">
                                {errMsg}
                            </div>
                        )}

                        {/* botão escondido para submit via footer */}

                        <IonCheckbox
                            ref={ref}
                            style={{ marginTop: 30, marginLeft: 10 }}
                            labelPlacement="end"         // texto à direita (mais legível)
                            justify="start"              // alinhamento do conjunto
                            mode="md"                    // visual mais moderno (opcional)
                            className={`cb-hero ${isTouched ? 'ion-touched' : ''} ${isValid === false ? 'ion-invalid' : isValid ? 'ion-valid' : ''
                                }`}
                            onIonChange={(e) => validateCheckbox(e)}
                        >
                            Marque se você é Apiário ou Meliponário 🐝🍯
                        </IonCheckbox>

                        {/* dica de erro opcional */}
                        {isTouched && isValid === false && (
                            <div className="cb-hint">Obrigatório para perfis de produtores.</div>
                        )}

                        <button type="submit" style={{ display: 'none' }} disabled={!canSubmit} />
                    </form>
                    <a
                        href="#"
                        className={`btn btn-sm-arrow bg-primary w-100 mt-5 ${(!canSubmit || loading) ? 'disabled' : ''}`}
                        onClick={handleFooterSubmit}
                    >
                        <p>{loading ? 'Criando...' : 'Criar Conta'}</p>
                        <div className="ico">
                            <i className="ri-arrow-drop-right-line" />
                        </div>
                    </a>
                </div>
            </section>

            {/* Footer */}
        </>
    );
};

export default Signup;

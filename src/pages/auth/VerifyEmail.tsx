// pages/auth/VerifyEmail.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import EmailVerifyService from '../../services/EmailVerifyService';

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

const VerifyEmail: React.FC = () => {
  const history = useHistory();
  const query = useQuery();

  const [email, setEmail] = useState<string>(query.get('email') || '');
  const [apiary, setApiary] = useState<string>(query.get('apiary') || '');
  const [code, setCode] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ [k: string]: string }>({});

  // cooldown para reenviar código
  const COOLDOWN_SECONDS = 60;
  const [cooldown, setCooldown] = useState<number>(0);
  const cooldownRef = useRef<number>(0);

  useEffect(() => {
    const el = document.getElementById('loaderPage');
    if (el) el.style.display = 'none';
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    cooldownRef.current = cooldown;
    const t = setInterval(() => {
      cooldownRef.current -= 1;
      setCooldown(cooldownRef.current);
      if (cooldownRef.current <= 0) clearInterval(t);
    }, 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  // opcional: auto-foco em campo código
  const codeInputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    codeInputRef.current?.focus();
  }, []);

  const handleSubmit: React.FormEventHandler = async (e) => {
    e.preventDefault();
    setErrMsg(null);
    setFieldErrors({});

    if (!email.trim() || !code.trim()) {
      setErrMsg('Informe o e-mail e o código de verificação.');
      return;
    }

    setLoading(true);
    try {
      const data = await EmailVerifyService.verify({ email: email.trim(), code: code.trim() });

      if (!data?.success) {
        throw new Error(data?.message || 'Não foi possível verificar o e-mail.');
      }
      if (apiary !== '') {
        history.replace('/apiaries/create');
        return;
      }

      // sucesso — redireciona para home (ou para login, se preferir)
      history.replace('/');
    } catch (err: any) {
      // blindagem contra ausência de response
      const data = err?.response?.data ?? null;
      const apiErrors = data?.errors;

      if (apiErrors && typeof apiErrors === 'object') {
        const mapped: { [k: string]: string } = {};
        Object.keys(apiErrors).forEach((k) => {
          const arr = apiErrors[k];
          if (Array.isArray(arr) && arr.length) mapped[k] = arr[0];
        });
        setFieldErrors(mapped);

        const firstError =
          data?.message ||
          Object.values(mapped)?.[0] ||
          'Não foi possível verificar o e-mail.';
        setErrMsg(firstError);
      } else {
        setErrMsg(data?.message || err?.message || 'Falha ao conectar. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setErrMsg(null);
    setFieldErrors({});

    if (!email.trim()) {
      setFieldErrors((p) => ({ ...p, email: 'Informe seu e-mail.' }));
      setErrMsg('Informe seu e-mail para reenviar o código.');
      return;
    }
    if (cooldown > 0) return;

    setResending(true);
    try {
      const data = await EmailVerifyService.resend({ email: email.trim() });

      if (!data?.success) {
        throw new Error(data?.message || 'Não foi possível reenviar o código.');
      }

      // inicia cooldown
      setCooldown(COOLDOWN_SECONDS);
    } catch (err: any) {
      const data = err?.response?.data ?? null;
      const apiErrors = data?.errors;
      if (apiErrors && typeof apiErrors === 'object') {
        const mapped: { [k: string]: string } = {};
        Object.keys(apiErrors).forEach((k) => {
          const arr = apiErrors[k];
          if (Array.isArray(arr) && arr.length) mapped[k] = arr[0];
        });
        setFieldErrors(mapped);
        setErrMsg(
          data?.message || Object.values(mapped)?.[0] || 'Não foi possível reenviar o código.'
        );
      } else {
        setErrMsg(data?.message || err?.message || 'Falha ao conectar. Tente novamente.');
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <div className="space-sticky" />

      <section className="account-section padding-20">
        <div className="display-title text-center">
          <h1>Verifique seu e-mail</h1>
          <p className="text-muted">Enviamos um código de verificação para o seu e-mail.</p>
        </div>

        <div className="content__form margin-t-24">
          <form onSubmit={handleSubmit}>
            {/* EMAIL */}
            <div className="form-group icon-left mb-3">
              <label className="form-label">E-mail</label>
              <div className="input_group position-relative">
                <input
                  type="email"
                  className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                  placeholder='ex: "example@mail.com"'
                  value={email}
                  disabled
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

            {/* CÓDIGO */}
            <div className="form-group icon-left mb-3">
              <label className="form-label">Código de verificação</label>
              <div className="input_group position-relative">
                <input
                  ref={codeInputRef}
                  type="text"
                  className={`form-control ${fieldErrors.code ? 'is-invalid' : ''}`}
                  placeholder="Digite o código recebido"
                  value={code}
                  onChange={(e) => {
                    // se for numérico no backend: e.target.value.replace(/\D/g, '')
                    setCode(e.target.value.trim());
                    setFieldErrors((p) => ({ ...p, code: '' }));
                  }}
                  onFocus={() => setFieldErrors((p) => ({ ...p, code: '' }))}
                  autoComplete="one-time-code"
                  required
                />
                <div className="icon">
                  <i className="ri-shield-check-line" />
                </div>

                {/* status opcional */}
                {loading && (
                  <span className="position-absolute end-0 top-50 translate-middle-y me-2">
                    <i className="fas fa-spinner fa-spin text-secondary" />
                  </span>
                )}
              </div>
              {fieldErrors.code && (
                <div className="invalid-feedback d-block">{fieldErrors.code}</div>
              )}
            </div>

            {/* Ações */}
            <div className="d-flex align-items-center gap-2 mb-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                title="Confirmar"
              >
                {loading ? 'Verificando...' : 'Confirmar'}
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleResend}
                disabled={resending || cooldown > 0}
                title="Reenviar código"
              >
                {resending ? 'Enviando...' : cooldown > 0 ? `Reenviar em ${cooldown}s` : 'Reenviar código'}
              </button>
            </div>

            {/* Erro geral */}
            {errMsg && (
              <div className="alert alert-danger mt-3" role="alert">
                {errMsg}
              </div>
            )}
          </form>
        </div>
      </section>
    </>
  );
};

export default VerifyEmail;

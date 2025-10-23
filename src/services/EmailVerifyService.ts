import api from './Api';

type VerifyPayload = { email: string; code: string };
type ResendPayload = { email: string };

const verify = (payload: VerifyPayload) => {
  // ajuste a rota conforme seu backend
  // ex: POST /auth/verify-email-code
  return api.post('/email/verify-code', payload).then(res => res.data);
};

const resend = (payload: ResendPayload) => {
  // ex: POST /verify-email/send
  return api.post('/email/resend-code', payload).then(res => res.data);
};

export default {
  verify,
  resend,
};
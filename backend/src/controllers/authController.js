import * as auth from '../services/authService.js';

export const register = async (req, res) => res.status(201).json({ data: await auth.register(req.valid.body) });
export const login = async (req, res) => res.json({ data: await auth.login(req.valid.body) });
export const me = (req, res) => res.json({ data: req.user });

export async function logout(req, res) {
  await auth.logout(req.sessionId);
  res.status(204).end();
}
export const updateProfile = async (req, res) => res.json({ data: await auth.updateProfile(req.user.id, req.valid.body) });
export async function changePassword(req, res) {
  await auth.changePassword(req.user.id, req.sessionId, req.valid.body);
  res.status(204).end();
}
export async function forgotPassword(req, res) {
  await auth.requestPasswordReset(req.valid.body);
  res.json({ data: { message: 'Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha.' } });
}
export async function resetPassword(req, res) {
  await auth.resetPassword(req.valid.body);
  res.status(204).end();
}

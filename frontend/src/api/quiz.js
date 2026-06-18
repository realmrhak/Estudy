import { apiClient, unwrap } from './client';

export const quizApi = {
  categories: () => unwrap(apiClient.get('/categories')),
  start: (payload) => unwrap(apiClient.post('/quiz/start', payload)),
  answer: (payload) => unwrap(apiClient.post('/quiz/answer', payload)),
  skip: (payload) => unwrap(apiClient.post('/quiz/skip', payload)),
  finish: (id) => unwrap(apiClient.post(`/quiz/${id}/finish`)),
  getAttempt: (id) => unwrap(apiClient.get(`/quiz/${id}`)),
  myHistory: () => unwrap(apiClient.get('/quiz/history/me')),
};

export const leaderboardApi = {
  global: (period = 'all') => unwrap(apiClient.get('/leaderboard', { params: { period } })),
  byCategory: (categoryId) => unwrap(apiClient.get(`/leaderboard/category/${categoryId}`)),
};

export const analyticsApi = {
  me: () => unwrap(apiClient.get('/analytics/me')),
  adminOverview: () => unwrap(apiClient.get('/analytics/admin/overview')),
};

export const adminApi = {
  listQuestions: (params) => unwrap(apiClient.get('/admin/questions', { params })),
  createQuestion: (payload) => unwrap(apiClient.post('/admin/questions', payload)),
  updateQuestion: (id, payload) => unwrap(apiClient.patch(`/admin/questions/${id}`, payload)),
  deleteQuestion: (id) => unwrap(apiClient.delete(`/admin/questions/${id}`)),
  listUsers: (params) => unwrap(apiClient.get('/admin/users', { params })),
  moderate: (id, action) => unwrap(apiClient.post(`/admin/users/${id}/moderate`, { action })),
  audit: () => unwrap(apiClient.get('/admin/audit')),
  createCategory: (payload) => unwrap(apiClient.post('/categories', payload)),
  updateCategory: (id, payload) => unwrap(apiClient.patch(`/categories/${id}`, payload)),
  deleteCategory: (id) => unwrap(apiClient.delete(`/categories/${id}`)),
};

export const multiplayerApi = {
  create: (payload) => unwrap(apiClient.post('/multiplayer', payload)),
  join: (code) => unwrap(apiClient.post('/multiplayer/join', { code })),
  get: (id) => unwrap(apiClient.get(`/multiplayer/${id}`)),
  start: (id) => unwrap(apiClient.post(`/multiplayer/${id}/start`)),
  answer: (id, payload) => unwrap(apiClient.post(`/multiplayer/${id}/answer`, payload)),
};

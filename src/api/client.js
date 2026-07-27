const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.0.4:8000';

/**
 * Traduce los errores de FastAPI (que usan {detail: "..."} o
 * {detail: [{msg: "..."}]} para errores 422 de Pydantic) a un string legible.
 */
function extractErrorMessage(body, fallback) {
  if (!body) return fallback;
  const { detail } = body;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => d.msg || JSON.stringify(d)).join(' · ');
  }
  return fallback;
}

async function request(path, { method = 'GET', body, token, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) {
    // /auth/login usa OAuth2PasswordRequestForm -> x-www-form-urlencoded
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    payload = new URLSearchParams(form).toString();
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Revisa tu conexión o la URL de la API.');
  }

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    // sin cuerpo JSON (ej. 204, o error de red ya lanzado arriba)
  }

  if (!res.ok) {
    throw new Error(extractErrorMessage(data, `Error ${res.status}`));
  }
  return data;
}

export const api = {
  // ---- Auth ----
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (username, password) =>
    request('/auth/login', { method: 'POST', form: { username, password } }),
  me: (token) => request('/users/me', { token }),

  // ---- Subjects ----
  listSubjects: () => request('/subjects'),
  createSubject: (payload, token) => request('/subjects', { method: 'POST', body: payload, token }),

  // ---- Discovery ----
  searchTutors: ({ subject, minRating, dayOfWeek } = {}) => {
    const params = new URLSearchParams();
    if (subject) params.set('subject', subject);
    if (minRating) params.set('min_rating', minRating);
    if (dayOfWeek) params.set('day_of_week', dayOfWeek);
    const qs = params.toString();
    return request(`/tutors/search${qs ? `?${qs}` : ''}`);
  },
  getTutorAvailability: (tutorUserId) => request(`/tutors/${tutorUserId}/availability`),
  getTutorReviews: (tutorUserId) => request(`/tutors/${tutorUserId}/reviews`),

  // ---- Bookings ----
  createBooking: (payload, token) =>
    request('/bookings', { method: 'POST', body: payload, token }),
  listMyBookings: (token) => request('/bookings/me', { token }),
  cancelBooking: (bookingId, token) =>
    request(`/bookings/${bookingId}/cancel`, { method: 'PATCH', token }),
  rescheduleBooking: (bookingId, payload, token) =>
    request(`/bookings/${bookingId}/reschedule`, { method: 'PATCH', body: payload, token }),

  // ---- Reviews ----
  createReview: (payload, token) => request('/reviews', { method: 'POST', body: payload, token }),

  // ---- Student profile ----
  getMyStudentProfile: (token) => request('/students/me/profile', { token }),
  updateMyStudentProfile: (payload, token) =>
    request('/students/me/profile', { method: 'PUT', body: payload, token }),

  // ---- Tutor profile & availability ----
  getMyTutorProfile: (token) => request('/tutors/me/profile', { token }),
  updateMyTutorProfile: (payload, token) =>
    request('/tutors/me/profile', { method: 'PUT', body: payload, token }),
  addMyAvailability: (payload, token) =>
    request('/tutors/me/availability', { method: 'POST', body: payload, token }),

  // ---- Booking lifecycle (tutor side) ----
  acceptBooking: (bookingId, token) =>
    request(`/bookings/${bookingId}/accept`, { method: 'PATCH', token }),
  declineBooking: (bookingId, token) =>
    request(`/bookings/${bookingId}/decline`, { method: 'PATCH', token }),
  completeBooking: (bookingId, token) =>
    request(`/bookings/${bookingId}/complete`, { method: 'PATCH', token }),
};

export { API_URL };

// One axios instance used by all pages
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// add the JWT token to every request
api.interceptors.request.use(function (config) {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

// gets the error message from a failed request
export function getError(err) {
  if (err.response && err.response.data && err.response.data.message) {
    return err.response.data.message;
  }
  return 'Something went wrong. Is the server running?';
}

// downloads a file (csv / pdf) with the token and saves or opens it
export async function downloadFile(url, params, filename, openInTab) {
  const res = await api.get(url, { params: params, responseType: 'blob' });
  const blobUrl = window.URL.createObjectURL(res.data);

  if (openInTab) {
    window.open(blobUrl, '_blank');
    return;
  }

  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(blobUrl);
}

export default api;

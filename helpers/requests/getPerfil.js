import http from 'k6/http';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');

function consultarPerfil(token){
  return http.get(
    `${BASE_URL}/users/me`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
}

export default consultarPerfil;

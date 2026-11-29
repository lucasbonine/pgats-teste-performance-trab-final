import http from 'k6/http';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');

function cadastrarUsuario(usuario){
  return http.post(
    `${BASE_URL}/auth/register`,
    JSON.stringify(usuario),
    {
      headers: {
        'Content-Type': 'application/json'
      }
    }
  );
}

export default cadastrarUsuario;

import http from 'k6/http';
import { check } from 'k6';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');

function realizarLogin(email, senha){
  let resLogin = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({
      email: email,
      password: senha
    }),
    {
      headers: {
        'Content-Type': 'application/json'
      }
    }
  );

  check(resLogin, {
    '/post auth/login - O statuscode deve ser 200': (r) => r.status === 200
  });

  return resLogin.json('token');
}

export default realizarLogin;

import { sleep, check } from 'k6';
import exec from 'k6/execution';
import { SharedArray } from 'k6/data';
import { Trend, Counter, Rate, Gauge } from 'k6/metrics';
import realizarLogin from '../helpers/requests/login.js';
import cadastrarUsuario from '../helpers/requests/cadastrarUsuario.js';
import consultarPerfil from '../helpers/requests/getPerfil.js';

let userPassword = __ENV.USER_PASSWORD || '123456';
let thinkTime = Number(__ENV.THINK_TIME || 0.5);

let postUsersDuration = new Trend('post_users_duration');
let postUsersReqs = new Counter('post_users_reqs');
let postUsersFailed = new Rate('post_users_failed');
let postUsersLastBodyLength = new Gauge('post_users_last_body_length');

let getPerfilDuration = new Trend('get_perfil_duration');
let getPerfilReqs = new Counter('get_perfil_reqs');
let getPerfilFailed = new Rate('get_perfil_failed');
let getPerfilLastBodyLength = new Gauge('get_perfil_last_body_length');

let usuarios = new SharedArray('usuarios', function(){
  return JSON.parse(open('../data/massaDeDados.json'));
});

export let options = {
  scenarios: {
    ramp_vu: {
      executor: 'ramping-vus',
      stages: [
        { duration: '5s', target: 5 }, // Sobe para 5 VUs.
        { duration: '10s', target: 5 }, // Mantém 5 VUs.
        { duration: '5s', target: 0 } // Reduz para 0 VUs.
      ],
      gracefulStop: '10s'
    }
  },
  thresholds: {
    http_req_duration: [
      { threshold: 'avg<=200', abortOnFail: true },
      { threshold: 'p(95)<=250', abortOnFail: true },
      { threshold: 'max<=400', abortOnFail: true }
    ],
    http_req_failed: ['rate<=0.01'],
    http_reqs: ['count<=200'],
    vus_max: ['value<=5'],
    checks: ['rate>=0.99'],
    post_users_duration: ['p(95)<=250'],
    post_users_reqs: ['count>0'],
    post_users_failed: ['rate<=0.01'],
    get_perfil_duration: ['p(95)<=250'],
    get_perfil_reqs: ['count>0'],
    get_perfil_failed: ['rate<=0.01']
  }
};

export function setup(){
  let token = realizarLogin('admin@ecommerce.local', '123456');
  sleep(thinkTime);
  return token;
}

export default function(data) {
  let nome = usuarios[Math.floor(Math.random() * usuarios.length)].name;

  let usuario = {
    name: `${nome}_${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}`,
    email: `${nome}_${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}@teste.local`,
    password: userPassword
  };

  let resPostUsers = cadastrarUsuario(usuario);

  check(resPostUsers, {
    '/post auth/register - O statuscode deve ser 201': (r) => r.status === 201
  });

  postUsersDuration.add(resPostUsers.timings.duration);
  postUsersReqs.add(1);
  postUsersFailed.add(resPostUsers.status <= 200 || resPostUsers.status >= 400);
  postUsersLastBodyLength.add(resPostUsers.body.length);

  sleep(thinkTime);

  let resPerfil = consultarPerfil(data);

  check(resPerfil, {
    '/get users/me - O statuscode deve ser 200': (r) => r.status === 200
  });

  getPerfilDuration.add(resPerfil.timings.duration);
  getPerfilReqs.add(1);
  getPerfilFailed.add(resPerfil.status < 200 || resPerfil.status >= 400);
  getPerfilLastBodyLength.add(resPerfil.body.length);

  sleep(thinkTime);
}

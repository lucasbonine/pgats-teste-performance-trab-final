import { check } from 'k6';
import { Trend, Counter, Rate, Gauge } from 'k6/metrics';
import listarProdutos from '../helpers/requests/getProdutos.js';

let getProdutosDuration = new Trend('get_produtos_duration');
let getProdutosReqs = new Counter('get_produtos_reqs');
let getProdutosFailed = new Rate('get_produtos_failed');
let getProdutosLastBodyLength = new Gauge('get_produtos_last_body_length');

export let options = {
  scenarios: {
    ramping_arrival: {
      executor: 'ramping-arrival-rate',
      startRate: 2,
      timeUnit: '1s',
      preAllocatedVUs: 15,
      maxVUs: 15,
      stages: [
        { target: 10, duration: '5s' }, // Sobe para 10 iterações/s.
        { target: 10, duration: '5s' }, // Mantém 10 iterações/s.
        { target: 0, duration: '5s' } // Reduz para 0 iterações/s.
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
    vus_max: ['value<=15'],
    checks: ['rate>=0.99'],
    get_produtos_duration: ['p(95)<=250'],
    get_produtos_reqs: ['count>0'],
    get_produtos_failed: ['rate<=0.01']
  }
};

export default function() {
  let resProdutos = listarProdutos();

  check(resProdutos, {
    '/get products - O statuscode deve ser 200': (r) => r.status === 200
  });

  getProdutosDuration.add(resProdutos.timings.duration);
  getProdutosReqs.add(1);
  getProdutosFailed.add(resProdutos.status < 200 || resProdutos.status >= 400);
  getProdutosLastBodyLength.add(resProdutos.body.length);
}

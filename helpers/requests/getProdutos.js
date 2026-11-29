import http from 'k6/http';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');

function listarProdutos(){
  return http.get(`${BASE_URL}/products`);
}

export default listarProdutos;

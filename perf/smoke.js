import http from 'k6/http';
import { check, sleep } from 'k6';

const baseURL = (__ENV.BASE_URL || 'http://localhost:3307').replace(/\/$/, '');

export const options = {
  vus: 2,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    'http_req_duration{endpoint:health}': ['p(95)<500'],
    'http_req_duration{endpoint:catalog}': ['p(95)<500'],
  },
};

export default function () {
  const health = http.get(`${baseURL}/api/health`, { tags: { endpoint: 'health' } });
  check(health, {
    'health endpoint returns 200': (response) => response.status === 200,
    'health response reports ok': (response) => response.json('status') === 'ok',
  }, { endpoint: 'health' });

  const catalog = http.get(`${baseURL}/api/products`, { tags: { endpoint: 'catalog' } });
  check(catalog, {
    'catalog endpoint returns 200': (response) => response.status === 200,
    'catalog response contains products': (response) => Array.isArray(response.json()) && response.json().length >= 2,
  }, { endpoint: 'catalog' });

  sleep(1);
}

const pactum = require('pactum');

const { spec } = pactum;

/** UUID da marca criada no cenário 02 (a API usa UUID nas rotas, não o id numérico) */
let brandId = '';

function setBearerFromEnv() {
  const token = process.env.API_TOKEN;
  if (token) {
    pactum.request.setDefaultHeaders({
      Authorization: `Bearer ${token}`,
    });
  }
}

describe('Elysium API — CRUD /brands', () => {
  beforeAll(() => {
    pactum.request.setBaseUrl('https://elysium-api.synapsee.com.br/api');
    setBearerFromEnv();
  });

  it('01 — POST /brands sem Authorization → 401', async () => {
    pactum.request.removeDefaultHeaders('Authorization');
    try {
      await spec()
        .post('/brands')
        .withJson({ name: 'teste', color: '#000000' })
        .expectStatus(401)
        .toss();
    } finally {
      setBearerFromEnv();
    }
  });

  describe('cenários autenticados (API_TOKEN)', () => {
    beforeAll(() => {
      if (!process.env.API_TOKEN) {
        throw new Error(
          'Defina a variável de ambiente API_TOKEN (JWT) para executar os cenários 02–10.',
        );
      }
    });

    it('02 — POST /brands com dados válidos → 201 e armazena id', async () => {
      const res = await spec()
        .post('/brands')
        .withJson({ name: 'teste', color: '#000000' })
        .expectStatus(201)
        .toss();
      brandId = res.body.uuid ?? res.body.id;
      expect(brandId).toBeTruthy();
    });

    it('03 — POST /brands sem name → erro de validação', async () => {
      const res = await spec()
        .post('/brands')
        .withJson({ color: '#000000' })
        .toss();
      expect([400, 422, 409]).toContain(res.statusCode);
    });

    it('04 — POST /brands sem color → API aceita (color opcional, 201)', async () => {
      const res = await spec()
        .post('/brands')
        .withJson({ name: 'teste' })
        .expectStatus(201)
        .toss();
      expect(res.body.name).toBe('teste');
      expect(res.body.color === null || res.body.color === undefined).toBe(true);
    });

    it('05 — GET /brands → 200, lista contém marca "teste"', async () => {
      const res = await spec().get('/brands').expectStatus(200).toss();
      const list = Array.isArray(res.body) ? res.body : res.body.data;
      expect(Array.isArray(list)).toBe(true);
      expect(list.some((item) => item.name === 'teste')).toBe(true);
    });

    it('06 — GET /brands/:id → 200 e dados da marca criada', async () => {
      const res = await spec()
        .get(`/brands/${brandId}`)
        .expectStatus(200)
        .toss();
      expect(res.body.name).toBe('teste');
      expect(res.body.color).toBe('#000000');
    });

    it('07 — GET /brands/:id inexistente → 404', async () => {
      await spec()
        .get('/brands/00000000-0000-0000-0000-000000000000')
        .expectStatus(404)
        .toss();
    });

    it('08 — PUT /brands/:id → 200 e corpo atualizado', async () => {
      const res = await spec()
        .put(`/brands/${brandId}`)
        .withJson({ name: 'teste2', color: '#eeb2b2' })
        .expectStatus(200)
        .toss();
      expect(res.body.name).toBe('teste2');
      expect(res.body.color).toBe('#eeb2b2');
    });

    it('09 — DELETE /brands/:id → 200 ou 204', async () => {
      const res = await spec().delete(`/brands/${brandId}`).toss();
      expect([200, 204]).toContain(res.statusCode);
    });

    it('10 — DELETE /brands/:id já removido → 404', async () => {
      await spec().delete(`/brands/${brandId}`).expectStatus(404).toss();
    });
  });
});

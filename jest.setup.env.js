/**
 * Carrega variáveis do arquivo `.env` na raiz antes dos testes (somente desenvolvimento local).
 * No GitHub Actions use o secret API_TOKEN — não commitar `.env`.
 */
require('dotenv').config({ path: '.env' });

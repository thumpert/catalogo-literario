#!/usr/bin/env node
const https = require('https');

const API_KEY = '70819_eaa595c268974673037e62a61401e032';

async function chamarIsbndb(endpoint, params = {}) {
  return new Promise((resolve, reject) => {
    const queryString = new URLSearchParams(params).toString();
    const url = `https://api2.isbndb.com${endpoint}${queryString ? '?' + queryString : ''}`;
    const req = https.get(url, { headers: { 'Authorization': API_KEY } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Parse error: ${e.message}`));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(30000, () => req.destroy());
  });
}

async function testar(nome) {
  try {
    const res = await chamarIsbndb('/publisher/' + encodeURIComponent(nome), { page: 1 });
    const total = res.total || 0;
    console.log(`"${nome}": ${total} livros`);
    if (total > 0 && res.books) {
      console.log(`  1º livro: ${res.books[0].title}`);
    }
  } catch (e) {
    console.log(`"${nome}": Erro - ${e.message}`);
  }
}

async function main() {
  console.log('Testando variações de Gutkind Verlag:\n');
  
  const variacoes = [
    'Gutkind Verlag',
    'Gutkind-Verlag',
    'gutkind verlag',
    'Gutkind',
    'Verlag Gutkind'
  ];

  for (const variacao of variacoes) {
    await testar(variacao);
  }

  console.log('\n\nTestando DBA:\n');
  const variacoesDBA = [
    'DBA',
    'DBA Editora',
    'DBA Ltda'
  ];

  for (const variacao of variacoesDBA) {
    await testar(variacao);
  }
}

main().catch(console.error);

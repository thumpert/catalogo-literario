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
          reject(e);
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
    console.log(`\n"${nome}": ${total} livros`);
    if (total > 0 && res.books && res.books.length > 0) {
      console.log('  Amostra de 5 livros:');
      res.books.slice(0, 5).forEach((b, i) => {
        console.log(`    ${i+1}. "${b.title || b.title_long}" (${b.date_published?.substring(0, 4)})`);
      });
    }
  } catch (e) {
    console.log(`"${nome}": Erro - ${e.message}`);
  }
}

async function main() {
  console.log('Testando variações de nome para DBA:\n');
  
  const variacoes = [
    'DBA',
    'DBA Editora',
    'DBA Editora Ltda',
    'DBA Ltda',
    'DBE Editora',
  ];

  for (const variacao of variacoes) {
    await testar(variacao);
  }
}

main().catch(console.error);

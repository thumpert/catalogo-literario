#!/usr/bin/env node
const fs = require('fs');
const https = require('https');

const API_KEY = '70819_eaa595c268974673037e62a61401e032';

function parseIsbnPais(isbn13) {
  if (!isbn13 || isbn13.length < 13) return { codigo: 'DESCONHECIDO', pais: '?' };
  const grupo2 = isbn13.substring(3, 5);
  const mapas2d = {
    '65': { pais: 'Brasil', codigo: 'BR' },
    '85': { pais: 'Brasil', codigo: 'BR' },
  };
  if (mapas2d[grupo2]) return mapas2d[grupo2];
  return { codigo: 'DESCONHECIDO', pais: '?' };
}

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

async function main() {
  console.log('🔍 Coletando DBA Editora (versão corrigida)...\n');

  // Ler catálogo atual
  const catalogoAtual = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));
  const livrosPorIsbn = {};
  
  // Mapa ISBN → livro
  for (const livro of catalogoAtual.livros) {
    livrosPorIsbn[livro.isbn13] = livro;
  }

  // Remover livros da DBA errada (com 114 títulos misturados)
  let removidos = 0;
  for (const livro of Object.values(livrosPorIsbn)) {
    if (livro.editora === 'DBA' && livro.anoPublicacao < 2024) {
      delete livrosPorIsbn[livro.isbn13];
      removidos++;
    }
  }

  console.log(`✓ Removidos ${removidos} livros da DBA antiga (pré-2024)\n`);

  // Coletar DBA Editora correto
  const res1 = await chamarIsbndb('/publisher/DBA%20Editora', { page: 1 });
  const totalPages = Math.ceil((res1.total || 0) / 20);
  
  console.log(`DBA Editora: ${res1.total || 0} livros (${totalPages} páginas)`);

  let todosDBA = res1.books || [];

  for (let p = 2; p <= Math.min(totalPages, 50); p++) {
    const res = await chamarIsbndb('/publisher/DBA%20Editora', { page: p });
    if (res.books) {
      todosDBA = todosDBA.concat(res.books);
    }
    if (p % 5 === 0) console.log(`  Página ${p}...`);
  }

  console.log(`Total coletado: ${todosDBA.length}`);

  // Filtrar 2024-2026
  const filtrados = todosDBA.filter(b => {
    const ano = parseInt(b.date_published?.substring(0, 4) || '0');
    return ano >= 2024 && ano <= 2026;
  });

  console.log(`✅ DBA Editora: ${filtrados.length} livros (2024-2026)\n`);

  // Integrar
  let novas = 0;
  for (const livro of filtrados) {
    if (!livro.isbn13) continue;
    if (!livrosPorIsbn[livro.isbn13]) {
      livrosPorIsbn[livro.isbn13] = {
        titulo: livro.title || livro.title_long || '(sem título)',
        autores: livro.authors || [],
        editora: 'DBA Editora',
        anoPublicacao: parseInt(livro.date_published?.substring(0, 4) || '0'),
        isbn13: livro.isbn13,
        isbn10: livro.isbn10 || null,
        idioma: livro.language || 'desconhecido',
        paginas: livro.pages || null,
        encadernacao: livro.binding || null,
        sinopse: livro.synopsis || null,
        capa: livro.image || null,
        preco: livro.msrp || null,
        assuntos: livro.subjects || [],
        fonte: 'api',
        pais: parseIsbnPais(livro.isbn13)
      };
      novas++;
    }
  }

  console.log(`✓ Integrados ${novas} novos títulos da DBA Editora`);

  // Atualizar catálogo
  const livrosFinais = Object.values(livrosPorIsbn).sort((a, b) => {
    const cmp = (a.pais?.pais || '').localeCompare(b.pais?.pais || '');
    if (cmp !== 0) return cmp;
    return (b.anoPublicacao || 0) - (a.anoPublicacao || 0);
  });

  const editoras = ['Alba Editorial', 'Anagrama', 'Chai Editora', 'DBA Editora', 'Gatopardo Ediciones', 'Gutkind Verlag', 'Libros del Asteroide', 'Todavia', 'Tusquets'];

  const catalogoAtualizado = {
    metadata: {
      gerado: new Date().toISOString(),
      editoras: editoras,
      anoMin: 2024,
      anoMax: 2026,
      totalTitulos: livrosFinais.length
    },
    livros: livrosFinais
  };

  fs.writeFileSync('./catalogo-final-2024-2026.json', JSON.stringify(catalogoAtualizado, null, 2));
  
  console.log(`\n✅ Catálogo atualizado!`);
  console.log(`📊 Total: ${livrosFinais.length} títulos únicos`);
  console.log(`🏢 ${editoras.length} editoras\n`);

  // Resumo por editora
  const porEditora = {};
  for (const livro of livrosFinais) {
    porEditora[livro.editora] = (porEditora[livro.editora] || 0) + 1;
  }
  console.log('📚 Títulos por editora:');
  Object.entries(porEditora).sort((a, b) => b[1] - a[1]).forEach(([ed, count]) => {
    console.log(`   ${ed}: ${count}`);
  });
}

main().catch(console.error);

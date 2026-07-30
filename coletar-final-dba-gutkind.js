#!/usr/bin/env node
const fs = require('fs');
const https = require('https');

const API_KEY = '70819_eaa595c268974673037e62a61401e032';

function parseIsbnPais(isbn13) {
  if (!isbn13 || isbn13.length < 13) return { codigo: 'DESCONHECIDO', pais: '?' };
  const prefixo = isbn13.substring(0, 3);
  if (prefixo !== '978' && prefixo !== '979') return { codigo: 'INVALIDO', pais: '?' };
  const grupo2 = isbn13.substring(3, 5);
  const mapas2d = {
    '03': { pais: 'Alemanha', codigo: 'DE' },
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

async function coletar(nomeApi, nomeExibicao) {
  console.log(`🔍 Coletando ${nomeExibicao}...`);

  try {
    const res1 = await chamarIsbndb('/publisher/' + encodeURIComponent(nomeApi), { page: 1 });
    const totalPages = Math.ceil((res1.total || 0) / 20);
    
    console.log(`   Total: ${res1.total || 0} livros (${totalPages} páginas)`);

    let todosOsLivros = res1.books || [];

    for (let p = 2; p <= Math.min(totalPages, 50); p++) {
      const res = await chamarIsbndb('/publisher/' + encodeURIComponent(nomeApi), { page: p });
      if (res.books) {
        todosOsLivros = todosOsLivros.concat(res.books);
      }
      if (p % 5 === 0) console.log(`   Página ${p}...`);
    }

    console.log(`   Total coletado: ${todosOsLivros.length}`);

    const filtrados = todosOsLivros.filter(b => {
      const ano = parseInt(b.date_published?.substring(0, 4) || '0');
      return ano >= 2024 && ano <= 2026;
    });

    console.log(`   ✅ ${filtrados.length} livros (2024-2026)\n`);

    return filtrados.map(b => ({
      titulo: b.title || b.title_long || '(sem título)',
      autores: b.authors || [],
      editora: nomeExibicao,
      anoPublicacao: parseInt(b.date_published?.substring(0, 4) || '0'),
      isbn13: b.isbn13,
      isbn10: b.isbn10 || null,
      idioma: b.language || 'desconhecido',
      paginas: b.pages || null,
      encadernacao: b.binding || null,
      sinopse: b.synopsis || null,
      capa: b.image || null,
      preco: b.msrp || null,
      assuntos: b.subjects || [],
      fonte: 'api',
      pais: parseIsbnPais(b.isbn13)
    }));

  } catch (e) {
    console.error(`❌ Erro ao coletar ${nomeExibicao}:`, e.message);
    return [];
  }
}

async function main() {
  // Ler catálogo atual
  const catalogoAtual = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));
  const livrosPorIsbn = {};
  
  for (const livro of catalogoAtual.livros) {
    livrosPorIsbn[livro.isbn13] = livro;
  }

  console.log(`📖 Integrando DBA e Gutkind Verlag...\n`);
  console.log(`✓ Catálogo atual: ${catalogoAtual.livros.length} títulos\n`);

  // Coletar DBA e Gutkind
  const dbaLivros = await coletar('DBA', 'DBA');
  const gutkindLivros = await coletar('Gutkind Verlag', 'Gutkind Verlag');

  // Integrar DBA
  let novasDba = 0;
  for (const livro of dbaLivros) {
    if (!livro.isbn13) continue;
    if (!livrosPorIsbn[livro.isbn13]) {
      livrosPorIsbn[livro.isbn13] = livro;
      novasDba++;
    }
  }

  // Integrar Gutkind
  let novasGutkind = 0;
  for (const livro of gutkindLivros) {
    if (!livro.isbn13) continue;
    if (!livrosPorIsbn[livro.isbn13]) {
      livrosPorIsbn[livro.isbn13] = livro;
      novasGutkind++;
    }
  }

  console.log(`✓ DBA: ${novasDba} novos títulos integrados`);
  console.log(`✓ Gutkind Verlag: ${novasGutkind} novos títulos integrados\n`);

  // Atualizar
  const livrosFinais = Object.values(livrosPorIsbn).sort((a, b) => {
    const cmp = (a.pais?.pais || '').localeCompare(b.pais?.pais || '');
    if (cmp !== 0) return cmp;
    return (b.anoPublicacao || 0) - (a.anoPublicacao || 0);
  });

  const editoras = ['Alba Editorial', 'Anagrama', 'Chai Editora', 'DBA', 'Gatopardo Ediciones', 'Gutkind Verlag', 'Libros del Asteroide', 'Todavia', 'Tusquets'];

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
  
  console.log(`✅ Catálogo atualizado!`);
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

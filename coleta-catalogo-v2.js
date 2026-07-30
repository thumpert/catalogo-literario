#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const https = require('https');

const API_KEY = process.env.ISBNDB_API_KEY || (fs.existsSync(path.join(process.env.HOME, '.config/isbndb/.env')) ? fs.readFileSync(path.join(process.env.HOME, '.config/isbndb/.env'), 'utf8').match(/ISBNDB_API_KEY=(.+)/)?.[1]?.trim() : null);
const CACHE_DIR = path.join(process.env.HOME, '.cache/isbndb-mcp');
const EDITORAS = ['Editorial Minúscula', 'Tusquets', 'Anagrama', 'Libros del Asteroide', 'Impedimenta', 'Ediciones Alpha Decay', 'Gatopardo Ediciones', 'Las Afueras'];

if (!API_KEY) {
  console.error('❌ ISBNDB_API_KEY não encontrada');
  process.exit(1);
}

if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true });

let apiCallCount = 0;

function normalizarVariantes(nome) {
  const base = nome.toLowerCase();
  const variantes = new Set([base]);
  const semAcentos = base.replace(/[àáâãäå]/g, 'a').replace(/[èéêë]/g, 'e').replace(/[ìíîï]/g, 'i').replace(/[òóôõö]/g, 'o').replace(/[ùúûü]/g, 'u').replace(/[ç]/g, 'c');
  variantes.add(semAcentos);
  variantes.add(nome);
  variantes.add(nome.toUpperCase());
  return Array.from(variantes);
}

function parseIsbnPais(isbn13) {
  if (!isbn13 || isbn13.length < 13) return { codigo: 'DESCONHECIDO', pais: '?' };
  const prefixo = isbn13.substring(0, 3);
  if (prefixo !== '978' && prefixo !== '979') return { codigo: 'INVALIDO', pais: '?' };

  if (prefixo === '979') {
    const prefixo5 = isbn13.substring(3, 6);
    const mapas979 = {
      '100': { pais: 'França', codigo: 'FR' },
      '110': { pais: 'Coreia', codigo: 'KR' },
      '120': { pais: 'Itália', codigo: 'IT' },
    };
    return mapas979[prefixo5] || { codigo: '979-X', pais: '?' };
  }

  const grupo2 = isbn13.substring(3, 5);
  const grupo3 = isbn13.substring(3, 6);

  const mapas2d = {
    '00': { pais: 'EUA', codigo: 'US' },
    '01': { pais: 'Reino Unido', codigo: 'GB' },
    '02': { pais: 'França', codigo: 'FR' },
    '03': { pais: 'Alemanha', codigo: 'DE' },
    '04': { pais: 'Japão', codigo: 'JP' },
    '05': { pais: 'Rússia', codigo: 'RU' },
    '06': { pais: 'China', codigo: 'CN' },
    '07': { pais: 'Países Baixos', codigo: 'NL' },
    '80': { pais: 'República Checa/Eslováquia', codigo: 'CZ/SK' },
    '81': { pais: 'Índia', codigo: 'IN' },
    '82': { pais: 'Noruega', codigo: 'NO' },
    '83': { pais: 'Polônia', codigo: 'PL' },
    '84': { pais: 'Espanha', codigo: 'ES' },
    '85': { pais: 'Brasil', codigo: 'BR' },
    '86': { pais: 'Sérvia', codigo: 'RS' },
    '87': { pais: 'Dinamarca', codigo: 'DK' },
    '88': { pais: 'Itália', codigo: 'IT' },
    '89': { pais: 'Coreia', codigo: 'KR' },
    '90': { pais: 'Holanda', codigo: 'NL' },
    '91': { pais: 'Suécia', codigo: 'SE' },
    '92': { pais: 'Bélgica', codigo: 'BE' },
    '93': { pais: 'Israel', codigo: 'IL' },
  };

  const mapas3d = {
    '950': { pais: 'Argentina', codigo: 'AR' },
    '951': { pais: 'Finlândia', codigo: 'FI' },
    '952': { pais: 'Finlândia', codigo: 'FI' },
    '956': { pais: 'Taiwan', codigo: 'TW' },
    '957': { pais: 'Hong Kong', codigo: 'HK' },
    '958': { pais: 'Hong Kong', codigo: 'HK' },
    '959': { pais: 'Camboja', codigo: 'KH' },
    '962': { pais: 'Hong Kong', codigo: 'HK' },
    '964': { pais: 'Tailândia', codigo: 'TH' },
    '965': { pais: 'Israel', codigo: 'IL' },
    '967': { pais: 'Egito', codigo: 'EG' },
    '968': { pais: 'México', codigo: 'MX' },
    '969': { pais: 'Paquistão', codigo: 'PK' },
    '970': { pais: 'México', codigo: 'MX' },
    '971': { pais: 'Filipinas', codigo: 'PH' },
    '972': { pais: 'Portugal', codigo: 'PT' },
    '973': { pais: 'Romênia', codigo: 'RO' },
    '974': { pais: 'Tailândia', codigo: 'TH' },
    '975': { pais: 'Turquia', codigo: 'TR' },
    '976': { pais: 'Caribe', codigo: 'CB' },
    '977': { pais: 'Egito', codigo: 'EG' },
    '978': { pais: 'Nigéria', codigo: 'NG' },
    '979': { pais: 'Indonésia', codigo: 'ID' },
    '980': { pais: 'Venezuela', codigo: 'VE' },
    '981': { pais: 'Singapura', codigo: 'SG' },
    '982': { pais: 'Ilhas do Pacífico', codigo: 'PO' },
    '983': { pais: 'Malásia', codigo: 'MY' },
    '984': { pais: 'Bangladesh', codigo: 'BD' },
    '985': { pais: 'Bielo Rússia', codigo: 'BY' },
    '986': { pais: 'Taiwan', codigo: 'TW' },
    '987': { pais: 'Argentina', codigo: 'AR' },
    '988': { pais: 'Hong Kong', codigo: 'HK' },
    '989': { pais: 'Portugal', codigo: 'PT' },
  };

  if (mapas3d[grupo3]) return mapas3d[grupo3];
  if (mapas2d[grupo2]) return mapas2d[grupo2];
  return { codigo: 'DESCONHECIDO', pais: '?' };
}

async function chamarIsbndb(endpoint, params = {}) {
  return new Promise((resolve, reject) => {
    const queryString = new URLSearchParams(params).toString();
    const url = `https://api2.isbndb.com${endpoint}${queryString ? '?' + queryString : ''}`;
    apiCallCount++;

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

async function buscarEditoraComPaginacao(nomeEditora, anoMin = 2024, anoMax = 2026) {
  const cacheFile = path.join(CACHE_DIR, `editora_${nomeEditora.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`);

  if (fs.existsSync(cacheFile)) {
    console.log(`  📦 ${nomeEditora} (do cache)`);
    return JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  }

  console.log(`  🔍 ${nomeEditora}...`);
  const variantes = normalizarVariantes(nomeEditora);
  const livrosPorIsbn = {};
  let totalPages = 0;
  let coletadosTotal = 0;

  for (const variante of variantes) {
    try {
      // Primeira chamada pra descobrir o total e número de páginas
      const resPage1 = await chamarIsbndb(`/publisher/${encodeURIComponent(variante)}`, { page: 1 });

      if (!totalPages && resPage1.total) {
        totalPages = Math.ceil(resPage1.total / 20);
        console.log(`    → ${resPage1.total} livros encontrados (${totalPages} páginas)`);
      }

      if (resPage1.books && Array.isArray(resPage1.books)) {
        for (const livro of resPage1.books) {
          if (!livro.isbn13) continue;
          const ano = livro.date_published ? parseInt(livro.date_published.substring(0, 4)) : null;
          if (ano && (ano < anoMin || ano > anoMax)) continue;

          if (!livrosPorIsbn[livro.isbn13]) {
            livrosPorIsbn[livro.isbn13] = {
              titulo: livro.title || livro.title_long || '(sem título)',
              autores: livro.authors || [],
              editora: livro.publisher || nomeEditora,
              anoPublicacao: ano,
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
            coletadosTotal++;
          }
        }
      }

      // Coleta as páginas restantes (2 em diante)
      for (let page = 2; page <= totalPages; page++) {
        try {
          const resPageN = await chamarIsbndb(`/publisher/${encodeURIComponent(variante)}`, { page });

          if (resPageN.books && Array.isArray(resPageN.books)) {
            for (const livro of resPageN.books) {
              if (!livro.isbn13) continue;
              const ano = livro.date_published ? parseInt(livro.date_published.substring(0, 4)) : null;
              if (ano && (ano < anoMin || ano > anoMax)) continue;

              if (!livrosPorIsbn[livro.isbn13]) {
                livrosPorIsbn[livro.isbn13] = {
                  titulo: livro.title || livro.title_long || '(sem título)',
                  autores: livro.authors || [],
                  editora: livro.publisher || nomeEditora,
                  anoPublicacao: ano,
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
                coletadosTotal++;
              }
            }
          }
        } catch (e) {
          console.error(`    ⚠️ Erro na página ${page}: ${e.message}`);
        }
      }
    } catch (e) {
      console.error(`    ⚠️ Erro buscando ${variante}: ${e.message}`);
    }
  }

  const resultado = Object.values(livrosPorIsbn);
  fs.writeFileSync(cacheFile, JSON.stringify(resultado, null, 2));
  console.log(`    ✓ ${resultado.length} títulos (2024-2026)`);

  return resultado;
}

async function main() {
  console.log(`🚀 Coletando catálogo de ${EDITORAS.length} editoras espanholas (2024-2026)\n`);

  let todos = [];
  let totalTitulos = 0;

  for (const editora of EDITORAS) {
    const livros = await buscarEditoraComPaginacao(editora);
    todos = todos.concat(livros);
    totalTitulos += livros.length;
  }

  // Deduplica por ISBN13
  const dedupado = {};
  for (const livro of todos) {
    if (!dedupado[livro.isbn13]) {
      dedupado[livro.isbn13] = livro;
    }
  }

  const resultado = {
    metadata: {
      gerado: new Date().toISOString(),
      editoras: EDITORAS,
      anoMin: 2024,
      anoMax: 2026,
      totalTitulos: Object.keys(dedupado).length,
      chamadaApiGastas: apiCallCount
    },
    livros: Object.values(dedupado).sort((a, b) => {
      const cmp = (a.pais?.pais || '').localeCompare(b.pais?.pais || '');
      if (cmp !== 0) return cmp;
      return (b.anoPublicacao || 0) - (a.anoPublicacao || 0);
    })
  };

  const snapshotFile = path.join(process.env.HOME, 'Claude/Projects/editora/catalogo-espanha-2024-2026-v2.json');
  fs.writeFileSync(snapshotFile, JSON.stringify(resultado, null, 2));

  console.log(`\n✅ Pronto!\n`);
  console.log(`📊 ${Object.keys(dedupado).length} títulos únicos`);
  console.log(`📡 ${apiCallCount} chamadas à API`);
  console.log(`💾 Salvo em: ${snapshotFile}\n`);
}

main().catch(console.error);

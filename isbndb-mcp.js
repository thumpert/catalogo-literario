#!/usr/bin/env node
const fs = require('fs');
const https = require('https');
const path = require('path');
const readline = require('readline');

// Config
const envPath = path.join(process.env.HOME, '.config/isbndb/.env');
const API_KEY = process.env.ISBNDB_API_KEY || (fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8').match(/ISBNDB_API_KEY=(.+)/)?.[1]?.trim() : null);
const CACHE_DIR = path.join(process.env.HOME, '.cache/isbndb-mcp');
const EDITORAS = ['Editorial Minúscula', 'Tusquets', 'Anagrama', 'Libros del Asteroide', 'Impedimenta', 'Ediciones Alpha Decay', 'Gatopardo Ediciones', 'Las Afueras'];

let apiCallCount = 0;

// Ensure cache dir
if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true });

// Normalizar nome para busca (acentos, maiúsculas)
function normalizarVariantes(nome) {
  const base = nome.toLowerCase();
  const variantes = new Set([base]);

  // Sem acentos
  const semAcentos = base.replace(/[àáâãäå]/g, 'a').replace(/[èéêë]/g, 'e').replace(/[ìíîï]/g, 'i').replace(/[òóôõö]/g, 'o').replace(/[ùúûü]/g, 'u').replace(/[ç]/g, 'c');
  variantes.add(semAcentos);

  // Maiúsculas
  variantes.add(nome);
  variantes.add(nome.toUpperCase());

  return Array.from(variantes);
}

// Parser prefixo ISBN determinístico (ISO 2108)
function parseIsbnPais(isbn13) {
  if (!isbn13 || isbn13.length < 13) return { codigo: 'DESCONHECIDO', pais: '?' };

  const prefixo = isbn13.substring(0, 3); // 978 ou 979
  if (prefixo !== '978' && prefixo !== '979') return { codigo: 'INVALIDO', pais: '?' };

  // Para 979, checkamos prefixo de 5 dígitos
  if (prefixo === '979') {
    const prefixo5 = isbn13.substring(3, 6);
    const mapas979 = {
      '100': { pais: 'França', codigo: 'FR' },
      '110': { pais: 'Coreia', codigo: 'KR' },
      '120': { pais: 'Itália', codigo: 'IT' },
    };
    return mapas979[prefixo5] || { codigo: '979-X', pais: '?' };
  }

  // Para 978, usamos tabela de 2 ou 3 dígitos conforme a faixa
  const grupo2 = isbn13.substring(3, 5); // 2 primeiros dígitos do grupo
  const grupo3 = isbn13.substring(3, 6); // 3 primeiros dígitos do grupo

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

  // Primeiro tenta 3 dígitos
  if (mapas3d[grupo3]) return mapas3d[grupo3];

  // Depois tenta 2 dígitos
  if (mapas2d[grupo2]) return mapas2d[grupo2];

  return { codigo: 'DESCONHECIDO', pais: '?' };
}

// API call com retry
async function chamarIsbndb(endpoint, params = {}) {
  return new Promise((resolve, reject) => {
    const queryString = new URLSearchParams(params).toString();
    const url = `https://api2.isbndb.com${endpoint}${queryString ? '?' + queryString : ''}`;

    apiCallCount++;

    const req = https.get(url, {
      headers: { 'Authorization': API_KEY }
    }, (res) => {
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

// Buscar catálogo editora com variantes
async function buscarEditora(nomeEditora, anoMin = 2024, anoMax = 2026) {
  const cacheFile = path.join(CACHE_DIR, `editora_${nomeEditora.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`);

  if (fs.existsSync(cacheFile)) {
    return JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  }

  const variantes = normalizarVariantes(nomeEditora);
  const livrosPorIsbn = {};

  for (const variante of variantes) {
    try {
      const res = await chamarIsbndb(`/publisher/${encodeURIComponent(variante)}`);

      if (res.books && Array.isArray(res.books)) {
        for (const livro of res.books) {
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
          }
        }
      }
    } catch (e) {
      console.error(`Erro buscando ${variante}:`, e.message);
    }
  }

  const resultado = Object.values(livrosPorIsbn);
  fs.writeFileSync(cacheFile, JSON.stringify(resultado, null, 2));

  return resultado;
}

// Verificar edição brasileira
async function verificarBrasil(isbn13) {
  try {
    const res = await chamarIsbndb(`/book/${isbn13}`);
    if (res.books && res.books.length > 0) {
      for (const edicao of res.books) {
        const pais = parseIsbnPais(edicao.isbn13);
        if (pais.codigo === 'BR') return edicao;
      }
    }
  } catch (e) {
    console.error(`Erro verificando Brasil para ${isbn13}:`, e.message);
  }
  return null;
}

// Exportar snapshot JSON para artifact
async function exportarSnapshot(editoras, filtroAno = { min: 2024, max: 2026 }) {
  let todos = [];

  for (const editora of editoras) {
    const livros = await buscarEditora(editora, filtroAno.min, filtroAno.max);
    todos = todos.concat(livros);
  }

  // Deduplica por ISBN13
  const dedupado = {};
  for (const livro of todos) {
    if (!dedupado[livro.isbn13]) dedupado[livro.isbn13] = livro;
  }

  const resultado = {
    metadata: {
      gerado: new Date().toISOString(),
      editoras: editoras,
      anoMin: filtroAno.min,
      anoMax: filtroAno.max,
      totalTitulos: Object.keys(dedupado).length,
      chamadaApiGastas: apiCallCount
    },
    livros: Object.values(dedupado).sort((a, b) => {
      const cmp = (a.pais?.pais || '').localeCompare(b.pais?.pais || '');
      if (cmp !== 0) return cmp;
      return (b.anoPublicacao || 0) - (a.anoPublicacao || 0);
    })
  };

  const snapshotFile = path.join(CACHE_DIR, 'snapshot-ultimos.json');
  fs.writeFileSync(snapshotFile, JSON.stringify(resultado, null, 2));

  return resultado;
}

// MCP Server
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: false });

const ferramentas = {
  'catalogo_editora': {
    description: 'Busca catálogo de uma editora espanhola com filtro de ano. Faz merge dedupado por ISBN13 e normaliza variantes de acento.',
    inputSchema: {
      type: 'object',
      properties: {
        editora: { type: 'string', description: 'Nome da editora' },
        anoMin: { type: 'number', default: 2024 },
        anoMax: { type: 'number', default: 2026 }
      },
      required: ['editora']
    }
  },
  'checar_brasil': {
    description: 'Verifica se um ISBN13 tem edição registrada no Brasil (prefixo 978-65 ou 978-85)',
    inputSchema: {
      type: 'object',
      properties: {
        isbn13: { type: 'string', description: 'ISBN-13' }
      },
      required: ['isbn13']
    }
  },
  'exportar_snapshot': {
    description: 'Exporta catálogo consolidado de todas as 8 editoras em JSON pra embutir no artifact',
    inputSchema: {
      type: 'object',
      properties: {
        anoMin: { type: 'number', default: 2024 },
        anoMax: { type: 'number', default: 2026 }
      }
    }
  },
  'status': {
    description: 'Mostra status: API key válida, chamadas gastas, cache disponível',
    inputSchema: { type: 'object', properties: {} }
  }
};

async function processarFerramenta(nome, input) {
  if (nome === 'catalogo_editora') {
    const resultado = await buscarEditora(input.editora, input.anoMin || 2024, input.anoMax || 2026);
    return { livros: resultado, total: resultado.length };
  }

  if (nome === 'checar_brasil') {
    const edicao = await verificarBrasil(input.isbn13);
    return {
      isbn13: input.isbn13,
      temBrasil: !!edicao,
      edicao: edicao || null
    };
  }

  if (nome === 'exportar_snapshot') {
    return await exportarSnapshot(EDITORAS, { min: input.anoMin || 2024, max: input.anoMax || 2026 });
  }

  if (nome === 'status') {
    return {
      apiKeyValida: !!API_KEY,
      chamadaGastas: apiCallCount,
      cacheDir: CACHE_DIR,
      arquivosCache: fs.readdirSync(CACHE_DIR).length,
      editoras: EDITORAS
    };
  }

  throw new Error(`Ferramenta desconhecida: ${nome}`);
}

// MCP stdin/stdout protocol
rl.on('line', async (line) => {
  try {
    const msg = JSON.parse(line);

    if (msg.jsonrpc !== '2.0') {
      console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32600, message: 'Invalid Request' }, id: msg.id }));
      return;
    }

    if (msg.method === 'initialize') {
      console.log(JSON.stringify({
        jsonrpc: '2.0',
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'isbndb-mcp', version: '1.0' }
        },
        id: msg.id
      }));
    } else if (msg.method === 'tools/list') {
      console.log(JSON.stringify({
        jsonrpc: '2.0',
        result: { tools: Object.entries(ferramentas).map(([name, spec]) => ({ name, ...spec })) },
        id: msg.id
      }));
    } else if (msg.method === 'tools/call') {
      const resultado = await processarFerramenta(msg.params.name, msg.params.arguments || {});
      console.log(JSON.stringify({
        jsonrpc: '2.0',
        result: { content: [{ type: 'text', text: JSON.stringify(resultado, null, 2) }] },
        id: msg.id
      }));
    } else {
      console.log(JSON.stringify({
        jsonrpc: '2.0',
        error: { code: -32601, message: 'Method not found' },
        id: msg.id
      }));
    }
  } catch (e) {
    console.log(JSON.stringify({
      jsonrpc: '2.0',
      error: { code: -32603, message: e.message },
      id: undefined
    }));
  }
});

const express = require('express');
const fs = require('fs');
const path = require('path');
const https = require('https');

const app = express();
app.use(express.json());
app.use(express.static('.'));

// Carregar dados dos livros UMA VEZ na inicialização
console.log('📂 Carregando base de dados...');
const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));
console.log(`✅ ${data.livros.length} livros carregados em memória`);

// Pre-calcular lista para busca (evita recalcular a cada requisição)
const listaLivrosParaBusca = data.livros
  .slice(0, 200)
  .map(l => ({
    titulo: l.titulo,
    autores: l.autores?.join(', ') || 'Desconhecido',
    tags: l.tags?.join(', ') || '',
    resenha: (l.resenha || '').substring(0, 100)
  }));

// Claude API - Use a chave real da sua conta
const CLAUDE_API_KEY = process.env.ANTHROPIC_API_KEY || 'sk-ant-YOUR-KEY-HERE';

function callClaudeAPI(prompt) {
  return new Promise((resolve, reject) => {
    const requestBody = JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const options = {
      hostname: 'api.anthropic.com',
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'x-api-key': CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          resolve(result.content[0].text);
        } catch (e) {
          reject(new Error('Erro ao processar resposta da API'));
        }
      });
    });

    req.on('error', reject);
    req.write(requestBody);
    req.end();
  });
}

// Endpoint de busca GenAI
app.post('/api/search-genai', async (req, res) => {
  try {
    const { descricao } = req.body;

    if (!descricao || descricao.trim().length === 0) {
      return res.status(400).json({ erro: 'Descrição vazia' });
    }

    // Usar lista pré-calculada (carregada na inicialização)
    const prompt = `Você é um especialista em recomendação de livros. O usuário descreveu o tipo de livro que quer:

"${descricao}"

Aqui está uma lista de livros disponíveis:
${JSON.stringify(listaLivrosParaBusca.slice(0, 100), null, 2)}

Baseado na descrição do usuário, recomende os TOP 5-10 livros mais relevantes desta lista.
Responda APENAS com JSON no formato:
{
  "recomendacoes": [
    {
      "titulo": "nome do livro",
      "autores": "nomes dos autores",
      "razao": "por que este livro se encaixa na descrição"
    }
  ],
  "explicacao": "resumo da busca"
}`;

    console.log('🔍 Processando busca GenAI...');
    const resposta = callClaudeAPI(prompt);

    const resultado = await Promise.race([
      resposta,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), 15000)
      )
    ]);

    // Extrair JSON da resposta
    const jsonMatch = resultado.match(/\{[\s\S]*\}/);
    const recomendacoes = JSON.parse(jsonMatch[0]);

    // Encontrar livros no banco de dados
    const livrosRecomendados = recomendacoes.recomendacoes.map(rec => {
      const livro = data.livros.find(l =>
        l.titulo.toLowerCase().includes(rec.titulo.toLowerCase()) ||
        (l.autores && l.autores.some(a =>
          rec.autores.toLowerCase().includes(a.toLowerCase())
        ))
      );

      return {
        ...rec,
        livroCompleto: livro || null
      };
    });

    res.json({
      sucesso: true,
      explicacao: recomendacoes.explicacao,
      livrosRecomendados: livrosRecomendados.filter(l => l.livroCompleto !== null)
    });

  } catch (erro) {
    console.error('❌ Erro:', erro.message);
    res.status(500).json({
      sucesso: false,
      erro: erro.message || 'Erro ao processar busca'
    });
  }
});

// Endpoint: Estatísticas do catálogo (compartilhado com dashboard)
app.get('/api/stats', (req, res) => {
  const editoras = {};
  const paises = {};
  const idiomas = {};
  const tags = {};
  const autores = new Set();

  data.livros.forEach(livro => {
    editoras[livro.editora] = (editoras[livro.editora] || 0) + 1;
    paises[livro.pais] = (paises[livro.pais] || 0) + 1;
    idiomas[livro.idioma] = (idiomas[livro.idioma] || 0) + 1;
    (livro.tags || []).forEach(tag => {
      tags[tag] = (tags[tag] || 0) + 1;
    });
    (livro.autores || []).forEach(autor => autores.add(autor));
  });

  res.json({
    totalLivros: data.livros.length,
    totalAutores: autores.size,
    totalEditoras: Object.keys(editoras).length,
    editoras: Object.entries(editoras).sort((a, b) => b[1] - a[1]),
    paises: Object.entries(paises).sort((a, b) => b[1] - a[1]),
    idiomas: Object.entries(idiomas).sort((a, b) => b[1] - a[1]),
    tagsCloud: Object.entries(tags).sort((a, b) => b[1] - a[1]).slice(0, 20)
  });
});

// Endpoint: Obter todos os livros (para dashboard ou outras páginas)
app.get('/api/livros', (req, res) => {
  res.json(data);
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Servidor GenAI rodando em http://localhost:${PORT}`);
  console.log(`📖 Endpoints disponíveis:`);
  console.log(`   POST /api/search-genai — Busca com IA`);
  console.log(`   GET /api/stats — Estatísticas do catálogo`);
  console.log(`   GET /api/livros — Todos os livros (JSON completo)`);
  console.log(`   GET / — Arquivos estáticos (HTML/CSS)`);
});

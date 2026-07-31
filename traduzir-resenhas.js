const fs = require('fs');
const https = require('https');

const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

console.log('🌐 Traduzindo resenhas para português...\n');

// Função para traduzir usando LibreTranslate API (gratuita)
function traduzir(texto) {
  return new Promise((resolve) => {
    if (!texto) {
      resolve(texto);
      return;
    }

    // Se já está em português, pula
    if (texto.length < 50 || /português|Brasil|livro|autor/i.test(texto)) {
      resolve(texto);
      return;
    }

    const data = JSON.stringify({
      q: texto.substring(0, 500),
      source: 'auto',
      target: 'pt'
    });

    const options = {
      hostname: 'libretranslate.de',
      path: '/translate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
      },
      timeout: 5000
    };

    const req = https.request(options, (res) => {
      let result = '';
      res.on('data', chunk => result += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(result);
          resolve(parsed.translatedText || texto);
        } catch {
          resolve(texto); // Se falhar, mantém original
        }
      });
    });

    req.on('error', () => resolve(texto));
    req.write(data);
    req.end();
  });
}

// Traduzir todas as resenhas
async function traduzirTodas() {
  let traduzidas = 0;
  let mantidas = 0;

  for (let i = 0; i < data.livros.length; i++) {
    const livro = data.livros[i];

    if (livro.resenha) {
      // Se já está em português (heurística simples)
      if (/português|Brasil|história|livro|autor|personagem/i.test(livro.resenha)) {
        mantidas++;
      } else {
        // Tentar traduzir
        const traduzida = await traduzir(livro.resenha);
        if (traduzida !== livro.resenha) {
          livro.resenha = traduzida;
          traduzidas++;
        }
      }
    }

    if ((i + 1) % 50 === 0) {
      console.log(`⏳ Processados: ${i + 1}/743`);
      // Delay para não sobrecarregar a API
      await new Promise(r => setTimeout(r, 1000));
    }
  }

  // Salvar dados
  fs.writeFileSync('./catalogo-final-2024-2026.json', JSON.stringify(data, null, 2));

  console.log('\n✅ Tradução completa!');
  console.log(`   Traduzidas: ${traduzidas}`);
  console.log(`   Mantidas (já PT): ${mantidas}`);
  console.log(`   Total: ${data.livros.length}`);
}

traduzirTodas().catch(console.error);

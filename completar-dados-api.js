const fs = require('fs');
const https = require('https');

const GOOGLE_BOOKS_API_KEY = 'AIzaSyAfRGKpPObx0A_13BzxNziT3XEfFJQbZ64';
const data = JSON.parse(fs.readFileSync('./catalogo-final-2024-2026.json', 'utf8'));

let updated = 0;
let processed = 0;

// Função para buscar no Google Books
function buscarCapaEPaginas(livro) {
  return new Promise((resolve) => {
    // Procurar por ISBN primeiro
    let query = livro.isbn13 || `${livro.titulo} ${livro.autores?.[0] || ''}`;

    const url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${query}&key=${GOOGLE_BOOKS_API_KEY}`;

    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const resultado = JSON.parse(data);
          if (resultado.items && resultado.items.length > 0) {
            const book = resultado.items[0].volumeInfo;

            // Atualizar capa se não tiver
            if (!livro.capa_url && book.imageLinks?.thumbnail) {
              livro.capa_url = book.imageLinks.thumbnail;
              updated++;
            }

            // Atualizar páginas se não tiver
            if ((!livro.paginas || livro.paginas === 0) && book.pageCount) {
              livro.paginas = book.pageCount;
              updated++;
            }
          }
        } catch (e) {}
        resolve();
      });
    }).on('error', () => resolve());
  });
}

// Processar livros
async function processar() {
  console.log('📂 Completando dados via Google Books API...\n');

  for (let i = 0; i < data.livros.length; i++) {
    const livro = data.livros[i];

    // Procurar capas faltantes
    if (!livro.capa_url && (livro.isbn13 || livro.titulo)) {
      await buscarCapaEPaginas(livro);
      processed++;

      // Delay para não sobrecarregar a API
      if (processed % 10 === 0) {
        console.log(`⏳ Processados: ${processed}/${data.livros.length}`);
        await new Promise(r => setTimeout(r, 500));
      }
    }
  }

  // Salvar dados atualizados
  fs.writeFileSync('./catalogo-final-2024-2026.json', JSON.stringify(data, null, 2));

  console.log('\n✅ Completado!');
  console.log(`📊 Dados atualizados: ${updated}`);
  console.log(`📂 Processados: ${processed}`);

  // Estatísticas finais
  const comCapa = data.livros.filter(l => l.capa_url).length;
  const comPaginas = data.livros.filter(l => l.paginas).length;
  console.log(`\n🖼️  Capas agora: ${comCapa}/${data.livros.length} (${(comCapa/data.livros.length*100).toFixed(1)}%)`);
  console.log(`📄 Páginas agora: ${comPaginas}/${data.livros.length} (${(comPaginas/data.livros.length*100).toFixed(1)}%)`);
}

processar().catch(console.error);

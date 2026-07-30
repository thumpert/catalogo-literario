# 📚 Catálogo Literário 2024-2026 - Setup & Uso

## ✅ Tudo Implementado

### Páginas Criadas
- **index.html** — Landing page com links para todas as seções
- **catalogo-final.html** — Catálogo completo com 731 livros, filtros avançados e busca
- **dashboard.html** — Analytics com gráficos e estatísticas
- **premios.html** — Prêmios literários com vencedores e indicados
- **busca-genai.html** — 🤖 Nova busca inteligente com IA (Claude)

### Dados
- **catalogo-final-2024-2026.json** — 731 livros com metadados completos

### Servidores
- **python3 -m http.server 8000** — Servidor estático (Páginas HTML)
- **node server-genai.js** — Backend Express com API Claude

---

## 🚀 Como Iniciar

### 1️⃣ Configurar Chave da API Claude

Você precisa de uma chave da API Anthropic:

```bash
# Obter em: https://console.anthropic.com/
export ANTHROPIC_API_KEY="sk-ant-..."
```

Ou adicionar permanentemente no `.zshrc`:
```bash
echo 'export ANTHROPIC_API_KEY="sk-ant-..."' >> ~/.zshrc
source ~/.zshrc
```

### 2️⃣ Iniciar os Servidores

**Terminal 1 - Servidor Estático:**
```bash
cd /Users/thomashumpert/Claude/Projects/editora
python3 -m http.server 8000
```

**Terminal 2 - Servidor GenAI:**
```bash
cd /Users/thomashumpert/Claude/Projects/editora
node server-genai.js
```

### 3️⃣ Acessar

- **Página inicial:** http://localhost:8000/index.html
- **Catálogo:** http://localhost:8000/catalogo-final.html
- **Dashboard:** http://localhost:8000/dashboard.html
- **Prêmios:** http://localhost:8000/premios.html
- **Busca com IA:** http://localhost:3001/busca-genai.html

---

## 📊 Estatísticas Finais

| Métrica | Valor |
|---------|-------|
| **Livros** | 731 |
| **Autores únicos** | 657 |
| **Editoras** | 19 |
| **Prêmios** | 8 (2024-2026) |
| **Livros premiados** | 50 (16 vencedores + 34 indicados) |
| **Tags específicas** | 38 |
| **Capas disponíveis** | 145 (20.2%) |
| **Tamanho HTML** | 326 KB |

---

## 🤖 Busca com IA - Como Funciona

A página `busca-genai.html` permite fazer buscas em linguagem natural:

**Exemplo de busca:**
```
"Quero um livro triste sobre perda de um ente querido, 
mas que tenha esperança no final. Algo introspectivo 
e filosófico..."
```

**O que acontece:**
1. Você descreve o tipo de livro em português
2. A IA (Claude) analisa os 200 melhores livros do catálogo
3. Recomenda os 5-10 livros mais relevantes
4. Mostra por que cada livro se encaixa na sua descrição

---

## 📁 Estrutura de Arquivos

```
editora/
├── index.html                      # Landing page
├── catalogo-final.html             # Catálogo principal
├── dashboard.html                  # Analytics
├── premios.html                    # Prêmios literários
├── busca-genai.html               # 🤖 Busca com IA (NEW)
├── server-genai.js                # Backend Express (NEW)
├── catalogo-final-2024-2026.json  # Dados (731 livros)
├── gerar-html-com-autores.js      # Script gerador
└── SETUP.md                        # Este arquivo
```

---

## 🔧 Troubleshooting

### Erro: "Unexpected token '<', "<!DOCTYPE"

Significa que o servidor GenAI não está respondendo corretamente. Verifique:
- [ ] A chave da API está configurada? `echo $ANTHROPIC_API_KEY`
- [ ] O servidor está rodando? `ps aux | grep "node server-genai"`
- [ ] Reinicie: `pkill -f "node server-genai" && node server-genai.js`

### Erro: "Timeout"

A API Claude pode estar lenta. Tente novamente em 10 segundos.

### A busca retorna poucos resultados

A IA procura por correspondências semânticas. Descreva melhor o tipo de livro.

---

## 💡 Exemplos de Buscas

```
1️⃣  Romance épico de fantasia com magia, aventura e um herói improvável

2️⃣  Ficção científica futurista sobre viagens no tempo e paradoxos

3️⃣  Livro que explore a história das mulheres, feminismo e poder

4️⃣  Mistério/crime com uma detetive inteligente em uma cidade escura
```

---

## ✨ Features Implementadas

- ✅ 731 livros de 19 editoras (Espanha, Brasil, Alemanha)
- ✅ Capas visuais (20% com imagens)
- ✅ Sinopses reais de Google Books API
- ✅ 38 tags específicas (Arte, Ficção, Política, História, etc.)
- ✅ Prêmios literários (10 prêmios, 50 livros premiados)
- ✅ Dashboard com gráficos interativos
- ✅ Filtros avançados (6 dimensões)
- ✅ 🤖 Busca inteligente com Claude API
- ✅ Responsivo (mobile + desktop)
- ✅ Navegação entre páginas

---

## 📈 Próximos Passos (Opcional)

1. Deploy para servidor web (Vercel, Heroku, AWS)
2. Adicionar mais prêmios (2025+)
3. Implementar favoritos/lista de desejos
4. Cache de recomendações
5. Melhorar cobertura de capas

---

**Criado com ❤️ usando Google Books API, ISBNdb e Claude API**

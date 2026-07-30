#!/usr/bin/env node
const fs = require('fs');

// Resenhas curtas e tags para cada livro DBA
const dbaResenhas = {
  '9786558261308': {
    titulo: 'Três',
    resenha: 'Experimental e inovador, "Três" de Ann Quin explora a fragmentação da identidade e da narrativa através de três personagens entrelaçados. Uma obra que desafia as convenções literárias, mergulhando em fluxos de consciência e realidades paralelas. Publicado originalmente em 1966, permanece surpreendentemente contemporâneo em sua abordagem desconstrutiva da forma romanesca.',
    tags: ['Ficção experimental', 'Modernismo', 'Fragmentação', 'Identidade', 'Vanguarda']
  },
  '9786558261063': {
    titulo: 'Orbital - Vencedor do Booker Prize 2024',
    resenha: 'Ganhador do Booker Prize 2024, "Orbital" de Samantha Harvey oferece uma meditação poética sobre o espaço, a humanidade e nossa relação com o cosmos. Acompanhando astronautas em órbita, o romance entrelaça ficção científica com filosofia existencial, criando uma obra que questiona nossa posição no universo e a fragilidade do planeta Terra.',
    tags: ['Ficção científica', 'Filosofia', 'Premiado', 'Espaço', 'Poesia']
  },
  '9786558261018': {
    titulo: 'A cabeça boa',
    resenha: 'Narrativa intimista que explora as complexidades da mente e emoção, seguindo personagens em busca de compreensão. Com prosa lírica e introspectiva, a obra de Lilian Sais investiga as relações humanas e os conflitos internos, oferecendo reflexões sobre identidade, desejo e conexão emocional em um mundo fragmentado.',
    tags: ['Psicologia', 'Intimismo', 'Relacionamentos', 'Introspecção', 'Contemporâneo']
  },
  '9786558260967': {
    titulo: 'Cadelas de aluguel',
    resenha: 'Obra provocadora de Dahlia de la Cerda que examina marginalidade, sobrevivência e agência feminina através de personagens periféricos. Com linguagem crua e sem censura, o livro confronta o leitor com realidades incômodas, explorando como as mulheres negociam poder em contextos de vulnerabilidade extrema.',
    tags: ['Feminismo', 'Marginalidade', 'Crítica social', 'Sobrevivência', 'LGBTQIA+']
  },
  '9786558261247': {
    titulo: 'Aconteceu em Key Biscayne',
    resenha: 'Um retrato multifacetado de vidas cruzadas em um bairro de Miami, onde Xita Rubert tece histórias de imigrantes, identidades fluidas e pertencimento. A narrativa colada em lugar específico revela como comunidades se formam, se desintegram e se reinventam em contextos de exílio e diáspora.',
    tags: ['Migração', 'Identidade', 'Comunidade', 'Diáspora', 'Realismo']
  },
  '9786558260806': {
    titulo: 'Juntas e medulas',
    resenha: 'Obra de Walter Kempowski que combina história pessoal com contexto político, entrelaçando memória e ficção. O romance explora gerações de uma família alemã, investigando como história individual e coletiva se intersectam, especialmente sob regimes totalitários e seus efeitos duradouros.',
    tags: ['Memória', 'História', 'Família', 'Política', 'Autoficção']
  },
  '9786558260769': {
    titulo: 'O que não tem nome',
    resenha: 'Piedad Bonnett oferece uma narrativa profundamente pessoal que explora luto, melancolia e a impossibilidade de expressar certas experiências. O livro abraça o silêncio e o inefável, criando um espaço onde o que não pode ser nomeado persiste de forma poderosa e transformadora.',
    tags: ['Luto', 'Melancolia', 'Emoção', 'Silêncio', 'Poesia']
  },
  '9786558260875': {
    titulo: 'Tinha um tsunami no caminho',
    resenha: 'Colaboração de Deborah Telesio e Marie Felice Weinberg que mescla narrativa pessoal com reflexão sobre desastres naturais e humanos. A obra questiona resilência, vulnerabilidade e as maneiras como comunidades confrontam catástrofes inevitáveis e as consequências que deixam.',
    tags: ['Desastre', 'Resiliência', 'Natureza', 'Coletivo', 'Testimonio']
  },
  '9786558260899': {
    titulo: 'Nem mesmo os mortos',
    resenha: 'Juan Gómez Bárcena cria uma narrativa sombria que situa a morte como personagem central, explorando como a mortalidade permeia relacionamentos, histórias e paisagens. Com prosa poética e perturbadora, o romance questiona a fronteira entre vida e morte, presença e ausência.',
    tags: ['Morte', 'Escuridão', 'Presença', 'Poesia', 'Sombrio']
  },
  '9786558260677': {
    titulo: 'Nelson Freire: O segredo do piano',
    resenha: 'Olivier Bellamy explora a vida do lendário pianista Nelson Freire através de prosa que captura a essência da dedicação artística. O livro examina como talento, disciplina e paixão moldam uma vida dedicada à música, oferecendo insights sobre o processo criativo e o preço da excelência.',
    tags: ['Biografia', 'Música', 'Arte', 'Dedicação', 'Criar']
  },
  '9786558260837': {
    titulo: 'O diabo das províncias Fábula em miniaturas',
    resenha: 'Juan Cárdenas oferece uma série de histórias que funcionam como fábulas modernas, explorando corrupção, ambição e transformação espiritual na América Latina. Com tom mítico e irônico, as narrativas conectam o particular ao universal, o local ao transcendental.',
    tags: ['Fábula', 'América Latina', 'Corrupção', 'Mítico', 'Contos']
  },
  '9786558260912': {
    titulo: 'Tédio terminal',
    resenha: 'Izumi Suzuki mergulha em estados de alienação e apatia, explorando a experiência contemporânea do tédio existencial. O romance examina personagens à beira do colapso emocional, questionando significado, propósito e a possibilidade de conexão em mundos fragmentados e isolados.',
    tags: ['Existencialismo', 'Alienação', 'Apatia', 'Psicologia', 'Modernidade']
  },
  '9786558260783': {
    titulo: 'Uma oportunidade',
    resenha: 'Pablo Katchadjian apresenta uma reflexão sobre possibilidade, escolha e o que significa viver com chance renovada. A narrativa questiona como personagens navegam momentos críticos de virada, explorando as consequências de decisões que redirecionam trajetórias e transformam vidas.',
    tags: ['Transformação', 'Oportunidade', 'Escolha', 'Destino', 'Redenção']
  },
  '9786558260950': {
    titulo: 'A Grande Porção de Lixo do Pacífico e outros contos',
    resenha: 'Vinícius Portella coleta histórias que navegam pela intersecção de ecologia, consumo e humanidade. Os contos oferecem crítica social através de narrativas que confrontam nossa relação com resíduos, natureza e os restos invisíveis de nossas civilizações consumistas.',
    tags: ['Ecologia', 'Contos', 'Crítica social', 'Consumismo', 'Natureza']
  }
};

console.log('✅ Resenhas e tags criadas para 13 livros únicos da DBA\n');
console.log(JSON.stringify(dbaResenhas, null, 2));

fs.writeFileSync('/tmp/dba-resenhas.json', JSON.stringify(dbaResenhas, null, 2));
console.log('\n✓ Salvo em /tmp/dba-resenhas.json');

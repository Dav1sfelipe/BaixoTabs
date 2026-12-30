/**
 * Conteudo de demonstracao: artistas, musicas, letras e linhas de baixo sao
 * ficticios e foram criados para este projeto. Nenhuma obra de terceiros e reproduzida.
 *
 * Harmonia: "Em G | D A" = dois blocos de tablatura, com dois compassos cada.
 * Cada verso da letra acompanha o bloco de mesma posicao.
 */
export const ARTISTS = [
  { name: 'Cais Elétrico', genre: 'rock', motif: 'wave', hue: 200, bio: 'Quarteto fictício de rock nascido em um galpão à beira do porto. As linhas de baixo são diretas, em colcheias, e carregam as músicas do começo ao fim.' },
  { name: 'Neblina Pop', genre: 'pop', motif: 'grid', hue: 300, bio: 'Projeto fictício de pop noturno, com sintetizadores e um contrabaixo dançante sempre à frente da mixagem.' },
  { name: 'Coral do Vale', genre: 'gospel', motif: 'sun', hue: 42, bio: 'Grupo vocal fictício que mistura arranjos de coral com uma cozinha de baixo e bateria cheia de respiro.' },
  { name: 'Aurora Quintal', genre: 'mpb', motif: 'leaf', hue: 130, bio: 'Cantora e compositora fictícia. Suas canções falam de casa, de tempo e de pequenos rituais, com baixo melódico e econômico.' },
  { name: 'Ferro Velho 77', genre: 'metal', motif: 'bolt', hue: 8, bio: 'Banda fictícia de metal que grava com o contrabaixo afinado um tom abaixo (D G C F) e palheta pesada.' },
  { name: 'Raiz do Sol', genre: 'reggae', motif: 'sun', hue: 95, bio: 'Coletivo fictício de reggae. O grave conduz, a guitarra responde e o silêncio também faz parte do groove.' },
  { name: 'Baile Subsolo', genre: 'funk', motif: 'rings', hue: 275, bio: 'Banda fictícia de funk e groove. Oitavas, notas mortas e muita pausa bem colocada.' },
  { name: 'Trio Meia-Noite', genre: 'jazz', motif: 'moon', hue: 220, bio: 'Trio fictício de piano, contrabaixo e bateria, dedicado ao walking bass em andamentos médios.' },
  { name: 'Poeira & Slide', genre: 'blues', motif: 'road', hue: 28, bio: 'Dupla fictícia de blues de estrada, com doze compassos, shuffle e histórias de posto de gasolina.' },
  { name: 'Irmãos Boiadeiro', genre: 'sertanejo', motif: 'road', hue: 55, bio: 'Dupla fictícia de sertanejo que aposta em baixo simples, tônica e quinta, para deixar a voz contar a história.' },
  { name: 'Laboratório 4 Cordas', genre: 'outros', motif: 'strings', hue: 155, bio: 'Série de estudos originais da BaixoTabs para treinar técnica, leitura de tablatura e resistência.' }
];

export const ALBUMS = [
  { artist: 'Cais Elétrico', title: 'Maré de Distorção', year: 2019, motif: 'wave', hue: 200 },
  { artist: 'Cais Elétrico', title: 'Farol', year: 2023, motif: 'lighthouse', hue: 8 },
  { artist: 'Neblina Pop', title: 'Cidade Lilás', year: 2021, motif: 'grid', hue: 300 },
  { artist: 'Coral do Vale', title: 'Luz na Varanda', year: 2020, motif: 'sun', hue: 42 },
  { artist: 'Aurora Quintal', title: 'Quintal de Dentro', year: 2018, motif: 'leaf', hue: 130 },
  { artist: 'Ferro Velho 77', title: 'Fornalha', year: 2017, motif: 'bolt', hue: 8 },
  { artist: 'Raiz do Sol', title: 'Areia Quente', year: 2022, motif: 'sun', hue: 95 },
  { artist: 'Baile Subsolo', title: 'Grave no Peito', year: 2024, motif: 'rings', hue: 275 },
  { artist: 'Trio Meia-Noite', title: 'Fumaça Azul', year: 2016, motif: 'moon', hue: 220 },
  { artist: 'Poeira & Slide', title: 'Estrada 49', year: 2015, motif: 'road', hue: 28 },
  { artist: 'Irmãos Boiadeiro', title: 'Cerca de Arame', year: 2022, motif: 'road', hue: 55 },
  { artist: 'Laboratório 4 Cordas', title: 'Estudos para Baixo', year: 2025, motif: 'strings', hue: 155 }
];

const DEMO_VIDEO = 'Vídeo de demonstração do player: Big Buck Bunny, © Blender Foundation (CC BY 3.0). Não é um vídeo desta música.';

export const SONGS = [
  {
    title: 'Farol Aceso', album: 'Farol', genre: 'rock', key: 'Em', bpm: 116, difficulty: 'iniciante', groove: 'rock',
    timed: true, video: { provider: 'youtube', externalId: 'aqz-KE-bpKQ', title: DEMO_VIDEO },
    sections: [
      { type: 'introducao', chords: 'Em G | D A' },
      { type: 'verso', chords: 'Em G | D A | Em G | D A', lyrics: ['Ficou um farol aceso no cais', 'riscando o mar pra me chamar', 'Guardei no bolso o que era de paz', 'e aprendi devagar a voltar'] },
      { type: 'pre-refrao', chords: 'C D', lyrics: ['E se a noite apertar o passo'] },
      { type: 'refrao', chords: 'G D | Em C', lyrics: ['Deixa a luz acesa pra mim', 'que eu chego antes da maré subir'] },
      { type: 'ponte', chords: 'C G | D B', lyrics: ['Nem todo barco quer um porto', 'tem barco que só quer o sal'] },
      { type: 'final', chords: 'Em G | Em Em' }
    ]
  },
  {
    title: 'Maré de Distorção', album: 'Maré de Distorção', genre: 'rock', key: 'Am', bpm: 138, difficulty: 'intermediario', groove: 'drive',
    sections: [
      { type: 'introducao', chords: 'Am F | C G' },
      { type: 'verso', chords: 'Am F | C G', lyrics: ['Liga o motor que a rua é curta', 'e o som não cabe na garagem'] },
      { type: 'refrao', chords: 'F G | Am C', lyrics: ['Sobe, sobe a maré de distorção', 'leva o que sobrou do meu chão'] },
      { type: 'solo', chords: 'Am G | F E' },
      { type: 'final', chords: 'Am F | Am Am' }
    ]
  },
  {
    title: 'Janela do Sétimo Andar', art: { motif: 'windows', hue: 30 }, album: 'Farol', genre: 'rock', key: 'D', bpm: 96, difficulty: 'iniciante', groove: 'half',
    sections: [
      { type: 'introducao', chords: 'D A' },
      { type: 'verso', chords: 'D A | Bm G', lyrics: ['Da janela do sétimo andar', 'a cidade parece um aquário'] },
      { type: 'refrao', chords: 'G A | D Bm', lyrics: ['E eu respiro fundo outra vez', 'conto as luzes de dez em dez'] },
      { type: 'final', chords: 'G D' }
    ]
  },
  {
    title: 'Cidade Lilás', album: 'Cidade Lilás', genre: 'pop', key: 'F#m', bpm: 122, difficulty: 'intermediario', groove: 'octave',
    sections: [
      { type: 'introducao', chords: 'F#m D | A E' },
      { type: 'verso', chords: 'F#m D | A E', lyrics: ['Neon na poça, passo no ar', 'a gente dança sem combinar'] },
      { type: 'pre-refrao', chords: 'Bm C#m', lyrics: ['Vem, que o relógio já dormiu'] },
      { type: 'refrao', chords: 'D E | F#m A', lyrics: ['Na cidade lilás ninguém tem pressa', 'a noite é longa e recomeça'] },
      { type: 'final', chords: 'F#m D' }
    ]
  },
  {
    title: 'Recado no Espelho', art: { motif: 'rings', hue: 325 }, album: 'Cidade Lilás', genre: 'pop', key: 'C', bpm: 104, difficulty: 'iniciante', groove: 'pop',
    sections: [
      { type: 'introducao', chords: 'C G | Am F' },
      { type: 'verso', chords: 'C G | Am F', lyrics: ['Deixei um recado no espelho', 'escrito com o dedo no vapor'] },
      { type: 'refrao', chords: 'F G | C Am', lyrics: ['Volta quando der saudade', 'volta sem avisar o amor'] },
      { type: 'final', chords: 'F C' }
    ]
  },
  {
    title: 'Luz na Varanda', album: 'Luz na Varanda', genre: 'gospel', key: 'G', bpm: 76, difficulty: 'iniciante', groove: 'half',
    sections: [
      { type: 'introducao', chords: 'G D | Em C' },
      { type: 'verso', chords: 'G D | Em C', lyrics: ['Quando a manhã chegou mansinha', 'tua luz já estava na varanda'] },
      { type: 'refrao', chords: 'C D | G Em', lyrics: ['Eu canto porque fui cuidado', 'e cada passo teve abrigo'] },
      { type: 'ponte', chords: 'Am C | D D', lyrics: ['Nenhum inverno dura sempre', 'nenhuma espera foi em vão'] },
      { type: 'final', chords: 'C G' }
    ]
  },
  {
    title: 'Mesa Posta', art: { motif: 'sun', hue: 20 }, album: 'Luz na Varanda', genre: 'gospel', key: 'Bb', bpm: 88, difficulty: 'avancado', groove: 'walk',
    sections: [
      { type: 'introducao', chords: 'Bb Eb | F Bb' },
      { type: 'verso', chords: 'Bb Eb | F Bb', lyrics: ['A mesa é posta pra quem chega', 'tem pão, tem riso e tem lugar'] },
      { type: 'refrao', chords: 'Eb F | Gm Bb', lyrics: ['Pode entrar, a casa é grande', 'pode entrar e descansar'] },
      { type: 'final', chords: 'Eb Bb' }
    ]
  },
  {
    title: 'Quintal de Dentro', album: 'Quintal de Dentro', genre: 'mpb', key: 'Dm', bpm: 92, difficulty: 'intermediario', groove: 'bossa',
    sections: [
      { type: 'introducao', chords: 'Dm7 G7 | C7M A7' },
      { type: 'verso', chords: 'Dm7 G7 | C7M A7', lyrics: ['Plantei um pé de tarde boa', 'no meu quintal de dentro'] },
      { type: 'refrao', chords: 'F G | Em7 A7', lyrics: ['Rega devagar que a flor é tímida', 'só abre quando escuta o vento'] },
      { type: 'final', chords: 'Dm7 C7M' }
    ]
  },
  {
    title: 'Xícara Azul', art: { motif: 'moon', hue: 205 }, album: 'Quintal de Dentro', genre: 'mpb', key: 'A', bpm: 84, difficulty: 'iniciante', groove: 'bossa',
    sections: [
      { type: 'introducao', chords: 'A F#m' },
      { type: 'verso', chords: 'A F#m | D E', lyrics: ['Tem uma xícara azul na pia', 'e a tua falta na cadeira'] },
      { type: 'refrao', chords: 'D E | A F#m', lyrics: ['Café sozinho esfria cedo', 'conversa boa é que incendeia'] },
      { type: 'final', chords: 'D A' }
    ]
  },
  {
    title: 'Fornalha', album: 'Fornalha', genre: 'metal', key: 'Dm', bpm: 164, difficulty: 'avancado', groove: 'gallop', tuning: 'D G C F',
    sections: [
      { type: 'introducao', chords: 'Dm Dm | Bb C' },
      { type: 'verso', chords: 'Dm Bb | C Dm', lyrics: ['Bate o martelo, acorda o chão', 'faísca viva em cada mão'] },
      { type: 'refrao', chords: 'Bb C | Dm F', lyrics: ['Abre a fornalha, deixa queimar', 'o que era medo vai virar aço'] },
      { type: 'solo', chords: 'Dm C | Bb A' },
      { type: 'final', chords: 'Dm Dm' }
    ]
  },
  {
    title: 'Areia Quente', album: 'Areia Quente', genre: 'reggae', key: 'Am', bpm: 78, difficulty: 'iniciante', groove: 'reggae',
    timed: true, video: { provider: 'vimeo', externalId: '1084537', title: DEMO_VIDEO },
    sections: [
      { type: 'introducao', chords: 'Am G | F G' },
      { type: 'verso', chords: 'Am G | F G', lyrics: ['Pé na areia, cabeça no vento', 'o dia passa no seu andamento'] },
      { type: 'refrao', chords: 'F G | Am Am', lyrics: ['Deixa o sol resolver por nós', 'deixa o grave ser a nossa voz'] },
      { type: 'final', chords: 'Am G' }
    ]
  },
  {
    title: 'Rede e Maresia', art: { motif: 'wave', hue: 172 }, album: 'Areia Quente', genre: 'reggae', key: 'C', bpm: 74, difficulty: 'intermediario', groove: 'reggae',
    sections: [
      { type: 'introducao', chords: 'C F' },
      { type: 'verso', chords: 'C F | G F', lyrics: ['Balança a rede, balança a rua', 'maresia escreve na pele nua'] },
      { type: 'refrao', chords: 'F G | C Am', lyrics: ['Hoje não tem pressa de ir', 'hoje a gente aprende a ficar'] },
      { type: 'final', chords: 'F C' }
    ]
  },
  {
    title: 'Grave no Peito', album: 'Grave no Peito', genre: 'funk', key: 'E', bpm: 108, difficulty: 'avancado', groove: 'funk',
    sections: [
      { type: 'introducao', chords: 'E7 E7 | A7 E7' },
      { type: 'verso', chords: 'E7 E7 | A7 E7', lyrics: ['Desce a escada, segue o som', 'que o subsolo já esquentou'] },
      { type: 'refrao', chords: 'A7 B7 | E7 E7', lyrics: ['Grave no peito, pé no compasso', 'quem tá parado perdeu espaço'] },
      { type: 'solo', chords: 'E7 A7 | B7 E7' },
      { type: 'final', chords: 'E7 E7' }
    ]
  },
  {
    title: 'Fumaça Azul', album: 'Fumaça Azul', genre: 'jazz', key: 'Cm', bpm: 126, difficulty: 'avancado', groove: 'walk',
    sections: [
      { type: 'introducao', chords: 'Cm7 Fm7 | G7 Cm7' },
      { type: 'verso', label: 'Tema A', chords: 'Cm7 Fm7 | Bb7 Eb7M' },
      { type: 'ponte', label: 'Tema B', chords: 'Ab7M D7 | G7 G7' },
      { type: 'solo', chords: 'Cm7 Fm7 | G7 Cm7' },
      { type: 'final', chords: 'Fm7 Cm7' }
    ]
  },
  {
    title: 'Estrada 49', album: 'Estrada 49', genre: 'blues', key: 'A', bpm: 98, difficulty: 'intermediario', groove: 'walk',
    sections: [
      { type: 'introducao', chords: 'A7 E7' },
      { type: 'verso', chords: 'A7 A7 | D7 A7 | E7 D7', lyrics: ['Peguei a quarenta e nove no sereno', 'só o rádio e o farol por companhia', 'cada curva tem um nome pequeno'] },
      { type: 'solo', chords: 'A7 D7 | E7 A7' },
      { type: 'final', chords: 'D7 A7' }
    ]
  },
  {
    title: 'Cerca de Arame', album: 'Cerca de Arame', genre: 'sertanejo', key: 'D', bpm: 82, difficulty: 'iniciante', groove: 'rootfifth',
    sections: [
      { type: 'introducao', chords: 'D A | G D' },
      { type: 'verso', chords: 'D A | G D', lyrics: ['Do lado de lá da cerca de arame', 'ficou a menina e o seu lenço'] },
      { type: 'refrao', chords: 'G A | D Bm', lyrics: ['Poeira levanta, saudade não', 'essa só deita no coração'] },
      { type: 'final', chords: 'G D' }
    ]
  },
  {
    title: 'Estudo nº 1: Tônicas e Quintas', album: 'Estudos para Baixo', genre: 'outros', key: 'G', bpm: 70, difficulty: 'iniciante', groove: 'rootfifth',
    sections: [
      { type: 'introducao', label: 'Aquecimento', chords: 'G C' },
      { type: 'verso', label: 'Exercício', chords: 'G C | D G | Em C | D G' },
      { type: 'final', chords: 'C G' }
    ]
  },
  {
    title: 'Estudo nº 2: Oitavas em Movimento', art: { motif: 'strings', hue: 265 }, album: 'Estudos para Baixo', genre: 'outros', key: 'Am', bpm: 90, difficulty: 'intermediario', groove: 'octave',
    sections: [
      { type: 'introducao', label: 'Aquecimento', chords: 'Am G' },
      { type: 'verso', label: 'Exercício', chords: 'Am G | F G | C D | E Am' },
      { type: 'final', chords: 'Am Am' }
    ]
  }
];

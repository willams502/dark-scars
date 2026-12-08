// Roteiro de diálogos fiel a roteiro_prologo.md, ato1_biblioteca_e_hank.md e biblia_personagens_e_hub.md

export const DIALOGUES = {
  // CENA 00: A LAREIRA (Intro)
  fireplace_intro: [
    { who: 'NETO', text: 'Vovô… é verdade que você conheceu um demônio?' },
    { who: 'AVO', text: 'Demônio não… Zaliel era mais do que isso. Quer ouvir essa história mais uma vez?' },
    { who: 'NETO', text: 'Sim! Começa daquela manhã escura!' },
    { who: 'AVO', text: 'Tudo começou numa manhã em que o céu estava escuro como breu…' },
  ],

  // CENA 01: CLAREIRA (975)
  clearing_zaliel: [
    { who: 'ZALIEL', text: 'Quando… nós estamos, mortal?' },
    { who: 'PROTAGONISTA', text: 'N-não entendi, senhor…' },
    { who: 'ZALIEL', text: 'Em que época estamos?' },
    { who: 'PROTAGONISTA', text: 'Acho que… 975?' },
    { who: 'ZALIEL', text: 'Então… ainda não é tarde demais.' },
    { who: 'PROTAGONISTA', text: 'Espera… vamos? Quem é você? Quem está procurando?' },
    { who: 'ZALIEL', text: 'Hm? Eu sou Zaliel. Um híbrido — nascido da união entre uma humana e um demônio. Mas prefiro ser chamado de arcanista, não de aberração… como você provavelmente pensou.' },
    { who: 'ZALIEL', text: 'Vem, jovem. Não temos tempo a perder. Aproxime-se do círculo e segure minha mão.' },
  ],

  clearing_cast: [
    { who: 'ZALIEL', text: 'Sangina Mearma, Ascendarum Cavea!' },
    { who: 'ZALIEL', text: 'Espero que ainda esteja vivo, companheiro… estou indo lhe buscar.' },
  ],

  // CENA 02: CELA DAS CORRENTES
  cell_enter: [
    { who: 'PROTAGONISTA', text: 'Estava procurando… ela?' },
    { who: 'ZALIEL', text: 'Ela? O que está dizendo? Estou procurando um companheiro de guerra.' },
    { who: 'ZALIEL', text: '…Ela não deveria estar aqui. Solte-a. Precisamos seguir — encontrá-lo.' },
  ],

  cell_maya_free: [
    { who: 'MAYA_FERAL', text: 'Não adianta querer correr… se você não sabe onde quer chegar.' },
    { who: 'ZALIEL', text: 'Você me convenceu. Agora, vem com a gente.' },
    { who: 'ZALIEL', text: 'Temos que encontrar o Hank. Provavelmente ele sabe onde o prenderam.' },
  ],

  // CENA 03: HALL DA BIBLIOTECA
  hall_intro: [
    { who: 'BIBLIOTECARIA', text: 'Ele não me deu permissão para dizer em qual seção está… e também não me ordenou impedi-los de procurá-lo. Portanto, sintam-se à vontade. Honestamente, não me importo nem um pouco com isso.' },
    { who: 'ZALIEL', text: 'Nesse estado, você não é útil para nós. Tome isso e recupere sua forma anterior.' },
  ],

  hall_gear: [
    { who: 'ZALIEL', text: 'Certo, Maya. Precisamos encontrar o Hank. Mas duvido que ele esteja sozinho nessa biblioteca. Tome essas adagas — caso algo aconteça.' },
    { who: 'ZALIEL', text: 'E você, garoto. Pegue este escudo e esta espada leve. Espero que não morra.' },
    { who: 'ZALIEL', text: 'E leve estes selos de invocação. Quando encontrar o Hank, pingue sangue no selo — apareceremos na hora. Mas cuidado: não sei em que estado aquele anão está.' },
    { who: 'MAYA', text: 'Depois… eu explico essa transformação. Boa sorte no Corredor do Meio.' },
  ],

  hall_librarian_tip: [
    { who: 'BIBLIOTECARIA', text: 'Se fizer barulho demais nas alas, os guardiões de tinta vão cuidar disso. Tente não sujar os tomos raros com sangue.' },
  ],

  hall_return_death: [
    { who: 'BIBLIOTECARIA', text: 'Ah. Voltou inteiro… quase. Zaliel realmente fez um bom trabalho nesses selos. Só evite sangrar no tapete.' },
    { who: 'ZALIEL', text: 'Vivo. Ótimo. Descanse um segundo, garoto — Hank não vai se encontrar sozinho.' },
  ],

  hall_post_hank: [
    { who: 'BIBLIOTECARIA', text: 'Isto é uma biblioteca, anão. Existe uma regra muito antiga chamada silêncio.' },
    { who: 'HANK', text: 'E existe uma regra ainda mais antiga chamada "sem arma afiada, todo mundo morre", orelhuda! E aí, garoto — quando quiser revisitar o Corredor do Meio, é só entrar.' },
  ],

  // EVENTOS DO CORREDOR DO MEIO
  corridor_maya: [
    { who: 'MAYA', text: 'Chegou até aqui sem precisar do selo? Estou começando a achar que o Zaliel não errou ao te trazer.' },
    { who: 'PROTAGONISTA', text: 'Achou algum sinal do Hank no corredor da esquerda?' },
    { who: 'MAYA', text: 'Só o cheiro dele — ferro queimado, cerveja velha e raiva. Ele veio para o seu lado, garoto. Toma isso antes de seguir. Não me faça ter que te carregar de volta.' },
  ],

  corridor_zaliel: [
    { who: 'ZALIEL', text: 'Meu corredor deu em um selo antigo da Biblioteca. O lugar muda de forma… mas o rastro do Hank está ficando forte onde você está.' },
    { who: 'PROTAGONISTA', text: 'Se eu encontrar ele, ativo o selo na hora.' },
    { who: 'ZALIEL', text: 'Não subestime um anão que sobreviveu ao que nós sobrevivemos. Pegue um pouco do meu poder pelo selo. Vai precisar.' },
  ],

  // BOSS FIGHT: HANK
  hank_intro: [
    { who: 'HANK', text: 'MAIS UM DOS CÃES DA BIBLIOTECA?! Já falei praquela elfa maldita que eu não vou devolver a chave!' },
    { who: 'PROTAGONISTA', text: 'Espera! Eu não trabalho pra ela! O Zaliel me mandou—!' },
    { who: 'HANK', text: 'Zaliel?! Aquele desgraçado sumiu há séculos! Você cheira a magia de sangue dele… truque barato de ilusão! Se deu um passo aqui dentro, vai sair em pedaços!' },
  ],

  hank_intro_repeat: [
    { who: 'HANK', text: 'Voltou, moleque?! Aquele selo de sangue… não pode ser truque. Mostra de novo se aguenta o calor da minha bigorna!' },
  ],

  hank_phase2: [
    { who: 'HANK', text: 'Hmph… você não é uma sombra de tinta! Sangra de verdade! Então mostra se aguenta o calor da forja!' },
  ],

  hank_player_defeated: [
    { who: 'HANK', text: 'Esse símbolo… não pode ser…!' },
  ],

  hank_defeated_prompt: [
    { who: 'HANK', text: 'Droga… tô enferrujado mesmo… vai lá, garoto. Acaba com isso.' },
  ],

  hank_victory: [
    { who: 'PROTAGONISTA', text: 'Eu disse que não sou inimigo. Zaliel mandou chamar.' },
    { who: 'ZALIEL', text: 'Você sempre foi cabeça-dura, anão. Ainda sabe forjar, ou só sabe quebrar estantes?' },
    { who: 'HANK', text: 'Zaliel… seu híbrido desgraçado. Você tá vivo mesmo. E… espera aí. Essa aí do teu lado não é—?' },
    { who: 'MAYA', text: 'Longa história, Hank. E a gente tá sem tempo. Onde eles prenderam o nosso companheiro?' },
    { who: 'HANK', text: 'Vocês chegaram tarde… e cedo ao mesmo tempo. Ele não tá mais nessa ala. Levaram ele pro Arquivo Profundo — abaixo das raízes da Biblioteca. E a elfa lá de cima sabe muito bem como abrir o caminho.' },
  ],

  // INTERLÚDIO DA LAREIRA (FIM DO ATO I)
  fireplace_outro: [
    { who: 'NETO', text: 'Você venceu um anão guerreiro sozinho, vovô?!' },
    { who: 'AVO', text: 'Haha… digamos que ele estava cansado, e o escudo do Zaliel aguentou mais pancada do que eu. Mas o pior ainda nem tinha começado…' },
  ],
};

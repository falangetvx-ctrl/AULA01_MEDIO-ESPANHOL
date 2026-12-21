/* ============================================================
   CONTEÚDO E RECURSOS DA AULA — altere as perguntas, os diálogos, o vocabulário e os caminhos aqui.
   ============================================================ */

// Banco de dados: alfabeto, perguntas, palavras, pistas e grade de caça-palavras.
const DATA={
    // Cada objeto contém a letra, o nome espanhol, um exemplo espanhol e sua tradução em português.
    "alphabet": [
        {"letter": "A", "name": "a", "word": "acorde", "pt": "acorde"},
        {"letter": "B", "name": "be", "word": "banda", "pt": "banda"},
        {"letter": "C", "name": "ce", "word": "canción", "pt": "canção"},
        {"letter": "D", "name": "de", "word": "danza", "pt": "dança"},
        {"letter": "E", "name": "e", "word": "escenario", "pt": "palco"},
        {"letter": "F", "name": "efe", "word": "fiesta", "pt": "festa"},
        {"letter": "G", "name": "ge", "word": "guitarra", "pt": "violão"},
        {"letter": "H", "name": "hache", "word": "hola", "pt": "olá"},
        {"letter": "I", "name": "i", "word": "instrumento", "pt": "instrumento"},
        {"letter": "J", "name": "jota", "word": "Jalisco", "pt": "Jalisco (estado)"},
        {"letter": "K", "name": "ka", "word": "kilo", "pt": "quilo"},
        {"letter": "L", "name": "ele", "word": "letra", "pt": "letra"},
        {"letter": "M", "name": "eme", "word": "mariachi", "pt": "música mexicana"},
        {"letter": "N", "name": "ene", "word": "nota", "pt": "nota"},
        {"letter": "Ñ", "name": "eñe", "word": "niña", "pt": "menina"},
        {"letter": "O", "name": "o", "word": "orquesta", "pt": "orquestra"},
        {"letter": "P", "name": "pe", "word": "plaza", "pt": "praça"},
        {"letter": "Q", "name": "cu", "word": "queso", "pt": "queijo"},
        {"letter": "R", "name": "erre", "word": "ritmo", "pt": "ritmo"},
        {"letter": "S", "name": "ese", "word": "sonido", "pt": "som"},
        {"letter": "T", "name": "te", "word": "trompeta", "pt": "trompete"},
        {"letter": "U", "name": "u", "word": "uva", "pt": "uva"},
        {"letter": "V", "name": "uve", "word": "violín", "pt": "violino"},
        {"letter": "W", "name": "uve doble", "word": "wifi", "pt": "wi-fi"},
        {"letter": "X", "name": "equis", "word": "xilófono", "pt": "xilofone"},
        {"letter": "Y", "name": "ye", "word": "yogur", "pt": "iogurte"},
        {"letter": "Z", "name": "zeta", "word": "zapato", "pt": "sapato"}
    ],
    // Formato de cada questão: [pergunta, [alternativas], índice correto, explicação]. A primeira opção tem índice 0, a segunda 1 e a terceira 2.
    "quiz": [
        ["Quantas letras tem o alfabeto espanhol?", ["26", "27", "30"], 1, "São 27 letras, incluindo Ñ."],
        ["NOTA começa com N. Qual letra vem depois de N no alfabeto?", ["O", "M", "Ñ"], 2, "A letra Ñ vem logo depois de N."],
        ["Quais são as cinco vogais?", ["A E I O U", "A B C D E", "A I N O U"], 0, "As vogais são A, E, I, O e U."],
        ["Qual é o nome da letra H?", ["hache", "ge", "jota"], 0, "H se chama hache. Em geral, não tem som."],
        ["VIOLÍN começa com V. Qual é o nome da letra V?", ["be", "uve", "equis"], 1, "Uve é o nome recomendado para V."],
        ["Qual palavra contém a letra Ñ?", ["casa", "niña", "luna"], 1, "Niña significa menina."],
        ["Qual opção é um dígrafo?", ["RR", "A", "Ñ"], 0, "RR é um dígrafo, não uma letra independente."],
        [
            "Meg é uma cachorra. Qual diferença entre pero e perro?",
            ["Não há diferença", "Pero = mas; perro = cachorro", "Pero = cachorro; perro = mas"],
            1,
            "A troca de R por RR pode mudar o sentido."
        ]
    ],
    // Cada item contém word (palavra ouvida), answer (tradução certa) e options (texto com emoji).
    "listen": [
        {"word": "acorde", "answer": "acorde", "options": [["ritmo", "🥁"], ["acorde", "🎵"], ["palco", "🎭"]]},
        {"word": "canción", "answer": "canção", "options": [["canção", "🎶"], ["trompete", "🎺"], ["violão", "🎸"]]},
        {
            "word": "escenario",
            "answer": "palco",
            "options": [["violino", "🎻"], ["música tradicional mexicana", "🎺"], ["palco", "🎭"]]
        },
        {"word": "guitarra", "answer": "violão", "options": [["acorde", "🎵"], ["violão", "🎸"], ["ritmo", "🥁"]]},
        {
            "word": "mariachi",
            "answer": "música tradicional mexicana",
            "options": [["música tradicional mexicana", "🎺"], ["trompete", "🎺"], ["canção", "🎶"]]
        },
        {"word": "ritmo", "answer": "ritmo", "options": [["palco", "🎭"], ["violino", "🎻"], ["ritmo", "🥁"]]},
        {"word": "trompeta", "answer": "trompete", "options": [["trompete", "🎺"], ["violão", "🎸"], ["acorde", "🎵"]]},
        {
            "word": "violín",
            "answer": "violino",
            "options": [["canção", "🎶"], ["música tradicional mexicana", "🎺"], ["violino", "🎻"]]
        }
    ],
    // Cada palavra guarda a pista em português e a sequência de posições na grade (0 a 99).
    "search": [
        {"word": "MARIACHI", "clue": "Música tradicional mexicana", "cells": [21, 22, 23, 24, 25, 26, 27, 28]},
        {"word": "GUITARRA", "clue": "Violão", "cells": [9, 19, 29, 39, 49, 59, 69, 79]},
        {"word": "TROMPETA", "clue": "Trompete", "cells": [72, 73, 74, 75, 76, 77, 78, 79]},
        {"word": "RITMO", "clue": "Ritmo", "cells": [20, 30, 40, 50, 60]},
        {"word": "NOTA", "clue": "Nota", "cells": [42, 43, 44, 45]},
        {"word": "PLAZA", "clue": "Praça", "cells": [41, 51, 61, 71, 81]}
    ],
    // Grade fixa com 10 linhas e 10 colunas. A primeira posição é 0; a última é 99.
    "grid": [
        ["S", "I", "I", "N", "T", "O", "J", "E", "F", "G"],
        ["E", "U", "T", "U", "A", "B", "B", "F", "V", "U"],
        ["R", "M", "A", "R", "I", "A", "C", "H", "I", "I"],
        ["I", "T", "Q", "Y", "Y", "P", "Z", "T", "D", "T"],
        ["T", "P", "N", "O", "T", "A", "P", "Y", "X", "A"],
        ["M", "L", "E", "I", "O", "F", "T", "O", "L", "R"],
        ["O", "A", "V", "S", "G", "K", "T", "W", "F", "R"],
        ["J", "Z", "T", "R", "O", "M", "P", "E", "T", "A"],
        ["X", "A", "U", "V", "Ñ", "L", "B", "C", "L", "I"],
        ["Ñ", "Ñ", "Ñ", "B", "K", "W", "F", "N", "X", "P"]
    ]
};

// Caminhos dos dois PDFs originais, relativos ao arquivo HTML.
// Os nomes content e worksheet são chaves usadas pelos botões de download.
const PDFS={"content": "pdfs/Aula_01_Mariachi_Conteudo.pdf", "worksheet": "pdfs/Aula_01_Mariachi_Atividade_Escrita.pdf"};

// Títulos correspondentes aos oito slides.
const TITLES=['Boas-vindas', 'As cinco vogais', 'Letras A–M', 'Letras N–Z', 'A letra Ñ', 'Sons e diferenças', 'Os dígrafos', 'Vamos revisar'];

// Textos em português lidos pelo botão de resumo.
const SUMMARIES=[
    'O mariachi é uma tradição musical mexicana. Suas canções em espanhol contam histórias e celebram a cultura do México. Hoje aprenderemos as 27 letras do alfabeto e praticaremos a soletração.',
    'As cinco vogais são A, E, I, O e U.',
    'Estas são as primeiras treze letras. Toque em cada uma para ouvir o nome e uma palavra.',
    'A partir de N, a próxima letra é Ñ. Continue até Z.',
    'Ñ, chamada eñe, é uma letra independente e tem som parecido com NH em português.',
    'O nome da letra não é necessariamente seu som. H geralmente é muda. B e V representam o mesmo fonema no espanhol padrão. C e G podem mudar conforme a vogal.',
    'Dígrafos são combinações de duas letras que representam um som. CH, LL, RR, QU e GU em contextos específicos.',
    'Revise as cinco vogais, 27 letras, a letra Ñ e os dígrafos. Depois da explicação, peça ao professor o código da atividade.'
];

// Imagens por personagem. Índices: 0 repouso, 1 fala, 2 comemoração, 3 incentivo.
// Troque os arquivos WEBP na pasta imagens mantendo os nomes, ou altere os caminhos abaixo.
const SPRITES={
    "prof": ["imagens/professor_0_repouso.webp", "imagens/professor_1_fala.webp", "imagens/professor_2_comemoracao.webp",
         "imagens/professor_3_incentivo.webp"],
    "meg": ["imagens/meg_0_repouso.webp", "imagens/meg_1_fala.webp", "imagens/meg_2_comemoracao.webp", "imagens/meg_3_incentivo.webp"]
};

// Diálogo de cada slide: professor em espanhol/português e Meg em espanhol/português.
// Cada bloco tem quatro falas, na ordem: professor ES, professor PT, Meg ES e Meg PT.
const DIALOGS=[
    [
        '¡Bienvenidos a la plaza del mariachi! Hoy vamos a aprender el alfabeto.',
        'Bem-vindos à praça do mariachi! Hoje vamos aprender o alfabeto.',
        '¡Hola, amigos! ¡Estoy lista para cantar las letras!',
        'Olá, amigos! Estou pronta para cantar as letras!'
    ],
    [
        'Meg, A de acorde y E de escenario. Escucha las vocales.',
        'Meg, A de acorde e E de palco. Escute as vogais.',
        '¡A, E, I, O, U! Me gusta aprender.',
        'A, E, I, O, U! Gosto de aprender.'
    ],
    [
        'M de mariachi. Escucha: guitarra, violín y trompeta.',
        'M de mariachi. Escute: violão, violino e trompete.',
        '¡M de Meg también! ¡Eme, e, ge!',
        'M de Meg também! Eme, e, ge!'
    ],
    [
        'N de nota y Ñ de niña. Son letras diferentes.',
        'N de nota e Ñ de menina. São letras diferentes.',
        '¡Ahora sé que la eñe va después de la ene!',
        'Agora sei que a eñe vem depois do N!'
    ],
    ['La letra eñe suena como NH en portugués.', 'O som da letra eñe lembra NH em português.', '¡Niña! Escucho la eñe. ¿Y tú?',
         'Niña! Eu escuto a eñe. E você?'],
    [
        'En México, ce y ci suenan como ese. La hache suele ser muda.',
        'No México, CE e CI têm som de S. H geralmente é muda.',
        '¡Hola! Escribo la hache, pero no la pronuncio.',
        'Olá! Escrevo o H, mas não o pronuncio.'
    ],
    [
        'Perro y pero no significan lo mismo. Escucha la erre doble.',
        'Perro e pero não significam a mesma coisa. Escute o RR.',
        '¡Soy una perra! ¡La palabra perra tiene dos erres!',
        'Sou uma cachorra! E a palavra perra tem dois erres.'
    ],
    [
        '¡Excelente! Repasa las letras y prepárate para el desafío.',
        'Excelente! Revise as letras e prepare-se para o desafio.',
        '¡Vamos, amigos! Yo los acompaño.',
        'Vamos, amigos! Eu acompanho vocês.'
    ]
];

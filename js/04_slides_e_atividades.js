/* ============================================================
   SLIDES E ATIVIDADES — conteúdo visual dos oito slides, navegação, PDF, quiz, escuta e caça-palavras.
   ============================================================ */

// HTML de cada slide, na mesma ordem original. Edite aqui os textos dos slides.
// Cada função de lista retorna o HTML de um slide. O sinal + junta textos e resultados de funções; o índice começa em zero.
const slideMarkup=[
    // Slide 01 — Boas-vindas e introdução cultural ao mariachi.
    ()=>'<div class="slide cover"><div class="copy"><span class="stamp">🇲🇽 Destino 01 · México / Mariachi</span><h1>El alfabeto <em>español.</em></h1><p>¡Bienvenidos! O mariachi é uma tradição musical mexicana que reúne canto, violinos, trompetes e instrumentos de cordas. Suas canções em espanhol contam histórias e expressam sentimentos, festas e costumes do México. Nesta viagem com Alessandro e Meg, vamos conhecer essa cultura enquanto aprendemos as 27 letras do alfabeto espanhol.</p><div class="travel-name"><strong>Seus guias:</strong> Professor Alessandro e <b>Meg Maguaya Marraya de Maiara e Maraisa Carey</b></div><button class="primary" data-advance>Começar a viagem →</button></div>'+
        actorStage(0, true)+'</div>',
    // Slide 02 — As cinco vogais e ensaio com Meg.
    ()=>'<div class="slide"><span class="eyebrow">Escute e repita</span><h2>Las vocales</h2><p>Em espanhol, as cinco vogais são A, E, I, O e U. Geralmente têm pronúncia mais estável que no português.</p><div class="vowels">'+
        [['A', 'acorde', 'acorde'], ['E', 'escenario', 'palco'], ['I', 'instrumento', 'instrumento'], ['O', 'orquesta', 'orquestra'], ['U',
         'uva', 'uva']].map(([l, w, p])=>'<button class="vowel speak" data-say="'+w+'"><b>'+l+'</b><span lang="es">'+w+'</span><span>'+p+
        ' · 🔊</span></button>').join('')+'</div><div class="tip"><b>Em dupla:</b> diga uma vogal e peça ao colega que cite uma palavra. Depois, toque em cada vogal e ouça a palavra.</div><button class="secondary" data-vowel-rehearsal>▶ Ensaio das vogais com Meg</button><p id="vowelCue" role="status">Escute, repita e acompanhe a letra em destaque.</p></div>',
    // Slide 03 — Primeira metade do alfabeto, de A a M.
    ()=>'<div class="slide"><span class="eyebrow">Alfabeto · primeira metade</span><h2>De A até M</h2><p>Toque nas letras para ouvir seus nomes e palavras da nossa viagem. Observe acorde, canción, guitarra e mariachi.</p>'+
        letterGrid(0, 13)+'<div class="tip"><b>No caderno:</b> copie as letras e seus nomes em espanhol.</div></div>',
    // Slide 04 — Segunda metade do alfabeto, de N a Z.
    ()=>'<div class="slide"><span class="eyebrow">Alfabeto · segunda metade</span><h2>De N até Z</h2><p>Ñ vem depois de N. Nota e ritmo são palavras do universo da música. Uve, uve doble e ye são os nomes recomendados; existem variantes regionais.</p>'+
        letterGrid(13, 27)+'<div class="tip"><b>Participe:</b> soletre seu primeiro nome com um colega.</div></div>',
    // Slide 05 — A letra Ñ e seus exemplos.
    ()=>'<div class="slide"><span class="eyebrow">Uma letra especial</span><div class="feature"><div class="bigletter" lang="es">Ññ</div><div><h2>La eñe</h2><p>O som de Ñ se parece com NH em português. É uma letra, não um N com acento.</p><div class="pairs" style="margin-top:14px">'+
        tile('niña', '<p>menina</p>'+audioBtn('niña'))+tile('muñeca', '<p>boneca</p>'+audioBtn('muñeca'))+
        '</div></div></div><div class="tip">A troca muda o sentido: <b>cana</b> (fio de cabelo branco) e <b>caña</b> (cana).</div></div>',
    // Slide 06 — Letras com diferenças de pronúncia.
    ()=>'<div class="slide"><span class="eyebrow">Nome ≠ som</span><h2>Letras que merecem atenção</h2><div class="pairs">'+
        tile('H · hache', '<p>Normalmente não tem som: <b lang="es">hola, hotel</b>.</p>'+audioBtn('hola, hotel'))+tile('B / V',
         '<p>Representam o mesmo fonema no espanhol padrão: <b lang="es">barco, vaso</b>.</p>'+audioBtn('barco, vaso'))+tile('C · ce',
         '<p>CA, CO, CU: som de K. CE, CI: som de S no México e em grande parte da América; em parte da Espanha, som interdental.</p>'+
        audioBtn('casa, cine'))+tile('G / J', '<p>GA, GO, GU: como em gato. GE, GI e J têm som fricativo, com variações regionais.</p>'+
        audioBtn('gato, gente, jirafa'))+'</div></div>',
    // Slide 07 — Dígrafos do espanhol.
    ()=>'<div class="slide"><span class="eyebrow">Duas letras, um som</span><h2>Los dígrafos</h2><p>Não são letras independentes. Por isso, não aumentam as 27 letras do alfabeto.</p><div class="pairs">'+
        tile('CH', '<p><b lang="es">chico</b> — menino</p>'+audioBtn('chico'))+tile('LL',
         '<p><b lang="es">llave</b> — chave. A pronúncia varia por região.</p>'+audioBtn('llave'))+tile('RR',
         '<p><b lang="es">perro</b> — cachorro; <b lang="es">pero</b> — mas.</p>'+audioBtn('perro, pero'))+tile('QU / GU',
         '<p>Em <b lang="es">queso</b> e <b lang="es">guitarra</b>, o U não é pronunciado.</p>'+audioBtn('queso, guitarra'))+'</div></div>',
    // Slide 08 — Revisão e acesso às atividades.
    ()=>'<div class="slide"><span class="eyebrow">Hora de organizar o que aprendeu</span><h2>¡Muy bien, viajero!</h2><div class="pairs">'+
        tile('27 letras', '<p>O alfabeto inclui Ñ.</p>')+tile('5 vogais', '<p>A, E, I, O, U.</p>')+tile('Nome e som',
         '<p>H se chama hache, mas geralmente é muda.</p>')+tile('Dígrafos', '<p>CH, LL, RR e QU/GU em contextos específicos.</p>')+
        '</div><div class="tip"><b>Em voz alta ou por escrito:</b> soletre seu nome usando os nomes das letras em espanhol. Depois, soletre MEG. Confira no PDF.</div><details class="culture-ref"><summary>Referências culturais</summary><p><a href="https://ich.unesco.org/es/RL/el-mariachi-musica-de-cuerdas-canto-y-trompeta-00575" target="_blank" rel="noopener noreferrer">UNESCO: tradição do mariachi</a></p></details><button class="primary" data-finish>Concluir conteúdo e ir para atividades →</button></div>'
];

// Navega para um slide e atualiza o progresso de leitura.
function setSlide(i) {
    stopSpeech();
    clearTimeout(danceTimer);
    // Limita o número à faixa dos slides existentes para não ultrapassar as extremidades.
    state.slide=Math.max(0, Math.min(TITLES.length-1, i));
    // Registra um slide visitado somente uma vez.
    if(!state.seen.includes(state.slide))state.seen.push(state.slide);
    save();
    // Atualiza o conteúdo e os controles com o estado atual.
    renderSlide();
    if(panel!=='content')showPanel('content')
}

// Atualiza o slide, o menu lateral, os botões e a barra de progresso.
function renderSlide() {
    // Obtém o índice do slide em exibição.
    const i=state.slide;
    // Executa a função daquele slide e insere o HTML na área principal.
    $('slide').innerHTML=slideMarkup[i]();
    iniciarGloboAula();
    renderDialog(i);
    // Gera o menu de slides; destaca o atual e marca aqueles que já foram visitados.
    $('nav').innerHTML=TITLES.map((s, j)=>'<button data-slide="'+j+'" class="'+(j===i?'active':'')+'" '+(j===i?
        'aria-current="step"':'')+'><span class="num">'+String(j+1).padStart(2, '0')+'</span>'+s+(state.seen.includes(j)?' ✓':'')+'</button>').join('');
    $('pageLabel').textContent='Slide '+(i+1)+' de '+TITLES.length;
    $('progressText').textContent=state.seen.length+' de '+TITLES.length+' slides vistos';
    // Converte 0 a 8 visitas em uma porcentagem para preencher a barra.
    $('progressBar').style.width=(state.seen.length/TITLES.length*100)+'%';
    // Desativa o botão Anterior quando está no primeiro slide.
    $('prev').disabled=i===0;
    // No último slide, muda o rótulo de Próximo para Atividades.
    $('next').textContent=i===TITLES.length-1?'Atividades →':'Próximo →';
    // Mostra o cadeado enquanto os requisitos da prática não são atendidos.
    $('activityTab').textContent='02 · Praticar '+(canPractice()?'':'🔒');
    currentLetter=null
}

// Alterna entre o conteúdo e as atividades.
function showPanel(p) {
    stopSpeech();
    clearTimeout(danceTimer);
    // Guarda a área atualmente selecionada.
    panel=p;
    // Mostra conteúdo apenas quando a área content estiver ativa.
    $('contentView').hidden=p!=='content';
    // Mostra a seção de prática apenas quando activity estiver ativa.
    $('activityView').hidden=p!=='activity';
    $('contentTab').classList.toggle('active', p==='content');
    $('activityTab').classList.toggle('active', p==='activity');
    // Mostra o cadeado enquanto os requisitos da prática não são atendidos.
    $('activityTab').textContent='02 · Praticar '+(canPractice()?'':'🔒');
    if(p==='activity')renderActivity()
}

// Baixa o PDF original a partir do caminho relativo, sem reconstruí-lo em Base64.
function download(key) {
    // Cria temporariamente um link HTML para baixar o PDF.
    const a = document.createElement('a');
    // Aponta o link para o arquivo na pasta pdfs.
    a.href = PDFS[key];
    // Define como nome de download o último trecho do caminho.
    a.download = PDFS[key].split('/').pop();
    document.body.append(a);
    // Simula um clique para solicitar o download.
    a.click();
    // Remove o link temporário depois de iniciar o download.
    a.remove();
}

// Mostra o bloqueio, o cadastro obrigatório ou os jogos conforme a sessão.
function renderActivity() {
    // Calcula dois estados: prática liberada ou aguardando cadastro.
    const ready=canPractice(), reg=state.unlocked&&state.seen.length===TITLES.length&&!validRegistration(state.registration);
    // Oculta o bloqueio somente quando o registro ou a prática puder aparecer.
    $('locked').hidden=ready||reg;
    $('registration').hidden=!reg;
    $('activity').hidden=!ready;
    if(reg) {
        $('registrationMessage').textContent='';
        return
    }
    // Sem autorização, exibe as orientações em vez dos exercícios.
    if(!ready) {
        const seen=state.seen.length;
        $('lockText').textContent=seen<TITLES.length?'Visite todos os slides primeiro ('+seen+
            '/'+TITLES.length+'). Depois, peça ao professor o código de abertura.':'Você visitou todos os slides! Digite o código de abertura informado pelo professor.';
        // Só mostra o campo de código após os oito slides.
        $('unlockArea').hidden=seen<TITLES.length;
        return
    }
    // Recupera os dados que o estudante registrou nesta tentativa.
    const r=state.registration;
    $('registeredStudent').textContent=r.name+' · '+r.className+' · '+r.school;
    renderGame()
}

// Localiza a próxima questão ainda não concluída.
function nextIndex(kind) {
    return DATA[kind].findIndex((_, i)=>!state[kind].includes(i))
}

// Exibe o desafio selecionado e atualiza a contagem dos três jogos.
function renderGame() {
    // Encerra a função se a área não estiver autorizada.
    if(panel!=='activity'||!canPractice())return;
    renderGuide();
    // Obtém o tipo de jogo: quiz, listen ou search.
    const g=state.game;
    document.querySelectorAll('[data-game]').forEach(b=>b.classList.toggle('active', b.dataset.game===g));
    // Conta as questões respondidas e as palavras encontradas.
    $('gameSummary').textContent='Letras '+state.quiz.length+'/8 · Escuta '+state.listen.length+'/8 · Palavras '+state.search.length+'/6';
    // Aparece a seção final apenas quando os três jogos estiverem concluídos.
    $('completion').hidden=!complete();
    // Emite o certificado somente após a conclusão.
    if(complete())paintCertificate(); else $('certificate').hidden=true;
    // O caça-palavras usa uma função própria para montar a grade.
    if(g==='search') {
        renderSearch();
        return
    }
    // Localiza a primeira questão ainda não respondida.
    const idx=nextIndex(g);
    // findIndex retorna -1 quando não há mais questões.
    if(idx<0) {
        // Monta a interface do jogo usando o conteúdo e o estado calculados.
        $('game').innerHTML='<h2>Desafio concluído! ✓</h2><p>Escolha outro desafio acima.</p>';
        return
    }
    // Acessa a pergunta atual no banco de dados.
    const q=DATA[g][idx];
    // Normaliza as alternativas do quiz ou da escuta para exibir da mesma forma.
    const options=g==='quiz'?q[1].map(s=>[s, '']):q.options;
    // Usa a pergunta do quiz ou uma instrução de escuta.
    const heading=g==='quiz'?q[0]:'Escute a palavra e escolha a tradução.';
    // Monta a interface do jogo usando o conteúdo e o estado calculados.
    $('game').innerHTML='<div class="gamehead"><h2>'+esc(heading)+'</h2><small>Questão '+(idx+1)+' / 8</small></div>'+(g==='listen'?
        '<button id="playWord" class="secondary">🔊 Ouvir palavra em espanhol</button> <button id="showTranscript">Mostrar palavra / transcrição</button><p id="transcript" lang="es" '+
        (transcript?'':'hidden')+'><strong>'+esc(q.word)+'</strong></p>':'')+'<div class="options">'+options.map(([s, emoji],
         i)=>'<button class="option '+(currentChoice===i?'wrong':'')+'" data-choice="'+i+'">'+(emoji?'<span aria-hidden="true">'+emoji+
        ' </span>':'')+esc(s)+'</button>').join('')+'</div><p id="feedback" class="feedback '+(feedbackGood?'good':'bad')+'" role="status">'+
        esc(feedback)+'</p>';
    if(g==='listen') {
        // O botão de escuta pede ao navegador que leia a palavra espanhola.
        $('playWord').onclick=()=>speak(q.word);
        // Permite mostrar a palavra escrita como alternativa acessível.
        $('showTranscript').onclick=()=> {
            transcript=true;
            $('transcript').hidden=false
        }
    }
}

// Valida a alternativa escolhida e informa acerto ou tentativa.
function choose(i) {
    // Encerra a função se a área não estiver autorizada.
    if(panel!=='activity'||!canPractice())return;
    stopSpeech();
    // Obtém o tipo de jogo: quiz, listen ou search.
    const g=state.game, idx=nextIndex(g), q=DATA[g][idx];
    // Valida se existe uma questão e se o índice escolhido é permitido.
    if(!q||!Number.isInteger(i)||i<0||i>=(g==='quiz'?q[1].length:q.options.length))return;
    // No quiz compara índices; na escuta compara a tradução selecionada com answer.
    const correct=g==='quiz'?i===q[2]:q.options[i][0]===q.answer;
    // Registra somente respostas corretas; erros permitem nova tentativa.
    if(correct) {
        // Adiciona o número da pergunta à lista de acertos do jogo atual.
        state[g].push(idx);
        save();
        // Apresenta a explicação original ou a tradução, conforme o desafio.
        feedback='✓ Correto! '+(g==='quiz'?q[3]:q.word+' significa '+q.answer+'.');
        feedbackGood=true;
        currentChoice=null;
        transcript=false;
        renderGame();
        $('status').textContent=feedback
    } else{
        // Guarda a alternativa incorreta para destacar sem contabilizar acerto.
        currentChoice=i;
        feedback='Tente novamente. Você consegue!';
        feedbackGood=false;
        renderGame();
        $('game').querySelector('[data-choice="'+i+'"]').focus()
    }
}

// Monta o caça-palavras e sua alternativa acessível de digitação.
function renderSearch() {
    renderGuide();
    // Cria a lista das palavras ainda não encontradas.
    const pending=DATA.search.map((q, i)=>({q, i})).filter(v=>!state.search.includes(v.i));
    if(!pending.length) {
        // Monta a interface do jogo usando o conteúdo e o estado calculados.
        $('game').innerHTML='<h2>Caça-palavras concluído! ✓</h2><p>Você localizou as seis palavras.</p>';
        return
    }
    // Reúne as células de todas as palavras já encontradas.
    const found=new Set(state.search.flatMap(i=>DATA.search[i].cells));
    // Monta a interface do jogo usando o conteúdo e o estado calculados.
    $('game').innerHTML='<h2>Sopa de letras</h2><p>Toque na primeira e na última letra da palavra, em linha reta (horizontal ou vertical). Pode selecionar nos dois sentidos.</p><div class="wordlist">'+
        DATA.search.map((q, i)=>'<span class="'+(state.search.includes(i)?'done':'')+'">'+q.word+' · '+q.clue+'</span>').join('')+
        '</div><button id="alternate" class="small">'+(alternate?'Voltar à grade':'Alternativa acessível: digitar palavra')+'</button>'+
        (alternate?'<form id="altForm"><p>Escreva em espanhol: <b>'+pending[0].q.clue+
        '</b></p><input class="field" id="altWord" required autocomplete="off" aria-label="Palavra em espanhol"> <button class="primary" type="submit">Verificar</button></form>':'<div class="puzzle" role="group" aria-label="Caça-palavras de 10 linhas e 10 colunas">'+
        DATA.grid.flat().map((c, i)=>'<button data-cell="'+i+'" class="cell '+(found.has(i)?'found ':'')+(startCell===i?'chosen':'')+
        '" aria-pressed="'+(startCell===i)+'" aria-label="Linha '+(Math.floor(i/10)+1)+', coluna '+(i%10+1)+', '+c+'">'+c+
        '</button>').join('')+'</div><button id="clearCell" class="small">Limpar seleção</button>')+'<p class="feedback '+(feedbackGood?
        'good':'bad')+'" role="status">'+esc(feedback)+'</p>';
    // Alterna entre selecionar células e digitar o vocabulário.
    $('alternate').onclick=()=> {
        alternate=!alternate;
        startCell=null;
        feedback='';
        renderSearch()
    };
    // Exibe os controles da modalidade acessível de digitação.
    if(alternate) {
        $('altForm').onsubmit=e=> {
            e.preventDefault();
            // Remove espaços extras e converte a resposta para maiúsculas antes de comparar.
            const v=$('altWord').value.trim().toLocaleUpperCase('es');
            if(v===pending[0].q.word)markWord(pending[0].i); else{
                feedback='Confira as letras, incluindo Ñ quando necessário.';
                feedbackGood=false;
                renderSearch();
                $('altWord').focus()
            }
        }
    } else{
        $('clearCell').onclick=()=> {
            startCell=null;
            feedback='';
            renderSearch()
        }
    }
}

// Registra uma palavra encontrada.
function markWord(i) {
    if(panel!=='activity'||!canPractice()||!Number.isInteger(i)||i<0||i>=DATA.search.length)return;
    stopSpeech();
    // Registra uma palavra uma única vez.
    if(!state.search.includes(i))state.search.push(i);
    save();
    feedback='✓ Encontrou '+DATA.search[i].word+'!';
    feedbackGood=true;
    startCell=null;
    renderGame();
    $('status').textContent=feedback
}

// Verifica a seleção da primeira e última letra de uma palavra.
function cellClick(i) {
    if(panel!=='activity'||!canPractice()||state.game!=='search'||!Number.isInteger(i)||i<0||i>=100)return;
    // O primeiro toque apenas guarda o início; a confirmação acontece no segundo toque.
    if(startCell===null) {
        startCell=i;
        feedback='Agora toque na última letra.';
        feedbackGood=true;
        renderSearch();
        $('game').querySelector('[data-cell="'+i+'"]').focus();
        return
    }
    // Compara a primeira e a última célula das palavras pendentes; aceita os dois sentidos.
    const idx=DATA.search.findIndex((q, k)=>!state.search.includes(k)&&((q.cells[0]===startCell&&q.cells.at(-1)===i)||(q.cells[0]===i&&
        q.cells.at(-1)===startCell)));
    // Se encontrou correspondência, marca a palavra como concluída.
    if(idx>=0) {
        markWord(idx)
    } else{
        startCell=null;
        feedback='Essa seleção não corresponde a uma palavra pendente. Tente de novo.';
        feedbackGood=false;
        renderSearch()
    }
    const b=$('game').querySelector('[data-cell="'+i+'"]');
    if(b)b.focus()
}

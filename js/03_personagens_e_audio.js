/* ============================================================
   PERSONAGENS E ÁUDIO — sprites, vozes sintetizadas, diálogos e reações de Alessandro e Meg.
   ============================================================ */

// Temporizadores e tokens para evitar falas e animações sobrepostas.
// O token identifica a fala mais recente; os três temporizadores controlam voz, movimento e dança.
let voiceToken=0, voiceTimer=null, talkTimer=null, danceTimer=null, playingDuo=false;

// Verifica a opção de movimento reduzido e a preferência do sistema.
function reduceMotion() {
    return !!state.settings.lessMotion||(typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)
}

// Altera a imagem do personagem para a pose solicitada.
function pose(who, frame) {
    // Encontra todas as imagens do personagem pelo atributo data-sprite.
    document.querySelectorAll('[data-sprite="'+who+'"]').forEach(img=> {
        // Substitui o caminho da imagem pelo sprite correspondente à pose.
        img.src=SPRITES[who][frame];
        // Registra no HTML qual pose está sendo mostrada.
        img.dataset.frame=String(frame)
    })
}

// Ativa ou desativa uma classe de animação do personagem.
function actorClass(who, k, on) {
    // Localiza as áreas dos personagens e ativa/desativa a classe CSS de animação.
    document.querySelectorAll('[data-actor="'+who+'"]').forEach(el=>el.classList.toggle(k, on))
}

// Retorna os dois personagens à pose de repouso.
function restActors() {
    // Aplica os mesmos comandos aos dois personagens.
    for(const who of ['prof', 'meg']) {
        pose(who, 0);
        actorClass(who, 'talking', false);
        actorClass(who, 'celebrate', false);
        actorClass(who, 'encourage', false);
        actorClass(who, 'dancing', false)
    }
}

// Interrompe a síntese de voz e cancela os temporizadores associados.
function stopSpeech() {
    // Invalida qualquer callback de uma fala anterior.
    voiceToken++;
    // Cancela a dança pendente para não misturar com a fala.
    clearTimeout(danceTimer);
    clearTimeout(voiceTimer);
    clearInterval(talkTimer);
    playingDuo=false;
    restActors();
    if('speechSynthesis'in window)try{
        window.speechSynthesis.cancel()
    } catch(e) {}
}

// Reproduz voz sintetizada em espanhol ou português e sincroniza o sprite com a fala.
function speak(t, lang='es', speaker='prof', done) {
    // Cria uma identificação exclusiva para esta execução de voz.
    const token=++voiceToken;
    // Cancela a dança pendente para não misturar com a fala.
    clearTimeout(danceTimer);
    clearTimeout(voiceTimer);
    clearInterval(talkTimer);
    restActors();
    if('speechSynthesis'in window)try{
        window.speechSynthesis.cancel()
    } catch(e) {}
    // Mostra a pose de fala do personagem escolhido.
    pose(speaker, 1);
    actorClass(speaker, 'talking', true);
    // A animação de alternância só roda se o movimento não estiver reduzido.
    if(!reduceMotion()) {
        let f=1;
        // Alterna os dois sprites de fala a cada 270 milissegundos.
        talkTimer=setInterval(()=> {
            // Interrompe a rotina se outra fala já foi iniciada.
            if(token!==voiceToken)return;
            // Alterna entre as imagens de repouso e fala.
            f=f===1?0:1;
            pose(speaker, f)
        }, 270)
    }
    // Função chamada ao terminar ou falhar: cancela a animação e retorna à pose inicial.
    const finish=()=> {
        // Interrompe a rotina se outra fala já foi iniciada.
        if(token!==voiceToken)return;
        // Invalida qualquer callback de uma fala anterior.
        voiceToken++;
        clearTimeout(voiceTimer);
        clearInterval(talkTimer);
        pose(speaker, 0);
        actorClass(speaker, 'talking', false);
        if(done)done()
    };
    // Calcula um tempo de segurança proporcional ao tamanho da frase, limitado a 1–12 segundos.
    const fallback=Math.max(1000, Math.min(12000, t.length*90));
    // Se o navegador não oferecer síntese de voz, avisa e mantém a transcrição disponível.
    if(!('speechSynthesis'in window)) {
        $('status').textContent='Áudio indisponível. Acompanhe o texto visível.';
        voiceTimer=setTimeout(finish, fallback);
        return
    }
    try{
        // Cria o objeto que o navegador vai ler em voz alta.
        const u=new SpeechSynthesisUtterance(t);
        // Seleciona espanhol do México ou português do Brasil.
        u.lang=lang==='es'?'es-MX':'pt-BR';
        // Velocidade da voz sintetizada.
        u.rate=.82;
        // Tom de voz: Meg usa um tom mais alto que o professor.
        u.pitch=speaker==='meg'?1.22:.95;
        // Obtém as vozes disponíveis no próprio dispositivo.
        const voices=window.speechSynthesis.getVoices();
        // Procura primeiro o idioma e a região exatos, depois uma voz do mesmo idioma.
        const v=voices.find(v=>v.lang.toLowerCase()===u.lang.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(lang));
        if(v)u.voice=v;
        // Encerra a animação quando a leitura acaba.
        u.onend=finish;
        // Se ocorrer erro, mostra a mensagem alternativa e conclui a fala.
        u.onerror=()=> {
            $('status').textContent='Áudio indisponível. Acompanhe a transcrição.';
            finish()
        };
        voiceTimer=setTimeout(finish, fallback+5000);
        // Pede ao motor de voz do navegador que leia o texto.
        window.speechSynthesis.speak(u)
    } catch(e) {
        $('status').textContent='Áudio indisponível neste aparelho.';
        voiceTimer=setTimeout(finish, fallback)
    }
}

// Reproduz em sequência as duas falas do diálogo atual.
function playDuo() {
    stopSpeech();
    playingDuo=true;
    // Busca as quatro falas correspondentes ao slide atual.
    const d=DIALOGS[state.slide];
    // Fala do professor; depois, chama a fala de Meg se o diálogo continuar ativo.
    speak(d[0], 'es', 'prof', ()=> {
        if(playingDuo)speak(d[2], 'es', 'meg', ()=> {
            playingDuo=false
        })
    })
}

// Anima a dança de Alessandro e Meg.
function dance() {
    stopSpeech();
    // Cancela a dança pendente para não misturar com a fala.
    clearTimeout(danceTimer);
    // Aplica os mesmos comandos aos dois personagens.
    for(const who of ['prof', 'meg']) {
        pose(who, 2);
        actorClass(who, 'dancing', true)
    }
    $('status').textContent='¡Vamos al ritmo!';
    // Após 1,65 segundo os personagens voltam ao repouso.
    danceTimer=setTimeout(()=> {
        restActors()
    }, 1650)
}

// Destaca e pronuncia cada vogal, uma por vez.
function rehearseVowels() {
    stopSpeech();
    // Ordem das cinco vogais no exercício de ensaio.
    const seq=['a', 'e', 'i', 'o', 'u'];
    let at=0;
    // Controla uma vogal por vez e chama a próxima somente depois da fala.
    const step=()=> {
        // Não continua a leitura se o estudante saiu do slide das vogais.
        if(state.slide!==2||panel!=='content')return;
        // Ao terminar as cinco vogais, retira o destaque e apresenta uma mensagem final.
        if(at>=seq.length) {
            $('vowelCue').textContent='¡Muy bien! Você acompanhou as cinco vogais.';
            document.querySelectorAll('.vowel').forEach(el=>el.classList.remove('vowel-lit'));
            return
        }
        // Usa a posição atual e avança o contador para o próximo passo.
        const i=at++;
        document.querySelectorAll('.vowel').forEach((el, k)=>el.classList.toggle('vowel-lit', k===i));
        $('vowelCue').textContent='Repita: '+seq[i].toUpperCase();
        // Pronuncia a vogal; alterna entre Meg e professor.
        speak(seq[i], 'es', i%2?'prof':'meg', step)
    };
    step()
}

// Fala do personagem quando o usuário toca nele.
function stageTalk(who) {
    playingDuo=false;
    // Escolhe a orientação do jogo ou o diálogo do slide, conforme a área aberta.
    const d=panel==='activity'?guideLines():DIALOGS[state.slide];
    speak(who==='prof'?d[0]:d[2], 'es', who)
}

// Monta um quadro de conteúdo reutilizável.
const tile=(title, body)=>'<article class="tile"><h3>'+title+'</h3>'+body+'</article>';

// Monta um botão que aciona a leitura por voz.
const audioBtn=(t, label='🔊 Ouvir')=>'<button class="small speak" data-say="'+esc(t)+'">'+label+'</button>';

// Monta a grade interativa de letras e o detalhe de cada uma.
const letterGrid=(a, b)=>'<div class="lettergrid">'+DATA.alphabet.slice(a, b).map((d, i)=>'<button class="letter '+(d.letter==='Ñ'?
    'special':'')+'" data-letter="'+(i+a)+'" aria-label="'+d.letter+', '+d.name+', ouvir exemplo"><b>'+d.letter+'</b><span>'+d.name+
    '</span></button>').join('')+'</div><div id="letterDetail" class="detail" aria-live="polite">Toque em uma letra para ouvir seu nome e descobrir uma palavra.</div>';

// Monta a praça e os dois personagens de corpo inteiro.
function actorStage(i, hero=false, react='') {
    return '<div class="arcade-plaza '+(hero?'hero-plaza':'small-plaza')+
        '"><div class="plaza-label"><span aria-hidden="true">♫</span> Plaza del mariachi</div><div class="actor-ground"><button class="actor prof '+
        react+'" data-actor="prof" aria-label="Ouvir professor Alessandro"><img data-sprite="prof" data-frame="'+(react==='celebrate'?
        2:react==='encourage'?3:0)+'" src="'+SPRITES.prof[react==='celebrate'?2:react==='encourage'?3:0]+
        '" alt="Professor Alessandro de corpo inteiro vestido de mariachi"><span>Alessandro</span></button><button class="actor meg '+react+
        '" data-actor="meg" aria-label="Ouvir Meg"><img data-sprite="meg" data-frame="'+(react==='celebrate'?2:react==='encourage'?3:0)+
        '" src="'+SPRITES.meg[react==='celebrate'?2:react==='encourage'?3:0]+
        '" alt="Meg de corpo inteiro com figurino de mariachi"><span>Meg</span></button></div></div>'
}

// Monta um balão de diálogo com tradução e botão de voz.
function speechCard(who, es, pt) {
    // Determina o nome e o estilo do personagem na caixa de diálogo.
    const isMeg=who==='meg';
    return '<article class="speech-card '+who+'"><div class="speech-content"><div class="speaker">'+(isMeg?
        'Meg':'Professor Alessandro')+'</div><p lang="es">'+esc(es)+'</p><p class="translation">'+esc(pt)+
        '</p></div><button class="voice-small" data-say="'+esc(es)+'" data-speaker="'+who+'" aria-label="Ouvir '+(isMeg?'Meg':'professor')+
        ' em espanhol">🔊</button></article>'
}

// Exibe o diálogo correspondente ao slide.
function renderDialog(i) {
    const d=DIALOGS[i];
    $('duoDialog').innerHTML=(i===1?'':actorStage(i))+
        '<div class="dialog-controls"><button class="secondary" data-duo>▶ Ouvir diálogo</button><button data-dance>♪ Dançar juntos</button></div><div class="dialog-grid">'+
        speechCard('prof', d[0], d[1])+speechCard('meg', d[2], d[3])+'</div>'
}

// Escolhe a orientação e a reação dos personagens durante os desafios.
function guideLines() {
    let es='¡Vamos! Escucha, lee y elige con calma.', pt='Vamos! Escute, leia e escolha com calma.', pes='¡Tú puedes!', ppt='Você consegue!';
    // Usa instruções específicas do caça-palavras.
    if(state.game==='search') {
        es='¡Busca las letras!';
        pt='Procure a primeira e a última letra da palavra.'
    }
    // Seleciona mensagens de elogio quando a resposta foi correta.
    if(feedback&&feedbackGood&&feedback.startsWith('✓')) {
        es='¡Muy bien! ¡Sigue así!';
        pt='Muito bem! Continue assim!';
        pes='¡Respuesta correcta!';
        ppt='Resposta correta!'
    } else if(feedback&&!feedbackGood) {
        es='¡No pasa nada! Inténtalo otra vez.';
        pt='Não tem problema. Tente novamente.';
        pes='Con calma. ¡Vamos juntos!';
        ppt='Com calma. Vamos juntos!'
    }
    // Quando todos os desafios terminam, substitui a orientação por parabéns.
    if(complete()) {
        es='¡Lo lograste, amigo!';
        pt='Você concluiu nossa viagem! Parabéns!';
        pes='¡Bravo! ¡Terminamos la aventura!';
        ppt='Bravo! Terminamos a aventura!'
    }
    return [pes, ppt, es, pt]
}

// Atualiza os guias visuais dos jogos.
function renderGuide() {
    // Escolhe a pose de comemoração, incentivo ou repouso conforme o resultado.
    const d=guideLines(), react=feedback?(feedbackGood?(feedback.startsWith('✓')?'celebrate':''):'encourage'):'';
    $('gameGuide').innerHTML=actorStage(0, false, react)+'<div class="dialog-grid">'+speechCard('prof', d[0], d[1])+speechCard('meg',
         d[2], d[3])+'</div>'
}

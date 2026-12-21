/* ============================================================
   EVENTOS E INICIALIZAÇÃO — botões, formulários, teclado, acessibilidade, impressão e início da aula.
   ============================================================ */

// Delegação dos cliques de slides, personagens, botões de áudio e jogos.
document.addEventListener('click', e=> {
    // Identifica qual botão recebeu o clique, mesmo quando o clique atingiu um elemento interno.
    const b=e.target.closest('button');
    // Ignora cliques fora de botões.
    if(!b)return;
    // Os botões do menu usam data-slide para abrir a página correspondente.
    if(b.dataset.slide!==undefined)setSlide(+b.dataset.slide);
    // O botão de início vai para o slide das vogais.
    if(b.hasAttribute('data-advance'))setSlide(2);
    // O botão de conclusão do conteúdo abre as atividades.
    if(b.hasAttribute('data-finish'))showPanel('activity');
    // Clicar no personagem aciona sua fala em espanhol.
    if(b.dataset.actor) {
        stageTalk(b.dataset.actor);
        return
    }
    // O botão de diálogo reproduz falas dos dois personagens.
    if(b.hasAttribute('data-duo')) {
        playDuo();
        return
    }
    // O botão de dança ativa a animação prevista.
    if(b.hasAttribute('data-dance')) {
        dance();
        return
    }
    // Inicia o ensaio individual das cinco vogais.
    if(b.hasAttribute('data-vowel-rehearsal')) {
        rehearseVowels();
        return
    }
    // Lê o texto armazenado no atributo data-say.
    if(b.dataset.say) {
        playingDuo=false;
        speak(b.dataset.say, 'es', b.dataset.speaker||'prof')
    }
    // Quando uma letra é escolhida, mostra seu nome, exemplo e tradução.
    if(b.dataset.letter!==undefined) {
        const d=DATA.alphabet[+b.dataset.letter];
        $('letterDetail').innerHTML='<strong lang="es">'+d.letter+' · '+d.name+'</strong><span lang="es">'+d.word+'</span><span>('+
            d.pt+')</span>'+audioBtn(d.name+', '+d.word, '🔊 Repetir');
        speak(d.name+', '+d.word)
    }
    // Troca de desafio apenas se a prática estiver liberada.
    if(b.dataset.game&&canPractice()) {
        stopSpeech();
        state.game=b.dataset.game;
        feedback='';
        currentChoice=null;
        startCell=null;
        transcript=false;
        save();
        renderGame()
    }
    // Encaminha a alternativa clicada para a função de correção.
    if(b.dataset.choice!==undefined)choose(+b.dataset.choice);
    // Encaminha a célula selecionada para o caça-palavras.
    if(b.dataset.cell!==undefined)cellClick(+b.dataset.cell)
});

// No último slide, entra nas atividades; nos demais, avança um slide.
$('next').onclick=()=>state.slide===TITLES.length-1?showPanel('activity'):setSlide(state.slide+1);

// Volta um slide.
$('prev').onclick=()=>setSlide(state.slide-1);

$('contentTab').onclick=$('returnContent').onclick=()=>showPanel('content');

$('activityTab').onclick=()=>showPanel('activity');

// Lê o resumo do slide em português.
$('readSlide').onclick=()=>speak(SUMMARIES[state.slide], 'pt');

// Os dois botões de conteúdo baixam o mesmo PDF.
$('contentPDF').onclick=$('sidePdf').onclick=()=>download('content');

// Baixa o PDF da atividade escrita.
$('worksheetPDF').onclick=()=>download('worksheet');

// Valida o código de abertura original (2701) após visitar os oito slides.
$('unlockForm').onsubmit=e=> {
    // Evita que o navegador recarregue a página ao enviar o formulário.
    e.preventDefault();
    // Não aceita o código antes da visita aos oito slides.
    if(state.seen.length!==TITLES.length)return;
    // CÓDIGO ORIGINAL DE ABERTURA: altere somente 2701 se quiser mudar o código local.
    if($('codeInput').value.trim()==='2701') {
        // Libera o cadastro para esta sessão.
        state.unlocked=true;
        // Limpa dados de uma tentativa anterior.
        state.registration=null;
        state.certificate=null;
        // Esvazia a lista de questões de letras respondidas.
        state.quiz=[];
        // Esvazia a lista de questões de escuta respondidas.
        state.listen=[];
        // Esvazia a lista de palavras encontradas.
        state.search=[];
        state.game='quiz';
        $('codeInput').value='';
        $('lockMessage').textContent='';
        save();
        showPanel('activity');
        $('student').focus()
    } else $('lockMessage').textContent='Código incorreto. Confira com seu professor.'
};

$('registerBack').onclick=()=>showPanel('content');

// Valida o cadastro e inicia a primeira atividade.
$('registerForm').onsubmit=e=> {
    // Evita que o navegador recarregue a página ao enviar o formulário.
    e.preventDefault();
    // O formulário só pode cadastrar quem recebeu liberação e não possui registro válido.
    if(!state.unlocked||state.seen.length!==TITLES.length||validRegistration(state.registration))return;
    // Monta o objeto de registro com nome, turma, escola, data e identificador.
    const r={
        name:cleanText($('student').value),
        className:cleanText($('className').value),
        school:cleanText($('school').value),
        started:Date.now(),
        id:newSessionId()
    };
    // Se o registro estiver incompleto, informa os campos necessários.
    if(!validRegistration(r)) {
        $('registrationMessage').textContent='Informe seu nome completo, a turma e o nome da escola.';
        return
    }
    // Vincula o cadastro válido à tentativa e mantém os dados na memória.
    state.registration=r;
    state.certificate=null;
    save();
    showPanel('activity');
    $('status').textContent='Registro confirmado. Bom estudo!'
};

// Reinicia a tentativa, mediante confirmação.
$('newAttempt').onclick=()=> {
    // Solicita confirmação antes de apagar o progresso e começar novamente.
    if(confirm('Iniciar uma nova tentativa apagará o registro e o progresso das atividades deste navegador. Salve o certificado antes de continuar. Deseja prosseguir?')) {
        // Retorna o estudante ao estado de bloqueio.
        state.unlocked=false;
        // Limpa dados de uma tentativa anterior.
        state.registration=null;
        state.certificate=null;
        // Esvazia a lista de questões de letras respondidas.
        state.quiz=[];
        // Esvazia a lista de questões de escuta respondidas.
        state.listen=[];
        // Esvazia a lista de palavras encontradas.
        state.search=[];
        state.game='quiz';
        feedback='';
        currentChoice=null;
        startCell=null;
        alternate=false;
        transcript=false;
        $('student').value='';
        $('className').value='';
        $('school').value='';
        $('verifyResult').textContent='';
        save();
        showPanel('activity')
    }
};

// Abre o painel de acessibilidade.
$('accessBtn').onclick=()=> {
    // Alterna a visibilidade do painel de acessibilidade.
    $('access').hidden=!$('access').hidden;
    // Atualiza a informação de acessibilidade que anuncia se o painel está aberto.
    $('accessBtn').setAttribute('aria-expanded', String(!$('access').hidden))
};

$('closeAccess').onclick=()=> {
    $('access').hidden=true;
    // Atualiza a informação de acessibilidade que anuncia se o painel está aberto.
    $('accessBtn').setAttribute('aria-expanded', 'false');
    $('accessBtn').focus()
};

// Restaura preferências de leitura e associa seus controles.
// Liga os quatro controles às classes CSS de acessibilidade.
for(const k of ['large', 'contrast', 'simple', 'lessMotion']) {
    // Recupera o valor guardado da preferência.
    $(k).checked=!!state.settings[k];
    // Aplica ou remove a classe correspondente ao modo escolhido.
    document.documentElement.classList.toggle(k, $(k).checked);
    // Quando o aluno modifica uma preferência, atualiza a tela e grava a configuração.
    $(k).onchange=()=> {
        state.settings[k]=$(k).checked;
        // Aplica ou remove a classe correspondente ao modo escolhido.
        document.documentElement.classList.toggle(k, $(k).checked);
        save()
    }
}

$('stopVoice').onclick=()=> {
    stopSpeech()
};

// Solicita entrada ou saída da tela cheia, se suportada.
$('fullBtn').onclick=async()=> {
    try{
        if(document.fullscreenElement)await document.exitFullscreen(); else if(document.body.requestFullscreen)await document.body.requestFullscreen(); else $('status').textContent='Tela cheia não disponível neste navegador.'
    } catch(e) {
        $('status').textContent='Tela cheia não disponível neste navegador.'
    }
};

// Conferência local do certificado.
$('verifyCert').onclick=()=> {
    const c=state.certificate;
    // Confere o registro e compara os campos textuais com os dados da sessão.
    const ok=validCertificate(c)&&$('certName').textContent===c.name&&$('certClass').textContent==='Turma: '+c.className&&
        $('certSchool').textContent==='Escola: '+c.school&&$('certId').textContent===c.id&&$('certCode').textContent===c.code;
    $('verifyResult').textContent=ok?'Conferência local: dados e código correspondem ao registro desta conclusão. Não há verificação externa.':'O certificado não corresponde ao registro local.'
};

// Prepara a versão estática para impressão/PDF.
$('printCert').onclick=()=> {
    // Somente prepara a impressão se houver certificado válido e visível.
    if(validCertificate(state.certificate)&&!$('certificate').hidden) {
        paintCertificate();
        if(cardAssets&&typeof $('giftCanvas').getContext==='function') {
            // Pausa a animação no momento de preparar a arte para impressão.
            cardPrinting=true;
            drawCard($('giftCanvas').getContext('2d'), state.certificate, cardAssets, .16, false)
        }
        try{
            // Abre o diálogo de impressão ou salvamento em PDF do navegador.
            window.print()
        } finally{
            cardPrinting=false
        }
    }
};

// Botões de exportação do cartão animado e estático.
// Exporta a versão GIF animada.
$('saveGIF').onclick=()=>exportCard('gif');

// Exporta a versão PNG estática.
$('savePNG').onclick=()=>exportCard('png');

if(typeof window.addEventListener==='function') {
    window.addEventListener('beforeprint', ()=> {
        // Pausa a animação no momento de preparar a arte para impressão.
        cardPrinting=true;
        if(cardAssets&&validCertificate(state.certificate)&&
            typeof $('giftCanvas').getContext==='function')drawCard($('giftCanvas').getContext('2d'), state.certificate, cardAssets, .16, false)
    });
    window.addEventListener('afterprint', ()=> {
        cardPrinting=false
    })
}

// Navegação pelo teclado e fechamento do painel de acessibilidade.
document.addEventListener('keydown', e=> {
    // A tecla Escape fecha o painel de acessibilidade se estiver aberto.
    if(e.key==='Escape'&&!$('access').hidden) {
        $('closeAccess').click();
        return
    }
    // Não intercepta as setas quando o estudante estiver escrevendo ou usando controles.
    if(e.target.matches('input,textarea,button,select')||panel!=='content')return;
    // Seta direita equivale ao botão Próximo; a esquerda volta.
    if(e.key==='ArrowRight')$('next').click();
    if(e.key==='ArrowLeft')$('prev').click()
});

// Limpa os campos de cadastro a cada novo carregamento.
for(const id of ['codeInput', 'student', 'className', 'school'])$(id).value='';

// Inicializa a aula no primeiro slide.
// Começa no índice 0, isto é, no primeiro slide.
setSlide(0);

// Mostra o conteúdo inicial, não os jogos.
showPanel('content');

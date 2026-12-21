/* ==============================================================
   ATIVIDADE 3 — SOPA DE LETRAS: MISTERIOS DE MÉXICO
   Módulo independente. Reaproveita os GIFs da Atividade 2.
   A resposta em português só aparece depois do acerto.
   ============================================================== */
(function () {
    'use strict';

    // 1. BANCO DE ADIVINHAÇÕES — edite os textos aqui.
    //    Os quatro números são linha inicial, coluna inicial,
    //    linha final, coluna final. A contagem começa em 1.
    const itens = [
        ['DELGADO', 'No soy gordo, mi cuerpo es fino y ligero. ¿Cómo soy?', 'Magro',
            'Pessoa com corpo esguio ou com pouca gordura corporal.', 'L1C1_homem_magro', 7,6,1,12],
        ['CARRETERA', 'Por mí pasan los coches, uno ciudades y pueblos. No soy calle, ¿qué soy?', 'Estrada',
            'Via que permite a circulação de veículos entre cidades e outras localidades.', 'L1C2_estrada', 12,12,4,12],
        ['PASTEL', 'Soy dulce y delicioso, me comes en cumpleaños y fiestas. ¿Qué soy?', 'Bolo',
            'Preparação doce, geralmente assada, comum em aniversários e festas. No México, pastel significa bolo.', 'L1C3_bolo', 12,2,7,2],
        ['CALCETINES', 'Me usas en los pies, voy dentro de los zapatos y casi siempre voy en par.', 'Meias',
            'Peças de roupa usadas nos pés, normalmente dentro dos sapatos, para proteção e conforto.', 'L2C1_meias', 10,1,1,1],
        ['MUÑECA', 'No soy una niña, pero parezco una. Las niñas juegan conmigo.', 'Boneca',
            'Brinquedo que representa uma pessoa. Em espanhol, muñeca também pode significar pulso, dependendo do contexto.', 'L2C2_boneca', 9,4,4,4],
        ['TORTUGA', 'Camino despacio, llevo mi casa en la espalda. ¿Quién soy?', 'Tartaruga',
            'Réptil que possui um casco resistente, que protege seu corpo.', 'L2C3_tartaruga', 8,3,2,3],
        ['CUCARACHA', 'No soy bonita para muchos, vivo en lugares sucios y corro muy rápido.', 'Barata',
            'Inseto de corpo achatado e antenas longas. Algumas espécies vivem perto das casas.', 'L2C4_barata', 12,3,12,11],
        ['CUELLO', 'No soy cabeza ni pecho, pero los uno a los dos. ¿Qué parte del cuerpo soy?', 'Pescoço',
            'Parte do corpo que liga a cabeça ao tronco e permite a movimentação da cabeça.', 'L3C1_pescoco', 13,10,13,5],
        ['MANTIS', 'Soy un insecto verde, tengo patas largas y parezco rezar.', 'Louva-a-deus',
            'Inseto conhecido pelas patas dianteiras dobradas, que lembram uma posição de oração.', 'L3C2_louva_a_deus', 9,6,9,11],
        ['BUSETÓN', 'Transporto personas, soy grande y voy por la ciudad.', 'Ônibus',
            'Na Colômbia, é um tipo de veículo de transporte de passageiros, maior que uma buseta.', 'L3C3_onibus', 7,5,1,5]
    ];

    // 2. CARTELA DE 13 × 13 — a mesma usada na prévia aprovada.
    //    Os dez caminhos do gabarito preservam as posições da atividade original.
    //    BUSETÓN foi corrigido com S, na linha 5, coluna 5.
    const N = 13;
    const linhas = [
        'SGÍFNATYLYLOV', 'ELAQÓREUSEDPP', 'NÁGÑTKUVÑAYÍX',
        'IKUAEÍWTGHMAD', 'TTTCSÓPLGQZRX', 'EFREULEQEFZEE',
        'CLOÑBDÚÑNCHTS', 'LETUFBHIUÉAEI', 'ATBMAMANTISRU',
        'CSWRXÓÍNXÍLRÓ', 'QAOBÓPJNWÑGAF', 'SPCUCARACHACÚ',
        'ÁIPÉOLLEUCIPÁ'
    ];
    const grade = linhas.map(linha => Array.from(linha));
    const letras = grade.flat();
    const indice = (l, c) => (l - 1) * N + c - 1;
    const valido = i => Number.isInteger(i) && i >= 0 && i < N * N;

    // Produz as células entre dois pontos, inclusive. Só aceita retas
    // horizontais, verticais ou diagonais, em qualquer sentido.
    function caminho(a, b) {
        if (!valido(a) || !valido(b)) return [];
        const r1 = Math.floor(a/N), c1 = a%N;
        const r2 = Math.floor(b/N), c2 = b%N;
        const dr = r2-r1, dc = c2-c1;
        if (dr && dc && Math.abs(dr) !== Math.abs(dc)) return [];
        const tamanho = Math.max(Math.abs(dr), Math.abs(dc)) + 1;
        return Array.from({length:tamanho}, (_,k) =>
            (r1+Math.sign(dr)*k)*N+c1+Math.sign(dc)*k);
    }
    const perguntas = itens.map(([word,clue,traducao,explicacao,figura,l1,c1,l2,c2]) => ({
        word,clue,traducao,explicacao,figura,cells:caminho(indice(l1,c1),indice(l2,c2))
    }));

    // Verificação antecipada: impede que futuras edições da matriz criem
    // uma palavra impossível de encontrar.
    if (grade.length !== N || grade.some(l => l.length !== N) ||
        perguntas.some(q => q.cells.map(i => letras[i]).join('') !== q.word)) {
        throw new Error('Sopa: revise a matriz de letras e as coordenadas do gabarito.');
    }
    DATA.search = perguntas;
    DATA.grid = grade;

    // 3. ESTADO EXCLUSIVO DA SOPA.
    //    A lista de acertos permanece em state.search (certificado original).
    //    Questões puladas e a questão aberta permanecem nesta mesma tentativa.
    let sessao = null;
    let atual = 0;
    let puladas = new Set();
    let inicio = null;
    let previa = [];
    let ponteiro = null;
    let foco = 0;
    let mensagem = '';
    let tom = '';
    let pausaManual = false;
    const preferencia = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pasta = 'imagens/atividade2/';
    const cores = ['#dce9c9','#b9d7ec','#edd1b6','#e0d8f4','#f3d4db',
        '#f0d99c','#b9e1db','#dfd5c6','#c7dbe1','#a8d4b0'];

    function habilitado() {
        return panel === 'activity' && state.game === 'search' && canPractice();
    }
    function acertada(i) { return state.search.includes(i); }
    function terminarSelecao() {
        inicio = null; previa = []; ponteiro = null;
    }
    function conferirSessao() {
        if (sessao === state.registration.id) return;
        sessao = state.registration.id;
        atual = Math.max(0, nextIndex('search'));
        puladas = new Set();
        foco = 0; mensagem = ''; tom = '';
        terminarSelecao();
    }
    function irQuestao(i) {
        if (!habilitado() || !Number.isInteger(i) || i<0 || i>=perguntas.length) return;
        stopSpeech();
        atual = i; mensagem = ''; tom = '';
        terminarSelecao();
        renderSearch();
        $('asSopaDica')?.focus();
    }
    // Próxima não respondida, com retorno circular ao começo.
    function proximaPendente(pular) {
        if (!habilitado()) return;
        const origem=atual;
        if (pular && !acertada(atual)) puladas.add(atual);
        for (let n=1; n<=perguntas.length; n++) {
            const i=(atual+n)%perguntas.length;
            if (!acertada(i)) {
                irQuestao(i);
                if (i===origem && pular) {
                    mensagem='Esta questão ficará disponível até ser concluída.';
                    atualizarSelecao();
                }
                return;
            }
        }
    }

    // 4. VALIDAÇÃO — a seleção deve ser o caminho da ADIVINHAÇÃO atual.
    //    Encontrar outra palavra válida não conclui a pergunta atual.
    function iguais(a,b) { return a.length===b.length && a.every((v,i)=>v===b[i]); }
    function verificar(a,b) {
        if (!habilitado() || acertada(atual)) return;
        const selecionado=caminho(a,b);
        const q=perguntas[atual];
        terminarSelecao();
        if (!iguais(selecionado,q.cells) && !iguais(selecionado,q.cells.slice().reverse())) {
            mensagem=selecionado.length ? 'Essa seleção não responde à adivinhação atual. Tente novamente!'
                : 'Selecione as letras em linha reta: horizontal, vertical ou diagonal.';
            tom='bad';
            atualizarSelecao();
            return;
        }
        stopSpeech();
        state.search.push(atual); // Guarda apenas um acerto por pergunta.
        puladas.delete(atual);
        save();
        mensagem='✓ Respuesta correcta!';
        tom='good';
        feedback='✓ Encontrou '+q.word+'!';
        feedbackGood=true;
        $('status').textContent=feedback;
        renderGame(); // Atualiza os três contadores e o certificado.
        $('asSopaProxima')?.focus();
    }
    // Toque ou clique na primeira letra, depois na última.
    function tocar(i) {
        if (!habilitado() || acertada(atual) || !valido(i)) return;
        if (inicio===null) {
            inicio=i; previa=[i];
            mensagem='Agora selecione a última letra.';
            tom='';
            atualizarSelecao();
        } else if (inicio===i) {
            terminarSelecao();
            mensagem='Seleção limpa. Escolha a primeira letra.';
            tom='';
            atualizarSelecao();
        } else {
            verificar(inicio,i);
        }
    }
    function celulaNoPonto(x,y) {
        const el=document.elementFromPoint(x,y)?.closest('[data-sopa-cell]');
        return el && $('asSopaGrade')?.contains(el) ? Number(el.dataset.sopaCell) : null;
    }

    // 5. INTERAÇÃO POR MOUSE, TOQUE E TECLADO.
    function ligarGrade() {
        const g=$('asSopaGrade');
        if (!g) return;
        function obter(e) {
            const b=e.target.closest('[data-sopa-cell]');
            return b ? Number(b.dataset.sopaCell) : null;
        }
        g.onpointerdown=e=>{
            if (!habilitado() || acertada(atual) || ponteiro || e.button!==0) return;
            const i=obter(e);
            if (!valido(i)) return;
            e.preventDefault();
            foco=i;
            focarCelula(i,false);
            ponteiro={id:e.pointerId, origem:i, fim:i, anterior:inicio};
            g.setPointerCapture?.(e.pointerId);
        };
        g.onpointermove=e=>{
            if (!ponteiro || e.pointerId!==ponteiro.id) return;
            const i=celulaNoPonto(e.clientX,e.clientY);
            if (!valido(i) || i===ponteiro.fim) return;
            ponteiro.fim=i;
            previa=caminho(ponteiro.origem,i);
            atualizarSelecao();
        };
        g.onpointerup=e=>{
            if (!ponteiro || ponteiro.id!==e.pointerId) return;
            const p=ponteiro; ponteiro=null;
            const i=celulaNoPonto(e.clientX,e.clientY);
            if (g.hasPointerCapture?.(e.pointerId)) g.releasePointerCapture(e.pointerId);
            if (!valido(i)) { terminarSelecao(); atualizarSelecao(); return; }
            if (p.origem!==i) verificar(p.origem,i);
            else { inicio=p.anterior; tocar(i); }
        };
        g.onpointercancel=()=>{
            terminarSelecao(); atualizarSelecao();
        };
        // Cliques de teclado/tecnologias assistivas (detail 0).
        g.onclick=e=>{
            if (e.detail!==0) return;
            const i=obter(e);
            if (valido(i)) {
                foco=i; focarCelula(i,false); tocar(i);
            }
        };
        g.onkeydown=e=>{
            const i=obter(e);
            if (!valido(i)) return;
            const r=Math.floor(i/N), c=i%N;
            let novo=i;
            if (e.key==='ArrowLeft') novo=r*N+Math.max(0,c-1);
            else if (e.key==='ArrowRight') novo=r*N+Math.min(N-1,c+1);
            else if (e.key==='ArrowUp') novo=Math.max(0,r-1)*N+c;
            else if (e.key==='ArrowDown') novo=Math.min(N-1,r+1)*N+c;
            else if (e.key==='Escape') {
                e.preventDefault(); terminarSelecao(); mensagem='Seleção limpa.'; tom=''; atualizarSelecao(); return;
            } else return;
            e.preventDefault(); foco=novo; focarCelula(novo,true);
        };
    }
    // Um único ponto de entrada por Tab; as setas navegam entre as 169 células.
    function focarCelula(i,scroll) {
        const raiz=$('asSopaGrade');
        if (!raiz) return;
        raiz.querySelectorAll('[data-sopa-cell]').forEach(b=>{
            const ativo=Number(b.dataset.sopaCell)===i;
            b.tabIndex=ativo?0:-1;
            if (ativo) b.focus({preventScroll:!scroll});
        });
    }

    // 6. HTML DA ATIVIDADE — interface correspondente à prévia aprovada.
    function gradeHTML() {
        let html='<div class="as-sopa-grid" id="asSopaGrade" role="group" aria-label="Sopa de 13 linhas e 13 colunas. Use as setas ou toque nas letras.">';
        html+='<span aria-hidden="true"></span>';
        for(let c=1;c<=N;c++) html+='<span class="as-sopa-col" aria-hidden="true">'+c+'</span>';
        for(let l=1;l<=N;l++) {
            html+='<span class="as-sopa-row" aria-hidden="true">'+l+'</span>';
            for(let c=1;c<=N;c++){
                const i=indice(l,c);
                html+='<button type="button" data-sopa-cell="'+i+'" aria-label="Linha '+l+', coluna '+c+
                    ', letra '+letras[i]+'" aria-pressed="false" tabindex="'+(i===foco?'0':'-1')+'">'+letras[i]+'</button>';
            }
        }
        return html+'</div>';
    }
    function botoesQuestoes() {
        return perguntas.map((_,i)=>{
            const classe=acertada(i)?'feita':puladas.has(i)?'pulada':'pendente';
            const nome=acertada(i)?'concluída':puladas.has(i)?'pulada':'pendente';
            return '<button type="button" data-sopa-q="'+i+'" class="'+classe+'" aria-label="Questão '+(i+1)+', '+nome+
                '" aria-current="'+(atual===i?'step':'false')+'">'+(i+1)+'</button>';
        }).join('');
    }
    function reduzir() { return pausaManual || !!state.settings.lessMotion || preferencia.matches; }
    function cartao(q) {
        // Não há tradução, palavra nem imagem no HTML da pergunta até o acerto.
        if (!acertada(atual)) return `<div class="as-sopa-descoberta" aria-live="polite">
            <h3>Descubra a palavra!</h3><p>Quando você encontrar a resposta, aparecerão aqui a tradução, o significado e a figura animada.</p>
            </div>`;
        return `<div class="as-sopa-descoberta as-sopa-acerto" aria-live="polite">
            <strong class="as-sopa-selo">✓ Resposta certa!</strong>
            <div class="as-sopa-revelacao">
                <div class="as-sopa-figura">
                    <img id="asSopaFigura" data-figura="${q.figura}" src="${pasta+q.figura+(reduzir()?'.png':'.gif')}" width="128" height="128" alt="${esc(q.traducao)}">
                    <button type="button" id="asSopaMovimento" class="as-sopa-texto">Pausar animação</button>
                </div>
                <div><h3 lang="es">${esc(q.word)}</h3><strong class="as-sopa-traducao">${esc(q.traducao)}</strong><p>${esc(q.explicacao)}</p></div>
            </div>
        </div>`;
    }

    function desenharSopa() {
        if (!habilitado()) return;
        conferirSessao();
        terminarSelecao();
        const q=perguntas[atual];
        const finalizada=state.search.length===perguntas.length;
        $('game').innerHTML=`
          <section id="asSopa" aria-labelledby="asSopaTitulo">
            <div class="as-sopa-topo">
                <h2 id="asSopaTitulo">Sopa de Letras · Misterios de México</h2>
                <div class="as-sopa-progresso"><strong>${state.search.length} de ${perguntas.length} palavras encontradas</strong>
                    <progress max="${perguntas.length}" value="${state.search.length}" aria-label="Palavras encontradas"></progress>
                </div>
            </div>
            <div class="as-sopa-layout">
              <div class="as-sopa-painel as-sopa-esquerda">
                <div class="as-sopa-numero">Adivinhação ${atual+1} de ${perguntas.length}</div>
                <h3 id="asSopaDica" tabindex="-1" lang="es">${esc(q.clue)}</h3>
                <div class="as-sopa-ouvir"><p>Encontre a resposta na sopa de letras.</p><button type="button" id="asSopaOuvir" class="as-sopa-texto">🔊 Ouvir dica</button></div>
                <div class="as-sopa-nav-label">Questões</div>
                <nav class="as-sopa-questoes" aria-label="Escolher adivinhação">${botoesQuestoes()}</nav>
                <div class="as-sopa-legenda"><span><i class="feita"></i>Concluída</span><span><i class="pulada"></i>Pulada</span><span><i></i>Pendente</span></div>
                ${cartao(q)}
                <p id="asSopaFeedback" class="as-sopa-feedback" role="status" aria-live="polite"></p>
                <div class="as-sopa-navegacao">
                    <button id="asSopaAnterior" type="button">← Anterior</button>
                    <button id="asSopaPular" type="button" ${acertada(atual)?'disabled':''}>Pular questão</button>
                    <button id="asSopaProxima" type="button" class="as-sopa-primary" ${finalizada?'disabled':''}>${finalizada?'Atividade concluída ✓':'Próxima pendente →'}</button>
                </div>
              </div>
              <div class="as-sopa-painel as-sopa-direita">
                <h3>Sopa de letras</h3>
                <p>Arraste ou toque na primeira e na última letra.</p>
                <div class="as-sopa-scroll">${gradeHTML()}</div>
                <button type="button" id="asSopaLimpar" class="as-sopa-texto">Limpar seleção</button>
              </div>
            </div>
            <p class="as-sopa-rodape">Encontre as palavras · Descubra seus significados · Explore o espanhol</p>
          </section>`;
        $('asSopa').querySelectorAll('[data-sopa-q]').forEach(b=>b.onclick=()=>irQuestao(Number(b.dataset.sopaQ)));
        $('asSopaAnterior').onclick=()=>irQuestao((atual-1+perguntas.length)%perguntas.length);
        $('asSopaPular').onclick=()=>proximaPendente(true);
        $('asSopaProxima').onclick=()=>proximaPendente(false);
        $('asSopaOuvir').onclick=()=>speak(q.clue,'es');
        $('asSopaLimpar').onclick=()=>{
            terminarSelecao(); mensagem='Seleção limpa.'; tom=''; atualizarSelecao();
        };
        if ($('asSopaMovimento')) $('asSopaMovimento').onclick=()=>{
            pausaManual=!pausaManual; aplicarMovimento();
        };
        ligarGrade();
        aplicarMovimento();
        atualizarSelecao();
    }

    // 7. DESTACAR PALAVRAS ENCONTRADAS E A SELEÇÃO PROVISÓRIA.
    //    Determinadas palavras possuem cores diferentes; a atual ganha verde.
    function atualizarSelecao() {
        const g=$('asSopaGrade');
        if (!g) return;
        const encontradas=new Map();
        state.search.forEach(i=>perguntas[i].cells.forEach(c=>encontradas.set(c,cores[i])));
        const atuais=new Set(acertada(atual)?perguntas[atual].cells:[]);
        g.querySelectorAll('[data-sopa-cell]').forEach(b=>{
            const i=Number(b.dataset.sopaCell);
            const achou=encontradas.has(i), selecionou=previa.includes(i);
            b.classList.toggle('achou',achou);
            b.classList.toggle('atual',atuais.has(i));
            b.classList.toggle('selecionou',selecionou);
            if (achou) b.style.setProperty('--as-cor-achou',encontradas.get(i));
            else b.style.removeProperty('--as-cor-achou');
            b.setAttribute('aria-pressed',String(achou||selecionou));
        });
        $('asSopaFeedback').className='as-sopa-feedback '+tom;
        $('asSopaFeedback').textContent=mensagem || (acertada(atual)?
            'Palavra encontrada! Você pode rever esta explicação quando quiser.':
            'Escolha a primeira e a última letra da palavra.');
        $('asSopaLimpar').disabled=inicio===null && previa.length===0;
    }

    // 8. MOVIMENTO REDUZIDO — reutiliza os PNGs já criados na Atividade 2.
    function aplicarMovimento() {
        const img=$('asSopaFigura'), b=$('asSopaMovimento');
        if (!img || !b) return;
        const reduzirAgora=reduzir();
        const src=pasta+img.dataset.figura+(reduzirAgora?'.png':'.gif');
        if(img.getAttribute('src')!==src)img.setAttribute('src',src);
        b.disabled=!!state.settings.lessMotion||preferencia.matches;
        b.textContent=b.disabled?'Movimento reduzido ativo':reduzirAgora?'▶ Animar figura':'⏸ Pausar animação';
        b.setAttribute('aria-pressed',String(reduzirAgora));
    }
    $('lessMotion').addEventListener('change',()=>setTimeout(aplicarMovimento,0));
    preferencia.addEventListener?.('change',aplicarMovimento);

    // 9. INTEGRAÇÃO — substitui somente a renderização antiga da sopa.
    //    As letras e o desafio de escuta mantêm suas próprias funções.
    renderSearch=desenharSopa;
    const jogoOriginal=renderGame;
    renderGame=function(...args) {
        $('activity').classList.toggle('as-sopa-ativa',habilitado());
        if (!habilitado()) terminarSelecao();
        const retorno=jogoOriginal.apply(this,args);
        // Alguns módulos antigos exibiam um total fixo de seis palavras.
        // Corrigimos esse resumo sem sobrescrever o arquivo de slides/globo.
        if(panel==='activity'&&canPractice()) $('gameSummary').textContent=
            'Letras '+state.quiz.length+'/'+DATA.quiz.length+
            ' · Escuta '+state.listen.length+'/'+DATA.listen.length+
            ' · Palavras '+state.search.length+'/'+DATA.search.length;
        return retorno;
    };
    // Desativa o caminho de correção do caça-palavras antigo.
    const cliqueAntigo=cellClick;
    cellClick=function(...args) {
        if (state.game==='search') return;
        return cliqueAntigo.apply(this,args);
    };
})();

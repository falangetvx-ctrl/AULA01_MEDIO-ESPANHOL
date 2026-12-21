/* ==============================================================
   ATIVIDADE 2 — DESAFIO DA ESCUTA E TRADUÇÃO
   Módulo independente. As outras atividades, slides, código de
   liberação, cadastro e certificado continuam usando os arquivos originais.
   ==============================================================
*/
(function () {
    'use strict';

    // 1. Banco de perguntas: palavra em espanhol, arquivo de áudio,
    //    sílabas em português e coordenadas corretas (linha, coluna).
    //    Os MP3s originais foram copiados para audios/atividade2.
    //    "muñeca.mp3" foi renomeado para "muneca.mp3" para evitar problemas de caminho.
    const perguntas = [
        { word: 'carretera',  audio: 'carretera.mp3',  silabas: ['ES','TRA','DA'],           linha: 1, coluna: 2 },
        { word: 'pastel',     audio: 'pastel.mp3',     silabas: ['BO','LO'],                 linha: 1, coluna: 3 },
        { word: 'calcetines', audio: 'calcetines.mp3', silabas: ['MEI','AS'],                linha: 2, coluna: 1 },
        { word: 'muñeca',     audio: 'muneca.mp3',     silabas: ['BO','NE','CA'],            linha: 2, coluna: 2 },
        { word: 'tortuga',    audio: 'tortuga.mp3',    silabas: ['TAR','TA','RU','GA'],      linha: 2, coluna: 3 },
        { word: 'cucaracha',  audio: 'cucaracha.mp3',  silabas: ['BA','RA','TA'],            linha: 2, coluna: 4 },
        { word: 'azafata',    audio: 'azafata.mp3',    silabas: ['A','E','RO','MO','ÇA'],    linha: 4, coluna: 2 },
        { word: 'embarazada', audio: 'embarazada.mp3', silabas: ['GRÁ','VI','DA'],           linha: 4, coluna: 4 }
    ].map(p => ({ ...p, answer: p.silabas.join('') }));

    // O certificado usa a quantidade de perguntas de DATA.listen.
    // Mantemos exatamente oito questões e o mesmo mecanismo de progresso.
    DATA.listen = perguntas;

    // 2. Cartela: 16 GIFs localizados pela ordem da grade 4 × 4.
    //    O PNG correspondente é usado quando o movimento é reduzido.
    const figuras = [
        ['L1C1_homem_magro','Homem magro'], ['L1C2_estrada','Estrada'],
        ['L1C3_bolo','Bolo'], ['L1C4_homem_baixo','Homem baixo'],
        ['L2C1_meias','Meias'], ['L2C2_boneca','Boneca'],
        ['L2C3_tartaruga','Tartaruga'], ['L2C4_barata','Barata'],
        ['L3C1_pescoco','Pescoço'], ['L3C2_louva_a_deus','Louva-a-deus'],
        ['L3C3_onibus','Ônibus'], ['L3C4_mergulhador','Mergulhador'],
        ['L4C1_livro','Livro'], ['L4C2_aeromoca','Aeromoça'],
        ['L4C3_punho','Punho'], ['L4C4_gravida','Grávida']
    ];
    const numeros = [1,2,3,4];
    const pastaImagem = 'imagens/atividade2/';
    const pastaAudio = 'audios/atividade2/';
    const todasSilabas = [...new Set(perguntas.flatMap(p => p.silabas))];
    const preferenciaMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

    // 3. Estado exclusivo da pergunta atual (não armazena dados pessoais).
    let rodada = null;
    let audio = null;
    let audioToken = 0;
    let pausaManual = false;

    // Fisher–Yates: embaralha uma cópia, sem alterar o gabarito.
    function embaralhar(lista) {
        const a = lista.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    // Garante todas as sílabas certas, mais distratores, em 12 botões.
    function criarRodada(idx) {
        const p = perguntas[idx];
        const distratores = embaralhar(todasSilabas.filter(s => !p.silabas.includes(s)));
        return {
            idx, sessao: state.registration.id,
            banco: embaralhar([...p.silabas, ...distratores.slice(0, 12 - p.silabas.length)]),
            selecao: [], linha: null, coluna: null, ouviu: false, transcricao: false,
            correta: false, mensagem: '', resultado: ''
        };
    }

    // 4. Controle de áudio. O botão global "Parar áudio", a troca de
    //    desafio e a leitura dos slides também interrompem este MP3.
    function pararAudioEscuta() {
        audioToken++;
        if (audio) {
            audio.pause();
            audio = null;
        }
        const b = $('asEscutaOuvir');
        if (b) b.textContent = '🔊 Ouvir áudio em espanhol';
    }

    const pararOriginal = stopSpeech;
    stopSpeech = function (...args) {
        pararAudioEscuta();
        return pararOriginal.apply(this, args);
    };
    const falarOriginal = speak;
    speak = function (...args) {
        pararAudioEscuta();
        return falarOriginal.apply(this, args);
    };

    async function ouvir() {
        if (!rodada || panel !== 'activity' || state.game !== 'listen') return;
        if (audio && !audio.paused) {
            pararAudioEscuta();
            return;
        }
        stopSpeech();
        const atual = rodada;
        const token = ++audioToken;
        const player = new Audio(pastaAudio + perguntas[atual.idx].audio);
        player.preload = 'auto';
        audio = player;
        $('asEscutaOuvir').textContent = '■ Parar áudio';

        player.onended = () => {
            if (audioToken !== token) return;
            atual.ouviu = true;
            pararAudioEscuta();
            atualizarControles();
        };
        try {
            await player.play();
            // Uma troca de tela enquanto carrega não autoriza outra pergunta.
            if (audioToken !== token || rodada !== atual) return;
            atual.ouviu = true;
            if (atual.resultado !== 'good') {
                atual.mensagem = 'Agora monte a tradução e informe a linha e a coluna.';
                atual.resultado = '';
            }
            atualizarControles();
        } catch (erro) {
            if (audioToken !== token || rodada !== atual) return;
            pararAudioEscuta();
            atual.mensagem = 'Não foi possível tocar o áudio. Tente novamente ou use a transcrição.';
            atual.resultado = 'bad';
            atualizarControles();
        }
    }

    // 5. Montagem da interface visual: cartela à esquerda, controles à direita.
    function reduzirMovimento() {
        return pausaManual || !!state.settings.lessMotion || preferenciaMovimento.matches;
    }
    function cartelaHTML() {
        const ext = reduzirMovimento() ? '.png' : '.gif';
        return '<table class="as-escuta-grid" aria-label="Cartela de quatro linhas e quatro colunas">' +
            '<thead><tr><td></td>' + numeros.map(n => '<th scope="col">' + n + '</th>').join('') + '</tr></thead><tbody>' +
            numeros.map(linha => '<tr><th scope="row">' + linha + '</th>' + numeros.map(coluna => {
                const f = figuras[(linha - 1) * 4 + coluna - 1];
                return '<td data-as-img="' + linha + '-' + coluna + '"><img src="' + pastaImagem + f[0] + ext +
                    '" data-as-figura="' + f[0] + '" alt="' + esc(f[1]) + '" width="128" height="128"></td>';
            }).join('') + '</tr>').join('') + '</tbody></table>';
    }

    function coordenadasHTML(tipo, titulo) {
        return '<div class="as-escuta-eixo as-escuta-' + tipo + '" role="group" aria-label="' + titulo + '">' +
            '<strong>' + titulo + '</strong>' + numeros.map(n =>
                '<button type="button" data-as-' + tipo + '="' + n + '" aria-label="' + titulo + ' ' + n +
                '" aria-pressed="false">' + n + '</button>').join('') + '</div>';
    }

    function renderizarEscuta() {
        const p = perguntas[rodada.idx];
        $('game').innerHTML = `
            <section id="asEscuta" aria-labelledby="asEscutaTitulo">
                <div class="as-escuta-cabecalho">
                    <h2 id="asEscutaTitulo">Desafio da escuta</h2>
                    <div class="as-escuta-progresso">
                        <strong>Questão ${rodada.idx + 1} de ${perguntas.length}</strong>
                        <progress id="asEscutaProgresso" max="${perguntas.length}" value="${state.listen.length}" aria-label="Questões concluídas"></progress>
                    </div>
                </div>
                <div class="as-escuta-layout">
                    <div class="as-escuta-painel as-escuta-cartela">
                        ${cartelaHTML()}
                        <button type="button" id="asEscutaMovimento" class="as-escuta-textual"></button>
                    </div>
                    <div class="as-escuta-painel as-escuta-controles">
                        <button type="button" id="asEscutaOuvir" class="as-escuta-ouvir">🔊 Ouvir áudio em espanhol</button>
                        <button type="button" id="asEscutaTranscrever" class="as-escuta-textual" aria-expanded="false">Mostrar palavra escrita (acessibilidade)</button>
                        <p id="asEscutaTranscricao" hidden lang="es"><strong>${esc(p.word)}</strong></p>
                        <h3>Monte a tradução em português.</h3>
                        <div id="asEscutaResposta" class="as-escuta-resposta" style="--casas:${p.silabas.length}" role="group" aria-label="Sílabas escolhidas">
                            ${p.silabas.map((_, i) => '<span data-as-casa="' + i + '" aria-label="Posição ' + (i+1) + '"></span>').join('')}
                        </div>
                        <div class="as-escuta-silabario" role="group" aria-label="Silabário">
                            ${rodada.banco.map((s, i) => '<button type="button" data-as-silaba="' + i + '">' + esc(s) + '</button>').join('')}
                        </div>
                        <div class="as-escuta-editar">
                            <button type="button" id="asEscutaApagar">⌫ Apagar</button>
                            <button type="button" id="asEscutaLimpar">Limpar</button>
                        </div>
                        <div class="as-escuta-coordenadas">
                            ${coordenadasHTML('linha','Linha')}
                            ${coordenadasHTML('coluna','Coluna')}
                        </div>
                        <button type="button" id="asEscutaConfirmar" class="as-escuta-confirmar">✓ Confirmar resposta</button>
                        <p id="asEscutaFeedback" class="as-escuta-feedback" role="status" aria-live="polite"></p>
                        <button type="button" id="asEscutaProxima" class="as-escuta-confirmar" hidden></button>
                    </div>
                </div>
                <p class="as-escuta-rodape">Escute, monte a palavra e encontre a imagem correta.</p>
            </section>`;

        const raiz = $('asEscuta');
        raiz.querySelectorAll('[data-as-silaba]').forEach(b => b.onclick = () => escolherSilaba(Number(b.dataset.asSilaba)));
        raiz.querySelectorAll('[data-as-linha]').forEach(b => b.onclick = () => escolherEixo('linha', Number(b.dataset.asLinha)));
        raiz.querySelectorAll('[data-as-coluna]').forEach(b => b.onclick = () => escolherEixo('coluna', Number(b.dataset.asColuna)));
        $('asEscutaOuvir').onclick = ouvir;
        $('asEscutaApagar').onclick = () => {
            if (rodada.correta) return;
            rodada.selecao.pop();
            limparMensagem();
            atualizarControles();
        };
        $('asEscutaLimpar').onclick = () => {
            if (rodada.correta) return;
            rodada.selecao = [];
            rodada.linha = rodada.coluna = null;
            limparMensagem();
            atualizarControles();
        };
        $('asEscutaTranscrever').onclick = () => {
            // Mantém a senha do professor escolhida anteriormente.
            if (!rodada.transcricao) {
                if (prompt('Código do professor:') !== '5839') return;
            }
            rodada.transcricao = !rodada.transcricao;
            if (rodada.transcricao) rodada.ouviu = true; // Alternativa acessível ao áudio.
            atualizarControles();
        };
        $('asEscutaMovimento').onclick = () => {
            pausaManual = !pausaManual;
            aplicarMovimento();
        };
        $('asEscutaConfirmar').onclick = confirmar;
        $('asEscutaProxima').onclick = () => {
            if (!rodada?.correta) return;
            pararAudioEscuta();
            rodada = null;
            renderGame();
            $('asEscutaOuvir')?.focus();
        };
        aplicarMovimento();
        atualizarControles();
    }

    // 6. Seleção de sílabas e coordenadas. A própria imagem permanece
    //    não clicável: o estudante deve indicar linha e coluna.
    function limparMensagem() {
        if (rodada.resultado === 'bad') {
            rodada.mensagem = '';
            rodada.resultado = '';
        }
    }
    function escolherSilaba(i) {
        if (!rodada || rodada.correta || rodada.selecao.length >= perguntas[rodada.idx].silabas.length ||
            rodada.selecao.includes(i) || !Number.isInteger(i) || i < 0 || i >= rodada.banco.length) return;
        rodada.selecao.push(i);
        limparMensagem();
        atualizarControles();
    }
    function escolherEixo(eixo, n) {
        if (!rodada || rodada.correta || !numeros.includes(n)) return;
        rodada[eixo] = n;
        limparMensagem();
        atualizarControles();
    }
    function respostaCompleta() {
        return rodada.ouviu && rodada.selecao.length === perguntas[rodada.idx].silabas.length &&
            numeros.includes(rodada.linha) && numeros.includes(rodada.coluna);
    }

    // Recalcula controles sem recriar a cartela a cada clique.
    function atualizarControles() {
        const raiz = $('asEscuta');
        if (!raiz || !rodada) return;
        const p = perguntas[rodada.idx];
        raiz.querySelectorAll('[data-as-casa]').forEach((el, i) => {
            const letra = rodada.banco[rodada.selecao[i]] || '';
            el.textContent = letra;
            el.setAttribute('aria-label', 'Posição ' + (i + 1) + ': ' + (letra || 'vazia'));
        });
        raiz.querySelectorAll('[data-as-silaba]').forEach(b => {
            const usada = rodada.selecao.includes(Number(b.dataset.asSilaba));
            b.disabled = rodada.correta || usada || rodada.selecao.length === p.silabas.length;
            b.classList.toggle('as-usada', usada);
            b.setAttribute('aria-pressed', String(usada));
        });
        for (const eixo of ['linha','coluna']) {
            raiz.querySelectorAll('[data-as-' + eixo + ']').forEach(b => {
                b.disabled = rodada.correta;
                b.setAttribute('aria-pressed', String(Number(b.dataset['as' + eixo[0].toUpperCase() + eixo.slice(1)]) === rodada[eixo]));
            });
        }
        $('asEscutaApagar').disabled = rodada.correta || !rodada.selecao.length;
        $('asEscutaLimpar').disabled = rodada.correta || (!rodada.selecao.length && !rodada.linha && !rodada.coluna);
        $('asEscutaConfirmar').hidden = rodada.correta;
        $('asEscutaConfirmar').disabled = !respostaCompleta() || rodada.correta;
        $('asEscutaProxima').hidden = !rodada.correta;
        $('asEscutaProxima').textContent = state.listen.length === perguntas.length ? 'Concluir desafio ✓' : 'Próxima questão →';
        $('asEscutaTranscricao').hidden = !rodada.transcricao;
        $('asEscutaTranscrever').setAttribute('aria-expanded', String(rodada.transcricao));
        $('asEscutaTranscrever').textContent = rodada.transcricao ? 'Ocultar palavra escrita' : 'Mostrar palavra escrita (acessibilidade)';
        const aviso = rodada.mensagem || (rodada.ouviu ?
            'Monte todas as sílabas e selecione a linha e a coluna.' : 'Ouça o áudio para iniciar.');
        $('asEscutaFeedback').textContent = aviso;
        $('asEscutaFeedback').className = 'as-escuta-feedback ' + rodada.resultado;
        $('asEscutaProgresso').value = state.listen.length;
        raiz.querySelectorAll('[data-as-img]').forEach(td =>
            td.classList.toggle('as-correta', rodada.correta && td.dataset.asImg === p.linha + '-' + p.coluna));
    }

    // 7. Correção: exige palavra E linha E coluna corretas.
    //    Só um acerto completo acrescenta um índice a state.listen.
    function confirmar() {
        if (!rodada || rodada.correta || panel !== 'activity' || state.game !== 'listen' ||
            !canPractice() || !respostaCompleta() || state.listen.includes(rodada.idx)) return;
        pararAudioEscuta();
        const p = perguntas[rodada.idx];
        const montada = rodada.selecao.map(i => rodada.banco[i]).join('');
        const palavraCerta = montada === p.answer &&
            rodada.selecao.every((i, j) => rodada.banco[i] === p.silabas[j]);
        const localCerto = rodada.linha === p.linha && rodada.coluna === p.coluna;

        if (!palavraCerta || !localCerto) {
            rodada.resultado = 'bad';
            rodada.mensagem = !palavraCerta && !localCerto
                ? 'Revise a palavra e a localização. Tente novamente!'
                : !palavraCerta ? 'Revise a ordem das sílabas. Tente novamente!'
                : 'A palavra está certa! Revise a linha e a coluna.';
            feedback = rodada.mensagem;
            feedbackGood = false;
            atualizarControles();
            return;
        }
        rodada.correta = true;
        rodada.resultado = 'good';
        rodada.mensagem = '✓ Correto! ' + p.answer + ' — L' + p.linha + 'C' + p.coluna + '.';
        state.listen.push(rodada.idx);
        save();
        feedback = rodada.mensagem;
        feedbackGood = true;
        $('status').textContent = feedback;
        atualizarResumo();
        atualizarControles();
        $('asEscutaProxima').focus();
    }

    // 8. Movimento reduzido: troca GIF por PNG sem depender de internet.
    function aplicarMovimento() {
        const raiz = $('asEscuta');
        if (!raiz) return;
        const reduz = reduzirMovimento();
        raiz.querySelectorAll('[data-as-figura]').forEach(img => {
            const caminho = pastaImagem + img.dataset.asFigura + (reduz ? '.png' : '.gif');
            if (img.getAttribute('src') !== caminho) img.setAttribute('src', caminho);
        });
        const b = $('asEscutaMovimento');
        const restrito = !!state.settings.lessMotion || preferenciaMovimento.matches;
        b.disabled = restrito;
        b.textContent = restrito ? 'Movimento reduzido ativo' : (reduz ? '▶ Animar figuras' : '⏸ Pausar animações');
        b.setAttribute('aria-pressed', String(reduz));
    }
    $('lessMotion').addEventListener('change', () => setTimeout(aplicarMovimento, 0));
    preferenciaMovimento.addEventListener?.('change', aplicarMovimento);

    // 9. Acompanhamento e certificado: mesmas funções e contagens originais.
    function atualizarResumo() {
        $('gameSummary').textContent = 'Letras ' + state.quiz.length + '/8 · Escuta ' +
            state.listen.length + '/8 · Palavras ' + state.search.length + '/' + DATA.search.length;
        $('completion').hidden = !complete();
        if (complete()) {
            if (!validCertificate(state.certificate) || $('certificate').hidden) paintCertificate();
        } else $('certificate').hidden = true;
    }

    // 10. Integração: intercepta apenas a renderização de "listen".
    //     Para Letras e Caça-palavras, delega ao renderGame original.
    const renderOriginal = renderGame;
    renderGame = function (...args) {
        if (panel !== 'activity' || !canPractice() || state.game !== 'listen') {
            pararAudioEscuta();
            rodada = null;
            $('activity').classList.remove('as-escuta-ativa');
            return renderOriginal.apply(this, args);
        }

        pararAudioEscuta();
        $('activity').classList.add('as-escuta-ativa');
        document.querySelectorAll('[data-game]').forEach(b => b.classList.toggle('active', b.dataset.game === 'listen'));
        atualizarResumo();

        // Ao reiniciar o cadastro, jamais reutiliza uma rodada da sessão anterior.
        if (rodada?.sessao !== state.registration.id) rodada = null;
        const idx = nextIndex('listen');
        if (idx < 0 && !rodada?.correta) {
            $('game').innerHTML = '<div id="asEscuta" class="as-escuta-fim"><h2>Desafio da escuta concluído! ✓</h2>' +
                '<p>Você acertou as oito traduções e localizou todas as figuras.</p><p>Escolha outro desafio acima.</p></div>';
            return;
        }
        if (!rodada || (!rodada.correta && rodada.idx !== idx)) rodada = criarRodada(idx);
        renderizarEscuta();
    };

    // Desativa a rotina da antiga escuta; a correção de Letras segue intacta.
    const escolhaOriginal = choose;
    choose = function (...args) {
        if (state.game === 'listen') return;
        return escolhaOriginal.apply(this, args);
    };
})();

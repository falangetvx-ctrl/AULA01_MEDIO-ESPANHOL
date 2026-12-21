/* ==========================================================
   GLOBO DO MOCHILEIRO HISPÂNICO — SLIDE DE ABERTURA
   Base: mapa, projeção e bandeiras originais do seu Guia.
   Não utiliza as funções de álbum ou de conquista de cartas.
   ========================================================== */

// 1. HTML do novo slide. O SVG desenha o globo; a mágica da projeção
// acontece nas funções mais abaixo, com a biblioteca D3.
function markupGloboAula() {
    const opcoes = Object.entries(GLOBO_DADOS.destinos)
        .sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
        .map(([codigo, nome]) => `<option value="${codigo}">${nome}</option>`)
        .join('');

    return `
        <div class="slide as-globo-slide" id="asGloboSlide">
            <span class="eyebrow">Atlas do viajante</span>
            <h2>Globo do mundo hispânico</h2>
            <p>Gire o globo, toque em uma bandeira ou escolha um destino.
               Nossa primeira viagem será ao México!</p>

            <div class="as-globo-layout">
                <div>
                    <div class="globe-stage">
                        <svg id="asGloboSvg" viewBox="0 0 520 520"
                            role="group" tabindex="0"
                            aria-label="Globo terrestre interativo. Arraste para girar ou selecione um destino.">
                            <defs id="asGloboDefs">
                                <radialGradient id="asOceano" cx="34%" cy="29%" r="75%">
                                    <stop offset="0%" stop-color="#527d70"/>
                                    <stop offset="55%" stop-color="#28594d"/>
                                    <stop offset="100%" stop-color="#0c2d27"/>
                                </radialGradient>
                                <radialGradient id="asTerraSombra" cx="34%" cy="26%" r="75%">
                                    <stop offset="0%" stop-color="#fff5ce" stop-opacity=".12"/>
                                    <stop offset="70%" stop-color="#000" stop-opacity="0"/>
                                    <stop offset="100%" stop-color="#00110e" stop-opacity=".32"/>
                                </radialGradient>
                                <clipPath id="asGloboRecorte">
                                    <circle cx="260" cy="260" r="235"/>
                                </clipPath>
                            </defs>
                            <circle class="globe-rim" cx="260" cy="260" r="248"/>
                            <circle cx="260" cy="260" r="235" fill="url(#asOceano)"/>
                            <g clip-path="url(#asGloboRecorte)">
                                <path id="asGloboGrade" fill="none" class="globe-graticule"/>
                                <g id="asGloboTerra"></g>
                                <g id="asGloboPais"></g>
                                <circle cx="260" cy="260" r="235" fill="url(#asTerraSombra)"
                                        pointer-events="none"/>
                                <g id="asGloboMarcador" pointer-events="none">
                                    <circle r="5" class="globe-pin"/>
                                    <text y="-13" text-anchor="middle" id="asGloboNome"></text>
                                </g>
                            </g>
                            <circle cx="260" cy="260" r="235" class="globe-edge"
                                    fill="none" pointer-events="none"/>
                        </svg>
                    </div>
                    <div class="globe-controls" aria-label="Girar o globo">
                        <button type="button" id="asGloboOeste" aria-label="Girar para oeste">←</button>
                        <button type="button" id="asGloboNorte" aria-label="Girar para norte">↑</button>
                        <button type="button" id="asGloboCentro">Centralizar</button>
                        <button type="button" id="asGloboSul" aria-label="Girar para sul">↓</button>
                        <button type="button" id="asGloboLeste" aria-label="Girar para leste">→</button>
                    </div>
                </div>

                <div class="as-globo-painel">
                    <label for="asGloboSelect">Escolher destino</label>
                    <select id="asGloboSelect">${opcoes}</select>
                    <div class="as-globo-destino">
                        <img id="asGloboBandeira" alt="" width="60" height="40">
                        <h3 id="asGloboTitulo"></h3>
                    </div>
                    <p id="asGloboTexto" aria-live="polite"></p>
                    <button type="button" class="primary" id="asGloboComecar">
                        Viajar para o México →
                    </button>
                    <p class="globe-note">21 destinos: 20 países e Porto Rico.
                       Os demais territórios ficam neutros.
                       <a href="https://github.com/datasets/geo-countries" target="_blank" rel="noopener">Natural Earth</a> ·
                       <a href="https://flagcdn.com/" target="_blank" rel="noopener">Flagcdn</a>
                    </p>
                </div>
            </div>
        </div>
    `;
}

// 2. Coloca o novo slide ANTES dos oito que já existem.
// Não copie manualmente os dados das bandeiras e coordenadas: ficam em recursos/.
TITLES.unshift('Globo do mundo hispânico');
SUMMARIES.unshift('O mundo hispânico tem vinte países de língua espanhola e Porto Rico. Hoje viajaremos ao México para conhecer o alfabeto espanhol e o mariachi.');
DIALOGS.unshift([
    '¡Hola, viajeros! Vamos a conocer el mundo hispánico.',
    'Olá, viajantes! Vamos conhecer o mundo hispânico.',
    '¡Nuestra primera parada es México!',
    'Nossa primeira parada é o México!'
]);
slideMarkup.unshift(markupGloboAula);

// 3. Guarda o globo atual. A aula recria o HTML a cada mudança de slide,
// por isso precisamos cancelar animações antigas e iniciar de novo ao voltar.
let globoAulaAtivo = null;

function iniciarGloboAula() {
    const raiz = document.getElementById('asGloboSlide');

    // Se ainda for a mesma árvore HTML, não recrie os países.
    if (globoAulaAtivo && globoAulaAtivo.raiz === raiz) return;

    // Quando sair do slide, interrompa os quadros agendados.
    if (globoAulaAtivo) {
        globoAulaAtivo.encerrar();
        globoAulaAtivo = null;
    }
    if (!raiz) return;

    if (typeof d3 === 'undefined') {
        raiz.querySelector('#asGloboTexto').textContent =
            'Não foi possível carregar o mapa. Confira os arquivos na pasta recursos.';
        raiz.querySelector('#asGloboComecar').onclick = () => setSlide(1);
        return;
    }

    const dados = GLOBO_DADOS;
    const get = id => raiz.querySelector('#' + id);
    const svg = get('asGloboSvg');
    const defs = get('asGloboDefs');
    const terra = get('asGloboTerra');
    const paises = get('asGloboPais');
    const elementos = [];

    // 4. Mesma projeção ortográfica do globo original (esfera, não mapa plano).
    const projecao = d3.geoOrthographic()
        .translate([260, 260])
        .scale(235)
        .clipAngle(90)
        .precision(.65);
    const caminho = d3.geoPath(projecao);
    const grade = d3.geoGraticule().step([30, 30])();

    let longitude = -82;
    let latitude = 6;
    let selecionado = 'MX';
    let quadro = 0;
    let animacao = 0;
    let arraste = null;
    let encerrado = false;

    // Cria um elemento SVG com seus atributos.
    function criarSVG(tag, atributos = {}) {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const [chave, valor] of Object.entries(atributos)) {
            el.setAttribute(chave, valor);
        }
        return el;
    }

    // Normaliza a longitude e limita a latitude para permitir girar a esfera.
    const normalizar = v => ((v + 180) % 360 + 360) % 360 - 180;
    const limitar = v => Math.max(-85, Math.min(85, v));

    // 5. Cria um padrão de bandeira para cada destino hispânico.
    for (const [codigo, arquivo] of Object.entries(dados.bandeiras)) {
        const padrao = criarSVG('pattern', {
            id: 'asGloboFlag-' + codigo,
            width: '1', height: '1',
            patternUnits: 'objectBoundingBox',
            patternContentUnits: 'objectBoundingBox'
        });
        padrao.append(criarSVG('image', {
            href: arquivo, width: '1', height: '1',
            preserveAspectRatio: 'none'
        }));
        defs.append(padrao);
    }

    // Cria os contornos originais dos 258 territórios geográficos.
    // Se o código tiver bandeira, o território é interativo; os demais são neutros.
    for (const f of dados.mundo) {
        const codigo = f.properties.code;
        const ativo = Object.hasOwn(dados.bandeiras, codigo);
        const el = criarSVG('path', ativo ? {
            class: 'globe-country',
            fill: 'url(#asGloboFlag-' + codigo + ')',
            'data-country': codigo,
            role: 'button',
            'aria-label': dados.destinos[codigo],
            tabindex: '0'
        } : {
            class: 'globe-land'
        });

        if (ativo) {
            const titulo = criarSVG('title');
            titulo.textContent = dados.destinos[codigo];
            el.append(titulo);
            el.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    escolher(codigo);
                }
            });
            paises.append(el);
        } else {
            terra.append(el);
        }

        elementos.push([f, el]);
    }

    // 6. Calcula novamente as coordenadas desenhadas ao girar o globo.
    function pintar() {
        quadro = 0;
        if (encerrado) return;

        projecao.rotate([-longitude, -latitude, 0]);
        get('asGloboGrade').setAttribute('d', caminho(grade) || '');

        for (const [f, el] of elementos) {
            const forma = caminho(f) || '';
            el.setAttribute('d', forma);
            el.setAttribute('visibility', forma ? 'visible' : 'hidden');
            if (Object.hasOwn(dados.bandeiras, f.properties.code)) {
                el.setAttribute('tabindex', forma ? '0' : '-1');
            }
        }

        // Exibe o marcador apenas quando o país estiver na face visível.
        const pin = get('asGloboMarcador');
        const centro = dados.centros[selecionado];

        if (centro && d3.geoDistance([longitude, latitude], centro) < Math.PI / 2 - .025) {
            const [x, y] = projecao(centro);
            pin.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
            pin.setAttribute('visibility', 'visible');
            get('asGloboNome').textContent = dados.destinos[selecionado];
        } else {
            pin.setAttribute('visibility', 'hidden');
        }
    }

    // Agenda uma única atualização por quadro, evitando redesenho em excesso.
    function agendar() {
        if (!quadro && !encerrado) {
            quadro = requestAnimationFrame(pintar);
        }
    }

    // 7. Rotação suave original de 620 ms. Respeita o movimento reduzido da aula.
    function girar(lon, lat) {
        cancelAnimationFrame(animacao);
        const origemLon = longitude;
        const origemLat = latitude;
        const delta = normalizar(lon - origemLon);
        const alvoLat = limitar(lat);

        if (typeof reduceMotion === 'function' && reduceMotion()) {
            longitude = normalizar(lon);
            latitude = alvoLat;
            pintar();
            return;
        }

        const inicio = performance.now();
        function passo(agora) {
            if (encerrado) return;
            const progresso = Math.min(1, (agora - inicio) / 620);
            const suave = 1 - Math.pow(1 - progresso, 3);
            longitude = normalizar(origemLon + delta * suave);
            latitude = origemLat + (alvoLat - origemLat) * suave;
            pintar();
            if (progresso < 1) animacao = requestAnimationFrame(passo);
            else animacao = 0;
        }

        animacao = requestAnimationFrame(passo);
    }

    // 8. Mostra o país escolhido, a bandeira e o destaque no globo.
    function atualizarDestino() {
        get('asGloboSelect').value = selecionado;
        get('asGloboBandeira').src = dados.bandeiras[selecionado];
        get('asGloboBandeira').alt = 'Bandeira de ' + dados.destinos[selecionado];
        get('asGloboTitulo').textContent = dados.destinos[selecionado];
        get('asGloboTexto').textContent = selecionado === 'MX'
            ? 'Destino da Aula 01: El alfabeto español e a cultura do mariachi.'
            : 'Este é um dos destinos do nosso mundo hispânico. Nesta aula, a viagem começa pelo México.';

        for (const el of paises.querySelectorAll('[data-country]')) {
            const ativo = el.dataset.country === selecionado;
            el.classList.toggle('selected', ativo);
            el.setAttribute('aria-pressed', String(ativo));
        }
    }

    function escolher(codigo) {
        if (!Object.hasOwn(dados.destinos, codigo)) return;
        selecionado = codigo;
        atualizarDestino();
        girar(...dados.centros[codigo]);
    }

    // 9. Arrastar com mouse ou dedo. Um toque curto escolhe o país.
    svg.addEventListener('pointerdown', e => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        cancelAnimationFrame(animacao);
        arraste = {
            id: e.pointerId, x: e.clientX, y: e.clientY,
            lon: longitude, lat: latitude,
            codigo: e.target.closest?.('[data-country]')?.dataset.country,
            moveu: false
        };
        svg.setPointerCapture(e.pointerId);
        svg.classList.add('grabbing');
    });

    svg.addEventListener('pointermove', e => {
        if (!arraste || e.pointerId !== arraste.id) return;
        const dx = e.clientX - arraste.x;
        const dy = e.clientY - arraste.y;
        if (Math.hypot(dx, dy) > 5) arraste.moveu = true;
        if (!arraste.moveu) return;
        const ganho = 130 / Math.max(180, svg.getBoundingClientRect().width);
        longitude = normalizar(arraste.lon - dx * ganho);
        latitude = limitar(arraste.lat + dy * ganho);
        agendar();
    });

    function finalizarArraste(e, cancelado) {
        if (!arraste || e.pointerId !== arraste.id) return;
        const toque = arraste;
        arraste = null;
        svg.classList.remove('grabbing');
        if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
        if (cancelado || toque.moveu) return;

        if (toque.codigo) {
            escolher(toque.codigo);
            return;
        }

        // Toque em uma região neutra centraliza o ponto do mapa.
        const r = svg.getBoundingClientRect();
        const escala = Math.min(r.width, r.height) / 520;
        if (!escala) return;
        const x = (e.clientX - r.left - (r.width - 520 * escala) / 2) / escala;
        const y = (e.clientY - r.top - (r.height - 520 * escala) / 2) / escala;
        if (Math.hypot(x - 260, y - 260) <= 235) {
            const local = projecao.invert([x, y]);
            if (local && local.every(Number.isFinite)) girar(local[0], local[1]);
        }
    }

    svg.addEventListener('pointerup', e => finalizarArraste(e, false));
    svg.addEventListener('pointercancel', e => finalizarArraste(e, true));

    // 10. Teclado e botões direcionais. Impede as setas do globo de
    // dispararem a navegação dos slides ao mesmo tempo.
    svg.addEventListener('keydown', e => {
        let dx = 0, dy = 0;
        if (e.key === 'ArrowLeft') dx = -35;
        else if (e.key === 'ArrowRight') dx = 35;
        else if (e.key === 'ArrowUp') dy = 25;
        else if (e.key === 'ArrowDown') dy = -25;
        else return;
        e.preventDefault();
        e.stopPropagation();
        girar(longitude + dx, latitude + dy);
    });

    get('asGloboOeste').onclick = () => girar(longitude - 40, latitude);
    get('asGloboLeste').onclick = () => girar(longitude + 40, latitude);
    get('asGloboNorte').onclick = () => girar(longitude, latitude + 30);
    get('asGloboSul').onclick = () => girar(longitude, latitude - 30);
    get('asGloboCentro').onclick = () => girar(...dados.centros[selecionado]);
    get('asGloboSelect').onchange = e => escolher(e.target.value);

    // índice 0 = globo; índice 1 = a capa original do mariachi.
    get('asGloboComecar').onclick = () => setSlide(1);

    // Exibe a primeira posição e guarda uma maneira de liberar a animação
    // quando o usuário mudar de slide e, posteriormente, voltar.
    atualizarDestino();
    pintar();
    globoAulaAtivo = {
        raiz,
        encerrar() {
            encerrado = true;
            cancelAnimationFrame(quadro);
            cancelAnimationFrame(animacao);
        }
    };
}

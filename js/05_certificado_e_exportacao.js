/* ============================================================
   CERTIFICADO E EXPORTAÇÃO — validação da conclusão, desenho, animação, PNG e GIF.
   ============================================================ */

// Calcula o código de conferência local do registro.
function checksum(value) {
    // Valores iniciais do cálculo de conferência local (não equivale a assinatura oficial).
    let a=2166136261, b=0x9e3779b9;
    // Percorre os caracteres do registro e calcula os acumuladores.
    for(const ch of value) {
        // Converte cada caractere para seu código numérico Unicode.
        const c=ch.codePointAt(0);
        a=Math.imul(a^c, 16777619);
        b=Math.imul(b^c, 2246822519)
    }
    return [a, b].map(x=>(x>>>0).toString(16).padStart(8, '0')).join('').toUpperCase().match(/.{4}/g).join('-')
}

// Define os campos que integram a conferência do certificado.
function proofPayload(c) {
    // Transforma os campos ordenados em texto para calcular o código.
    return JSON.stringify(['AS27-MX01', c.id, c.name, c.className, c.school, c.started, c.issued, c.quiz, c.listen, c.search])
}

// Confere se o registro de conclusão corresponde à sessão e ao código gerado.
function validCertificate(c) {
    // Usa os dados registrados no começo da tentativa.
    const r=state.registration;
    return !!(complete()&&c&&c.id===r.id&&c.name===r.name&&c.className===r.className&&c.school===r.school&&c.started===r.started&&
        Number.isFinite(c.issued)&&c.issued>=r.started&&c.quiz===DATA.quiz.length&&c.listen===DATA.listen.length&&
        c.search===DATA.search.length&&checksum(proofPayload(c))===c.code)
}

// Cria ou recupera o registro local do certificado, somente após completar a aula.
function certificateRecord() {
    // Impede emissão se a tela não for de atividades ou se faltarem desafios.
    if(panel!=='activity'||!complete())return null;
    // Reaproveita o certificado da própria tentativa, sem gerar outro código.
    if(validCertificate(state.certificate))return state.certificate;
    // Usa os dados registrados no começo da tentativa.
    const r=state.registration;
    // Cria o registro com dados escolares, data de início, emissão e os totais dos desafios.
    const c={
        id:r.id,
        name:r.name,
        className:r.className,
        school:r.school,
        started:r.started,
        issued:Math.max(Date.now(), r.started),
        quiz:DATA.quiz.length,
        listen:DATA.listen.length,
        search:DATA.search.length
    };
    // Calcula o código a partir dos campos do registro.
    c.code=checksum(proofPayload(c));
    // Guarda o certificado apenas na memória da sessão.
    state.certificate=c;
    save();
    return c
}

// Preenche os campos do certificado e inicia a arte animada.
function paintCertificate() {
    // Recupera ou cria o registro de conclusão para preencher a tela.
    const c=certificateRecord();
    // Oculta o certificado se não houver registro válido.
    $('certificate').hidden=!c;
    if(!c)return;
    // Aplica a pose de comemoração do professor; o mesmo procedimento é usado para Meg.
    $('certProfArt').src=SPRITES.prof[2];
    $('certMegArt').src=SPRITES.meg[2];
    $('certName').textContent=c.name;
    $('certClass').textContent='Turma: '+c.className;
    $('certSchool').textContent='Escola: '+c.school;
    // O total acompanha o banco de questões, incluindo as dez palavras da nova sopa.
    const total=c.quiz+c.listen+c.search;
    $('certScore').textContent=total+' de '+total+' desafios concluídos · Letras '+c.quiz+'/'+c.quiz+' · Escuta '+c.listen+'/'+c.listen+' · Caça-palavras '+c.search+'/'+c.search;
    $('certDate').textContent='Emitido em '+new Date(c.issued).toLocaleString('pt-BR');
    $('certId').textContent=c.id;
    $('certCode').textContent=c.code;
    $('verifyResult').textContent='';
    // Prepara a arte animada depois de preencher o certificado textual.
    startGiftAnimation(c)
}

/* Cartão colecionável — desenho e exportação inteiramente locais. */
// Caminho da arte original do cartão colecionável.
const CARD_ART='imagens/arte_cartao_colecionavel.webp';

// Dimensões originais do cartão em Canvas.
// Canvas tem 1280 por 720 pixels; estas medidas orientam as posições do desenho.
const CARD_W=1280, CARD_H=720;

// Estado da preparação dos recursos, da animação e da exportação.
// Controla carregamento, quadros de animação, impressão, exportação em andamento e imagens já carregadas.
let cardPromise=null, cardRAF=0, cardPrinting=false, cardBusy=false, cardLastPaint=0, cardAnimatedCode='', cardAssets=null;

// Carrega uma imagem para o Canvas. A compatibilidade offline preserva a exportação local.
function loadCardImage(src) {
    // Os arquivos de imagem continuam separados. No modo file:// o Canvas necessita
    // da cópia de compatibilidade para evitar a restrição de segurança de exportação.
    // Seleciona arquivo de imagem ou cópia técnica offline, conforme a forma de abertura.
    const source = typeof RECURSOS_OFFLINE !== 'undefined' ? (RECURSOS_OFFLINE[src] || src) : src;
    // Resolve somente quando a tarefa assíncrona terminar; pode sinalizar um erro.
    return new Promise((resolve, reject)=> {
        // Cria uma imagem que poderá ser desenhada no Canvas.
        const im=new Image();
        im.onload=()=>resolve(im);
        im.onerror=()=>reject(new Error('Não foi possível carregar a arte do cartão.'));
        im.src=source
    })
}

// Carrega o fundo, os sprites e as fontes utilizados na arte.
async function ensureCardAssets() {
    // Carrega os recursos uma vez e reaproveita a promessa em chamadas seguintes.
    if(!cardPromise)cardPromise=(async()=> {
        // Carrega imagens de fundo e as quatro poses de cada personagem em paralelo.
        const [bg, prof, meg]=await Promise.all([loadCardImage(CARD_ART), Promise.all(SPRITES.prof.map(loadCardImage)),
             Promise.all(SPRITES.meg.map(loadCardImage))]);
        // Espera as fontes tipográficas antes de desenhar os textos.
        if(document.fonts)try{
            await Promise.all([document.fonts.load('700 40px Playfair'), document.fonts.load('700 24px DM'), document.fonts.load('400 18px DM')])
        } catch(e) {}
        // Armazena os recursos prontos para o desenho.
        cardAssets={bg, prof, meg};
        return cardAssets;
    })().catch(e=> {
        cardPromise=null;
        throw e
    });
    return cardPromise;
}

// Desenha o contorno arredondado utilizado no cartão.
function cardRound(ctx, x, y, w, h, r) {
    // Inicia uma nova forma ou traçado no contexto do Canvas.
    ctx.beginPath();
    ctx.moveTo(x+r, y);
    ctx.lineTo(x+w-r, y);
    ctx.quadraticCurveTo(x+w, y, x+w, y+r);
    ctx.lineTo(x+w, y+h-r);
    ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
    ctx.lineTo(x+r, y+h);
    ctx.quadraticCurveTo(x, y+h, x, y+h-r);
    ctx.lineTo(x, y+r);
    ctx.quadraticCurveTo(x, y, x+r, y);
    // Fecha o contorno da forma desenhada.
    ctx.closePath()
}

// Seleciona fonte, tamanho e peso para a composição do cartão.
function cardFont(ctx, size, family='DM', weight=400) {
    ctx.font=weight+' '+size+'px '+family+', Georgia, serif'
}

// Desenha uma linha de texto do cartão, com ajuste de largura.
function cardLine(ctx, text, x, y, size, color, opts={}) {
    // Salva as configurações atuais do desenho; restore recupera essas configurações.
    ctx.save();
    // Desestrutura as opções de texto, usando valores padrão quando não forem fornecidos.
    const {family='DM', weight=400, align='left', max=Infinity, min=10, shadow=false}=opts;
    cardFont(ctx, size, family, weight);
    // Reduz o tamanho da fonte até caber no espaço ou atingir o menor tamanho permitido.
    while(ctx.measureText(text).width>max&&size>min) {
        size--;
        cardFont(ctx, size, family, weight)
    }
    ctx.textAlign=align;
    ctx.textBaseline='top';
    ctx.fillStyle=color;
    if(shadow) {
        ctx.shadowColor='#2f1d05aa';
        ctx.shadowOffsetY=1.4;
        ctx.shadowBlur=1.5
    }
    // Desenha o texto na coordenada x, y respeitando a largura máxima.
    ctx.fillText(text, x, y, Number.isFinite(max)?max:undefined);
    // Encerra mudanças temporárias de cor, sombra ou transformação.
    ctx.restore();
}

// Quebra o texto em linhas de acordo com a largura disponível.
function cardWrap(ctx, text, max) {
    let lines=[], line='';
    // Percorre as palavras para montar linhas sem ultrapassar a largura.
    for(const word of String(text).split(/\s+/)) {
        const next=line?line+' '+word:word;
        // Se a palavra ainda couber, adiciona à mesma linha.
        if(ctx.measureText(next).width<=max) {
            line=next;
            continue
        }
        if(line) {
            lines.push(line);
            line=''
        }
        let chunk='';
        // Divide uma palavra muito longa em partes menores, quando necessário.
        for(const ch of word) {
            if(chunk&&ctx.measureText(chunk+ch).width>max) {
                lines.push(chunk);
                chunk=''
            }
            chunk+=ch
        }
        line=chunk
    }
    if(line)lines.push(line);
    return lines;
}

// Desenha um parágrafo dentro do espaço definido.
function cardParagraph(ctx, text, x, y, width, height, maxSize, minSize, color, opts={}) {
    // Desestrutura as opções de texto, usando valores padrão quando não forem fornecidos.
    const {family='DM', weight=400, align='left', limit=3}=opts;
    let size=maxSize, lines=[], lineHeight=0;
    // Salva as configurações atuais do desenho; restore recupera essas configurações.
    ctx.save();
    // Tenta tamanhos de fonte menores para acomodar o parágrafo.
    for(; size>=minSize; size--) {
        cardFont(ctx, size, family, weight);
        lines=cardWrap(ctx, text, width);
        lineHeight=size*1.12;
        if(lines.length<=limit&&lines.length*lineHeight<=height)break
    }
    // Usa o tamanho mínimo e ajusta a altura das linhas quando necessário.
    if(size<minSize) {
        size=minSize;
        cardFont(ctx, size, family, weight);
        lines=cardWrap(ctx, text, width);
        lineHeight=Math.min(height/Math.max(lines.length, 1), size*1.12)
    }
    ctx.fillStyle=color;
    ctx.textAlign=align;
    ctx.textBaseline='top';
    const top=y+Math.max(0, (height-lines.length*lineHeight)*.5);
    // Desenha as linhas, uma abaixo da outra.
    lines.forEach((line, i)=>ctx.fillText(line, x, top+i*lineHeight, width));
    // Encerra mudanças temporárias de cor, sombra ou transformação.
    ctx.restore();
}

// Desenha o brilho decorativo do cartão.
function cardSpark(ctx, x, y, r, alpha) {
    // Ignora um brilho quase invisível para evitar desenho desnecessário.
    if(alpha<.03)return;
    // Salva as configurações atuais do desenho; restore recupera essas configurações.
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.fillStyle='#fff6bc';
    ctx.shadowColor='#fff2a0';
    ctx.shadowBlur=9;
    // Inicia uma nova forma ou traçado no contexto do Canvas.
    ctx.beginPath();
    ctx.moveTo(x, y-r);
    ctx.quadraticCurveTo(x+r*.14, y-r*.16, x+r*.68, y);
    ctx.quadraticCurveTo(x+r*.14, y+r*.16, x, y+r);
    ctx.quadraticCurveTo(x-r*.14, y+r*.16, x-r*.68, y);
    ctx.quadraticCurveTo(x-r*.14, y-r*.16, x, y-r);
    ctx.fill();
    // Encerra mudanças temporárias de cor, sombra ou transformação.
    ctx.restore();
}

// Compõe a arte, os dados do estudante, os personagens e os efeitos do cartão.
function drawCard(ctx, c, art, phase=0.16, animated=false) {
    // Obtém dimensões e transforma a fase da animação em ângulo para movimento periódico.
    const W=CARD_W, H=CARD_H, t=phase*Math.PI*2;
    // Salva as configurações atuais do desenho; restore recupera essas configurações.
    ctx.save();
    // Limpa o quadro anterior.
    ctx.clearRect(0, 0, W, H);
    // Desenha a arte original como fundo.
    ctx.drawImage(art.bg, 0, 0, W, H);
    const ink='#163e32', dark='#233b32', gold='#fff0be';
    // Marca, nome completo e informações da conquista do estudante.
    // Inicia uma nova forma ou traçado no contexto do Canvas.
    ctx.beginPath();
    ctx.arc(112, 82, 27, 0, Math.PI*2);
    ctx.fillStyle='#006847';
    ctx.fill();
    ctx.strokeStyle='#cda24d';
    ctx.lineWidth=2;
    ctx.stroke();
    cardLine(ctx, 'A!', 112, 68, 25, '#fff8df', {family:'Playfair', weight:700, align:'center'});
    cardLine(ctx, 'AULAS SHOW 2027', 151, 61, 25, ink, {weight:700, max:480});
    cardLine(ctx, 'ESPAÑOL · MÉXICO', 152, 91, 12, '#806124', {weight:700});
    cardLine(ctx, 'CERTIFICADO DE CONCLUSÃO', 91, 117, 12, '#8a5f22', {weight:700});
    cardLine(ctx, '¡Felicitaciones!', 89, 133, 58, ink, {family:'Playfair', weight:700, max:570, min:40});
    cardLine(ctx, 'Este certificado é concedido a', 94, 202, 19, '#66553b');
    cardParagraph(ctx, c.name, 94, 226, 560, 65, 39, 16, ink, {family:'Playfair', weight:700, limit:2});
    cardParagraph(ctx, 'Turma: '+c.className, 94, 295, 558, 24, 19, 12, dark, {weight:700, limit:2});
    cardParagraph(ctx, 'Escola: '+c.school, 94, 322, 558, 37, 18, 12, dark, {limit:2});
    // Inicia uma nova forma ou traçado no contexto do Canvas.
    ctx.beginPath();
    ctx.moveTo(94, 362);
    ctx.lineTo(653, 362);
    ctx.strokeStyle='#b7914a';
    ctx.lineWidth=1.2;
    ctx.stroke();
    cardLine(ctx, 'AULA 01 · EL ALFABETO ESPAÑOL', 94, 369, 17, '#7d432b', {weight:700, max:550});
    cardLine(ctx, (c.quiz+c.listen+c.search)+'/'+(c.quiz+c.listen+c.search)+' desafios concluídos · Letras '+c.quiz+'/'+c.quiz+' · Escuta '+c.listen+'/'+c.listen+' · Palavras '+c.search+'/'+c.search, 94, 390, 13, ink, {weight:700, max:555});
    // Placa dourada com o poder conquistado, mantendo o texto original.
    cardLine(ctx, 'PODER DESBLOQUEADO', 383, 446, 16, '#ffe2a1', {weight:700, align:'center', max:370, shadow:true});
    cardLine(ctx, 'Voz del Mariachi', 383, 471, 39, gold, {family:'Playfair', weight:700, align:'center', max:390, shadow:true});
    cardParagraph(ctx, 'As primeiras letras, sons e palavras para desenvolver seu espanhol com sotaque mexicano.', 383, 525, 365, 52,
         17, 13, '#fff7df', {weight:400, align:'center', limit:3});
    // Medalhão colecionável em relevo.
    // Salva as configurações atuais do desenho; restore recupera essas configurações.
    ctx.save();
    // Inicia uma nova forma ou traçado no contexto do Canvas.
    ctx.beginPath();
    for(let i=0; i<10; i++) {
        const a=-Math.PI/2+i*Math.PI/5, r=i%2?7:16, x=1005+Math.cos(a)*r, y=83+Math.sin(a)*r;
        if(i===0)ctx.moveTo(x, y); else ctx.lineTo(x, y)
    }
    // Fecha o contorno da forma desenhada.
    ctx.closePath();
    ctx.fillStyle='#ffe596';
    ctx.shadowColor='#3d260d';
    ctx.shadowBlur=3;
    ctx.fill();
    // Encerra mudanças temporárias de cor, sombra ou transformação.
    ctx.restore();
    cardLine(ctx, '¡LO', 1005, 111, 33, gold, {family:'Playfair', weight:700, align:'center', shadow:true});
    cardLine(ctx, 'LOGRASTE!', 1005, 151, 33, gold, {family:'Playfair', weight:700, align:'center', max:221, shadow:true});
    cardLine(ctx, 'MÉXICO · 01', 1005, 203, 17, '#ffe3a2', {weight:700, align:'center', shadow:true});
    // Sprites originais em uma comemoração sincronizada com salto suave.
    // Escolhe a pose do professor conforme o momento da animação; a versão estática usa comemoração.
    const pose=animated?(phase<.20||phase>.79?0:2):2;
    // Escolhe a pose de Meg com um pequeno intervalo próprio.
    const dogPose=animated?(phase<.13||phase>.84?0:2):2;
    // Usa funções seno para criar um salto suave.
    const lift=animated?Math.max(0, Math.sin(t))*13:0, dlift=animated?Math.max(0, Math.sin(t+.7))*12:0;
    // Salva as configurações atuais do desenho; restore recupera essas configurações.
    ctx.save();
    ctx.shadowColor='#4b321a45';
    ctx.shadowBlur=4;
    ctx.shadowOffsetY=4;
    // Desenha a pose do professor usando recorte e posição no certificado.
    ctx.drawImage(art.prof[pose], 112, 10, 306, 495, 720, 282-lift, 194, 313);
    // Desenha a pose de Meg usando recorte e posição no certificado.
    ctx.drawImage(art.meg[dogPose], 34, 47, 462, 459, 912, 375-dlift, 220, 219);
    // Encerra mudanças temporárias de cor, sombra ou transformação.
    ctx.restore();
    cardRound(ctx, 821, 586, 265, 29, 14);
    ctx.fillStyle='#075d49';
    ctx.fill();
    ctx.strokeStyle='#dabb66';
    ctx.lineWidth=1.6;
    ctx.stroke();
    cardLine(ctx, 'Alessandro & Meg', 953.5, 592, 16, '#fff4d1', {weight:700, align:'center'});
    // Código de conferência, identificador e data em todos os quadros exportados.
    cardLine(ctx, 'Identificador da conclusão', 114, 638, 12, '#674922', {weight:700});
    cardLine(ctx, c.id, 114, 655, 14, ink, {weight:700, max:380, min:11});
    cardLine(ctx, 'Código de conferência local', 555, 638, 12, '#674922', {weight:700});
    cardLine(ctx, c.code, 555, 655, 15, ink, {weight:700, max:260});
    cardLine(ctx, 'Emitido em', 868, 638, 12, '#674922', {weight:700});
    cardLine(ctx, new Date(c.issued).toLocaleString('pt-BR'), 868, 655, 14, ink, {weight:700, max:310});
    cardLine(ctx, 'Conferência local · sem autenticação oficial', 640, 677, 10, '#685431', {align:'center'});
    // Somente a versão animada recebe o brilho móvel e os efeitos que mudam com o tempo.
    if(animated) {
        // Brilho arco-íris restrito à borda, sem passar por cima dos dados do estudante.
        // Salva as configurações atuais do desenho; restore recupera essas configurações.
        ctx.save();
        // Inicia uma nova forma ou traçado no contexto do Canvas.
        ctx.beginPath();
        ctx.rect(5, 5, W-10, H-10);
        ctx.rect(33, 33, W-66, H-66);
        // Limita o brilho ao contorno da carta, preservando a leitura dos textos.
        ctx.clip('evenodd');
        const x=-250+phase*(W+500), grad=ctx.createLinearGradient(x-100, 0, x+100, 130);
        for(const [pos, v] of [[0, '#fff0'], [.3, '#fff2'], [.46, '#fff6bba8'], [.53, '#e3f9ff9a'], [.65, '#f7ccffaa'], [1,
             '#fff0']])grad.addColorStop(pos, v);
        ctx.fillStyle=grad;
        ctx.fillRect(0, 0, W, H);
        // Encerra mudanças temporárias de cor, sombra ou transformação.
        ctx.restore();
        // Coordenadas e tamanhos dos pontos de brilho do certificado.
        const pts=[[33, 55, 11], [488, 13, 8], [1120, 14, 12], [1250, 120, 11], [1242, 689, 10], [24, 570, 11], [652, 422, 8], [700,
             580, 10], [1097, 86, 8], [914, 210, 9], [1037, 278, 8], [883, 319, 7]];
        // Calcula a intensidade de cada brilho ao longo da animação.
        pts.forEach(([x, y, r], i)=>cardSpark(ctx, x, y, r, .13+.68*Math.pow((Math.sin(t+i*1.8)+1)/2, 5)));
    } else{
        cardSpark(ctx, 31, 55, 9, .8);
        cardSpark(ctx, 1097, 86, 7, .65);
        cardSpark(ctx, 1240, 689, 9, .8)
    }
    // Encerra mudanças temporárias de cor, sombra ou transformação.
    ctx.restore();
}

// Determina se os efeitos animados devem ser reduzidos.
function cardReduced() {
    return !!(state.settings.lessMotion||document.documentElement.classList.contains('lessMotion')||(window.matchMedia&&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches))
}

// Cancela o próximo quadro da animação.
function stopCardAnimation() {
    // Cancela um quadro pendente, evitando dois laços de animação simultâneos.
    if(cardRAF&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(cardRAF);
    cardRAF=0
}

// Inicia o Canvas, os quadros animados e habilita os botões de exportação.
function startGiftAnimation(c) {
    // Sem suporte a imagem e Canvas, mantém a versão convencional do certificado.
    if(typeof Image==='undefined'||!$('giftCanvas')||typeof $('giftCanvas').getContext!=='function')return;
    // Obtém a área de desenho e o contexto 2D.
    const canvas=$('giftCanvas'), ctx=canvas.getContext('2d');
    if(!ctx)return;
    // Evita reiniciar uma animação que já está rodando para o mesmo certificado.
    if(cardAnimatedCode===c.code&&cardRAF)return;
    // Oculta o desenho e bloqueia os downloads até carregar um novo certificado.
    if(cardAnimatedCode!==c.code) {
        canvas.hidden=true;
        $('giftVisual').classList.remove('canvas-ready');
        $('savePNG').disabled=true;
        $('saveGIF').disabled=true
    }
    // Continua quando imagens e fontes estiverem prontas.
    ensureCardAssets().then(art=> {
        if(!validCertificate(c)||panel!=='activity'||$('certificate').hidden)return;
        drawCard(ctx, c, art, .16, false);
        // Mostra a versão Canvas depois do primeiro desenho bem-sucedido.
        canvas.hidden=false;
        $('giftVisual').classList.add('canvas-ready');
        $('savePNG').disabled=false;
        $('saveGIF').disabled=false;
        cardAnimatedCode=c.code;
        stopCardAnimation();
        cardLastPaint=0;
        // Rotina de atualização chamada pelo navegador em cada quadro.
        const tick=now=> {
            cardRAF=0;
            if(panel!=='activity'||$('certificate').hidden||!validCertificate(c))return;
            // Atualiza a arte apenas quando visível e fora da impressão, com intervalo mínimo de 60ms.
            if(!cardPrinting&&!document.hidden&&now-cardLastPaint>=60) {
                drawCard(ctx, c, art, cardReduced()?.16:(now%3000)/3000, !cardReduced());
                cardLastPaint=now
            }
            // Agenda o próximo quadro de animação.
            cardRAF=requestAnimationFrame(tick);
        };
        if(typeof requestAnimationFrame==='function')cardRAF=requestAnimationFrame(tick);
    }).catch(()=> {
        $('exportStatus').textContent='Arte animada indisponível. O certificado convencional permanece acessível.'
    });
}

// Monta o nome do arquivo de certificado com o nome do estudante.
function cardFileName(c, ext) {
    // Limpa acentos e caracteres especiais para criar um nome de arquivo seguro.
    const safe=c.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60)||'Aluno';
    return 'Aulas_Show_2027_Mexico_01_'+safe+'.'+ext
}

// Entrega ao navegador o arquivo PNG ou GIF gerado localmente.
function downloadCardBlob(blob, name) {
    // Cria um endereço temporário que representa o arquivo gerado na memória.
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url;
    a.download=name;
    document.body.append(a);
    a.click();
    a.remove();
    // Libera esse endereço temporário depois de 60 segundos.
    setTimeout(()=>URL.revokeObjectURL(url), 60000)
}

// Bloqueia os controles enquanto um arquivo está sendo exportado.
function cardExportBusy(b) {
    cardBusy=b;
    $('savePNG').disabled=b;
    $('saveGIF').disabled=b;
    $('printCert').disabled=b
}

// Permite que a interface seja atualizada durante o processo de exportação.
function cardYield() {
    // Resolve somente quando a tarefa assíncrona terminar; pode sinalizar um erro.
    return new Promise(resolve=>setTimeout(resolve, 0))
}

// Converte os pixels RGBA em índices da paleta original do GIF.
function cardIndexes(rgba, lut) {
    // Reserva um byte para o índice de cor de cada pixel.
    const pixels=new Uint8Array(rgba.length/4);
    // Converte RGB para a tabela original de 32.768 combinações quantizadas (5 bits por canal).
    for(let j=0, i=0; j<pixels.length; j++, i+=4)pixels[j]=lut[((rgba[i]>>3)<<10)|((rgba[i+1]>>3)<<5)|(rgba[i+2]>>3)];
    return pixels
}

// Exporta o PNG estático ou os 18 quadros do GIF original.
async function exportCard(ext) {
    const c=state.certificate;
    // Evita exportações simultâneas ou de um certificado inválido.
    if(cardBusy||!validCertificate(c)||$('certificate').hidden)return;
    // Desativa botões enquanto estiver preparando um arquivo.
    cardExportBusy(true);
    try{
        $('exportStatus').textContent=ext==='gif'?'Preparando o GIF animado…':'Preparando o PNG…';
        // Espera as imagens e cria um Canvas separado para a exportação.
        const art=await ensureCardAssets(), canvas=document.createElement('canvas');
        // GIF tem 1120×630 pixels; PNG conserva as dimensões do cartão base.
        const w=ext==='gif'?1120:CARD_W, h=ext==='gif'?630:CARD_H;
        canvas.width=w;
        canvas.height=h;
        const ctx=canvas.getContext('2d', {willReadFrequently:ext==='gif'});
        // Adapta as coordenadas originais ao tamanho da exportação.
        ctx.scale(w/CARD_W, h/CARD_H);
        // Desenha a versão estática e converte o Canvas em um arquivo PNG.
        if(ext==='png') {
            drawCard(ctx, c, art, .16, false);
            // Solicita ao navegador o PNG resultante.
            const blob=await new Promise((resolve, reject)=>canvas.toBlob(v=>v?resolve(v):reject(new Error('PNG indisponível')), 'image/png'));
            if(!validCertificate(c))throw Error('Tentativa alterada');
            downloadCardBlob(blob, cardFileName(c, 'png'));
        } else{
            // Coleta a paleta original, a tabela de conversão e inicia o GIF de 18 quadros.
            const palette=CARD_PALETTE, lut=CARD_LUT, parts=[gifHeader(w, h, palette)], frames=18;
            // Desenha cada fase e a converte em um quadro do GIF.
            for(let i=0; i<frames; i++) {
                if(!validCertificate(c))throw Error('Tentativa alterada');
                drawCard(ctx, c, art, i/frames, true);
                // Lê os pixels RGBA do quadro.
                const rgba=ctx.getImageData(0, 0, w, h).data;
                // Comprime os índices de cor e adiciona o quadro ao arquivo.
                parts.push(...gifFrame(w, h, cardIndexes(rgba, lut), Math.round(300/frames)));
                $('exportStatus').textContent='Criando GIF: '+Math.round((i+1)/frames*100)+'%';
                // Dá ao navegador oportunidade de atualizar a barra de progresso.
                await cardYield();
            }
            // Marca o fim do arquivo GIF (byte 0x3B).
            parts.push(Uint8Array.of(59));
            downloadCardBlob(new Blob(parts, {type:'image/gif'}), cardFileName(c, 'gif'));
        }
        $('exportStatus').textContent='Arquivo gerado. Confira os downloads do navegador.';
    } catch(e) {
        $('exportStatus').textContent='Não foi possível exportar este formato neste navegador. Tente o PNG ou PDF.'
    }
    finally{
        // Reativa os botões de exportação mesmo se houver erro.
        cardExportBusy(false)
    }
}

// Comprime os índices de cores utilizando LZW para GIF.
function gifLzw(indices) {
    const bytes=[];
    // A compressão LZW começa com códigos de 9 bits e cresce até 12.
    let bits=9, bitbuf=0, nbit=0, next=258;
    // Dicionário que relaciona sequências de índices a novos códigos.
    const dict=new Map();
    // Empacota os códigos de compressão em bytes.
    const put=code=> {
        bitbuf|=code<<nbit;
        nbit+=bits;
        while(nbit>=8) {
            bytes.push(bitbuf&255);
            bitbuf>>>=8;
            nbit-=8
        }
    };
    // Reinicia o dicionário e a largura dos códigos.
    const reset=()=> {
        dict.clear();
        bits=9;
        next=258
    };
    // Código de limpeza do dicionário do GIF.
    put(256);
    let prefix=indices[0];
    for(let i=1; i<indices.length; i++) {
        const symbol=indices[i], key=(prefix<<8)|symbol;
        const match=dict.get(key);
        if(match!==undefined) {
            prefix=match;
            continue
        }
        put(prefix);
        if(next===(1<<bits)&&bits<12)bits++;
        if(next<4096)dict.set(key, next++);
        else{
            // Código de limpeza do dicionário do GIF.
            put(256);
            reset()
        }
        prefix=symbol;
    }
    put(prefix);
    if(next===(1<<bits)&&bits<12)bits++;
    // Código de término da sequência comprimida.
    put(257);
    if(nbit)bytes.push(bitbuf&255);
    return Uint8Array.from(bytes);
}

// Monta o cabeçalho e a paleta global do GIF.
function gifHeader(w, h, palette) {
    // Converte número de 16 bits em dois bytes na ordem exigida pelo GIF.
    const u16=n=>[n&255, (n>>>8)&255];
    return Uint8Array.from([71, 73, 70, 56, 57, 97, ...u16(w), ...u16(h), 247, 0, 0, ...palette, 33, 255, 11, 78, 69, 84, 83, 67, 65,
         80, 69, 50, 46, 48, 3, 1, 0, 0, 0]);
}

// Codifica um quadro do arquivo GIF.
function gifFrame(w, h, indices, delay) {
    // Converte número de 16 bits em dois bytes na ordem exigida pelo GIF.
    const u16=n=>[n&255, (n>>>8)&255], compressed=gifLzw(indices);
    const head=Uint8Array.from([33, 249, 4, 4, ...u16(delay), 0, 0, 44, 0, 0, 0, 0, ...u16(w), ...u16(h), 0, 8]);
    // Inicia os blocos do quadro com seu cabeçalho.
    const blocks=[head];
    // Divide os dados comprimidos em blocos de até 255 bytes, como o GIF exige.
    for(let p=0; p<compressed.length; p+=255) {
        const chunk=compressed.subarray(p, p+255);
        blocks.push(Uint8Array.of(chunk.length), chunk)
    }
    blocks.push(Uint8Array.of(0));
    return blocks;
}

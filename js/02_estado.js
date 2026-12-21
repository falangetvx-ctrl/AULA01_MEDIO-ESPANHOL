/* ============================================================
   ESTADO DA SESSÃO — guarda progresso, cadastro, validações e preferências de acessibilidade.
   ============================================================ */

// Atalho para encontrar um elemento pelo ID.
const $=id=>document.getElementById(id);

// Chave empregada apenas para as preferências de acessibilidade.
const STORAGE='aulashow27_mariachi_accessibility_v1';

// Cria os dados iniciais de uma nova sessão de aula, sem reaproveitar o progresso.
// slide é o índice atual; seen guarda os slides visitados; unlocked indica liberação. registration e certificate começam vazios (null); as três listas registram respostas concluídas.
const fresh=()=>({slide:0, seen:[], unlocked:false, registration:null, certificate:null, quiz:[], listen:[], search:[], settings:{}, game:'quiz'});

// Remove espaços excedentes dos dados preenchidos no cadastro.
// String converte para texto, trim tira espaços das extremidades e replace agrupa espaços repetidos.
const cleanText=v=>String(v??'').trim().replace(/\s+/g, ' ');

// Verifica o nome, a turma, a escola e a identificação da tentativa.
// Retorna verdadeiro apenas com nome completo e campos de identificação válidos; não é uma autenticação externa.
const validRegistration=r=>!!(r&&typeof r.name==='string'&&r.name.length>=3&&r.name.length<=100&&r.name.split(' ').length>=2&&
    typeof r.className==='string'&&r.className.length>0&&r.className.length<=60&&typeof r.school==='string'&&r.school.length>=2&&
    r.school.length<=120&&typeof r.id==='string'&&r.id.length>0&&Number.isFinite(r.started));

// Filtra índices válidos e remove duplicatas.
// Set mantém valores únicos; filter exige um número inteiro dentro da quantidade de itens.
const indices=(v, n)=>Array.isArray(v)?[...new Set(v.filter(i=>Number.isInteger(i)&&i>=0&&i<n))]:[];

// Confere se os três desafios foram finalizados.
// every exige que todas as três listas tenham a quantidade prevista e não contenham índices inválidos ou repetidos.
const complete=()=>canPractice()&&['quiz', 'listen', 'search'].every(k=>state[k].length===DATA[k].length&&indices(state[k],
     DATA[k].length).length===DATA[k].length);

// Libera a prática após os oito slides, o código e o cadastro válido.
// Os três requisitos são simultâneos (operador &&): liberação, todos os slides e cadastro válido.
const canPractice=()=>state.unlocked&&state.seen.length===TITLES.length&&validRegistration(state.registration);

// Cria um identificador local aleatório para a nova tentativa.
function newSessionId() {
    // Dez bytes aleatórios servem de base para identificar a tentativa.
    const a=new Uint8Array(10);
    // Usa o gerador aleatório do navegador quando disponível; caso contrário, usa Math.random.
    if(globalThis.crypto&&typeof globalThis.crypto.getRandomValues==='function')globalThis.crypto.getRandomValues(a); else for(let i=0; i<a.length; i++)a[i]=Math.floor(Math.random()*256);
    // Converte os bytes em hexadecimal, com dois caracteres por byte, e adiciona o prefixo da aula.
    return 'AS27-MX01-'+Array.from(a, b=>b.toString(16).padStart(2, '0')).join('').toUpperCase()
}

// Cada carregamento inicia uma nova aula. Só as preferências de acessibilidade podem persistir.
// Estado atual. Cada carregamento começa uma sessão nova; só acessibilidade pode persistir.
let state=fresh();

try{
    // Tenta ler as configurações atuais e, se necessário, as preferências da versão anterior.
    const prefs=JSON.parse(localStorage.getItem(STORAGE)||'null')||JSON.parse(localStorage.getItem('aulashow27_mariachi_v4')||'null')?.settings||{};
    // Copia apenas as quatro preferências de acessibilidade; as demais informações são descartadas.
    for(const k of ['large', 'contrast', 'simple', 'lessMotion'])state.settings[k]=prefs[k]===true;
    // Limpa registros antigos desta aula, incluindo os dados pessoais da versão anterior.
    localStorage.removeItem('aulashow27_mariachi_v4');
    localStorage.removeItem('aulashow27_mariachi_v3');
} catch(e) {}

// Controles de interface e seleção que existem somente na sessão.
// panel determina a área; currentChoice, startCell e currentLetter guardam seleções; feedback e transcript controlam mensagens e transcrição.
let panel='content', currentChoice=null, feedback='', feedbackGood=false, startCell=null, alternate=false, transcript=false, currentLetter=null;

// Grava as preferências de acessibilidade, sem gravar identificação ou progresso.
const save=()=> {
    try{
        // JSON.stringify transforma o objeto de preferências em texto para o armazenamento local.
        localStorage.setItem(STORAGE, JSON.stringify(state.settings))
    } catch(e) {/* Progresso e identificação permanecem apenas na sessão atual. */}
};

// Protege o HTML gerado dinamicamente contra caracteres especiais de texto.
// Caracteres como <, >, & e aspas são convertidos em entidades para impedir que o texto seja interpretado como HTML.
const esc=s=>String(s).replace(/[&<>"']/g, c=>({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

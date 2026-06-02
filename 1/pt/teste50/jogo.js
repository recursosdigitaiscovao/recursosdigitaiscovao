let acertos = 0;
let erros = 0;
let ajudasUtilizadas = 0;
let rondaAtual = 1;
const TOTAL_RONDAS = 10;
let categoriaAtual = "nivel1";
let perguntaAtualData = null;
let jogoAtivo = false;

const somAcerto = new Audio(JOGO_CONFIG.sons.acerto);
const somErro = new Audio(JOGO_CONFIG.sons.erro);
const somVitoria = new Audio(JOGO_CONFIG.sons.vitoria);

window.startLogic = function() {
    const config = JOGO_CATEGORIAS[categoriaAtual];
    if(document.getElementById('intro-instr')) document.getElementById('intro-instr').innerText = config.descricao;
    renderTutorialAnimation();
};

function renderTutorialAnimation() {
    const container = document.getElementById('intro-animation-container');
    const tipo = JOGO_CATEGORIAS[categoriaAtual].tipo;
    container.innerHTML = tipo === "drag" 
        ? `<div style="width:100px; height:100px; background:linear-gradient(#e0f2fe 50%, #3b82f6 50%); border:3px solid #333; border-radius:15px; position:relative; overflow:hidden;"><div style="position:absolute; top:10px; left:30px; font-size:40px; animation: dragH 2s infinite;">🪵</div></div><p style="font-weight:900; color:var(--primary-blue); margin-top:10px;">ARRASTA!</p><style>@keyframes dragH { 0%, 100% { top:10px; } 50% { top:55px; } }</style>`
        : `<div style="font-size:70px; animation: pulse 2s infinite;">🧪</div>`;
}

window.initGame = function() {
    acertos = 0; erros = 0; ajudasUtilizadas = 0; rondaAtual = 1; jogoAtivo = true;
    proximaRonda();
};

function proximaRonda() {
    if (rondaAtual > TOTAL_RONDAS) {
        finalizarJogo();
        return;
    }
    document.getElementById('round-val').innerText = `${rondaAtual}/${TOTAL_RONDAS}`;
    
    // Selecionar pergunta aleatória para esta ronda
    const itens = JOGO_CATEGORIAS[categoriaAtual].itens;
    perguntaAtualData = itens[Math.floor(Math.random() * itens.length)];
    
    renderizarJogo();
}

function renderizarJogo() {
    const container = document.getElementById('game-main-content');
    container.innerHTML = "";
    const tipo = JOGO_CATEGORIAS[categoriaAtual].tipo;

    if (tipo === "drag") {
        container.innerHTML = `
            <style>
                .lab-drag-wrap { width: 100%; height: 100%; display: flex; flex-direction: column; gap: 10px; padding: 5px; box-sizing: border-box; }
                .water-tank { flex: 1; width: 100%; border-radius: 25px; border: 5px solid #334155; background: linear-gradient(to bottom, #e0f2fe 50%, #0284c7 50%); position: relative; display: flex; flex-direction: column; overflow: hidden; }
                .tank-label { position: absolute; left: 15px; font-weight: 900; font-size: 10px; text-transform: uppercase; color: rgba(0,0,0,0.2); }
                .items-shelf { height: 100px; width: 100%; display: flex; justify-content: center; align-items: center; background: rgba(255,255,255,0.8); border-radius: 20px; border: 2px dashed #ccc; }
                .drag-obj { width: 80px; height: 80px; background: white; border-radius: 15px; display: flex; align-items: center; justify-content: center; font-size: 45px; cursor: grab; box-shadow: 0 4px 10px rgba(0,0,0,0.1); touch-action: none; user-select: none; }
                .drop-zone { flex: 1; width: 100%; display: flex; align-items: center; justify-content: center; }
            </style>
            <div class="lab-drag-wrap">
                <div class="water-tank">
                    <span class="tank-label" style="top:10px;">SUPERFÍCIE (FLUTUA)</span>
                    <div class="drop-zone" id="zone-flutua" ondragover="event.preventDefault()" ondrop="handleDropEvent(event, 'flutua')"></div>
                    <div style="height:4px; width:100%; border-top:2px dashed white; background: rgba(255,255,255,0.2);"></div>
                    <div class="drop-zone" id="zone-afunda" ondragover="event.preventDefault()" ondrop="handleDropEvent(event, 'afunda')"></div>
                    <span class="tank-label" style="bottom:10px;">FUNDO (AFUNDA)</span>
                </div>
                <div class="items-shelf">
                    <div class="drag-obj" id="obj-ronda" draggable="true" ondragstart="handleDragStart(event)" data-certa="${perguntaAtualData.certa}">${perguntaAtualData.icone}</div>
                </div>
            </div>
        `;
        const obj = document.getElementById('obj-ronda');
        obj.addEventListener('touchstart', handleTouchStart, {passive: false});
        obj.addEventListener('touchmove', handleTouchMove, {passive: false});
        obj.addEventListener('touchend', handleTouchEnd, {passive: false});
    } else {
        const partes = perguntaAtualData.texto.split('[[L]]');
        let txtHtml = partes[0];
        for (let i = 0; i < perguntaAtualData.certa.length; i++) {
            txtHtml += `<select class="exp-sel" id="sel-${i}" style="background:#f8fafc; border:2px solid var(--primary-blue); border-radius:8px; padding:5px; font-weight:900; color:var(--primary-blue); margin: 0 5px;">
                <option value="">...</option>
                ${perguntaAtualData.opcoes[i].map(opt => `<option value="${opt}">${opt}</option>`).join('')}
            </select>${partes[i+1] || ""}`;
        }
        container.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:20px; height:100%; padding:20px;">
                <div style="font-size:80px; background:white; width:120px; height:120px; display:flex; align-items:center; justify-content:center; border-radius:30px; box-shadow:0 10px 20px rgba(0,0,0,0.1); border:3px solid #eee;">${perguntaAtualData.icone}</div>
                <div style="font-size:1.4rem; font-weight:800; color:#444; text-align:center; line-height:1.6; background:white; padding:25px; border-radius:20px; border:2px solid #eee;">${txtHtml}</div>
                <button onclick="validarSelect()" style="background:var(--primary-blue); color:white; padding:20px 50px; border-radius:30px; font-weight:900; border:none; cursor:pointer; box-shadow:0 6px 0 var(--primary-dark); font-size:1.2rem;">VERIFICAR ✔️</button>
            </div>
        `;
    }
}

// LÓGICA DRAG & DROP
window.handleDragStart = (e) => e.dataTransfer.setData("text", e.target.id);
window.handleDropEvent = (e, zona) => { e.preventDefault(); validarEscolha(document.getElementById(e.dataTransfer.getData("text")), zona); };

function validarEscolha(el, zona) {
    if (el.getAttribute('data-certa') === zona) {
        acertos++; somAcerto.play();
        document.getElementById('zone-' + zona).appendChild(el);
        el.draggable = false;
        setTimeout(() => { rondaAtual++; proximaRonda(); }, 800);
    } else {
        erros++; somErro.play();
        el.animate([{transform:'translateX(-10px)'},{transform:'translateX(10px)'},{transform:'translateX(0)'}], 200);
    }
    document.getElementById('hits-val').innerText = acertos;
    document.getElementById('miss-val').innerText = erros;
}

// LÓGICA SELECT
window.validarSelect = function() {
    let tudoCerto = true;
    for (let i = 0; i < perguntaAtualData.certa.length; i++) {
        if (document.getElementById(`sel-${i}`).value !== perguntaAtualData.certa[i]) tudoCerto = false;
    }
    if (tudoCerto) {
        acertos++; somAcerto.play();
        rondaAtual++; setTimeout(proximaRonda, 800);
    } else {
        erros++; somErro.play();
    }
    document.getElementById('hits-val').innerText = acertos;
    document.getElementById('miss-val').innerText = erros;
};

// TOUCH MOBILE
let tObj = null;
function handleTouchStart(e) { tObj = e.target; }
function handleTouchMove(e) { 
    e.preventDefault(); let t = e.touches[0]; 
    tObj.style.position = 'fixed'; tObj.style.left = t.clientX - 40 + 'px'; tObj.style.top = t.clientY - 40 + 'px'; tObj.style.zIndex = '1000'; 
}
function handleTouchEnd(e) {
    let t = e.changedTouches[0]; tObj.style.position = 'static';
    const zF = document.getElementById('zone-flutua').getBoundingClientRect();
    const zA = document.getElementById('zone-afunda').getBoundingClientRect();
    let zona = "";
    if (t.clientY > zF.top && t.clientY < zF.bottom) zona = "flutua";
    else if (t.clientY > zA.top && t.clientY < zA.bottom) zona = "afunda";
    if (zona) validarEscolha(tObj, zona);
}

// FINALIZAÇÃO
function finalizarJogo() {
    jogoAtivo = false; somVitoria.play();
    const rel = JOGO_CONFIG.relatorios.find(r => (acertos/TOTAL_RONDAS*100) >= r.min && (acertos/TOTAL_RONDAS*100) <= r.max);
    document.getElementById('scr-game').classList.remove('active');
    const res = document.getElementById('scr-result'); res.classList.add('active');
    document.getElementById('status-bar').style.display = 'none';

    res.innerHTML = `
        <div class="screen-box" style="justify-content: center; padding: 20px; display: flex !important;">
            <div style="display:flex; flex-direction:column; align-items:center; width:100%; max-width:450px; margin:auto;">
                <img src="${JOGO_CONFIG.caminhoImg}${rel.img}" style="width:130px; margin-bottom:10px;">
                <h1 style="color:var(--primary-blue); font-weight:900; font-size:2.2rem; margin:15px 0; text-align:center;">${rel.titulo}</h1>
                <div style="display:flex; gap:15px; margin-bottom:30px;">
                    <div class="res-card"><span>${acertos}</span><small>CERTOS</small></div>
                    <div class="res-card"><span>${erros}</span><small>ERRADOS</small></div>
                </div>
                <button class="btn-res" onclick="location.reload()">JOGAR DE NOVO</button>
                <button class="btn-res-outline" onclick="window.location.reload()">ESCOLHER OUTRO NÍVEL</button>
                <a href="${JOGO_CONFIG.linkVoltar}" style="margin-top:20px; color:#666; font-weight:bold; text-decoration:none;">SAIR DO JOGO</a>
            </div>
        </div>
        <style>
            .res-card { background:white; border-radius:20px; width:100px; height:100px; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow: 0 10px 20px rgba(0,0,0,0.05); border:1px solid #eee; }
            .res-card span { font-size: 2.2rem; font-weight: 900; color: var(--primary-blue); }
            .res-card small { font-size: 0.7rem; font-weight: 900; color: #88a; }
            .btn-res { background: var(--primary-blue); color:white; border:none; padding:18px; border-radius:30px; font-weight:900; width:100%; cursor:pointer; margin-bottom:12px; font-size:1.1rem; box-shadow:0 5px 0 var(--primary-dark); }
            .btn-res-outline { background: white; color: var(--primary-blue); border: 3px solid var(--primary-blue); padding:18px; border-radius:30px; font-weight:900; width:100%; cursor:pointer; font-size:1.1rem; }
        </style>
    `;
}

window.usarAjuda = function() {
    if (!jogoAtivo) return;
    if (JOGO_CATEGORIAS[categoriaAtual].tipo === "drag") {
        const obj = document.getElementById('obj-ronda');
        validarEscolha(obj, obj.getAttribute('data-certa'));
    } else {
        for (let i = 0; i < perguntaAtualData.certa.length; i++) {
            document.getElementById(`sel-${i}`).value = perguntaAtualData.certa[i];
        }
    }
};

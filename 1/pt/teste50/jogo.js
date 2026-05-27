let acertos = 0;
let erros = 0;
let ajudasUtilizadas = 0;
let rondaAtual = 0;
let categoriaAtual = "nivel1";
let perguntasSorteio = [];
let jogoAtivo = false;
let ajudaDisponivel = true;

const somAcerto = new Audio(JOGO_CONFIG.sons.acerto);
const somErro = new Audio(JOGO_CONFIG.sons.erro);
const somVitoria = new Audio(JOGO_CONFIG.sons.vitoria);

// === 1. INICIALIZAÇÃO ===
window.startLogic = function() {
    const config = JOGO_CATEGORIAS[categoriaAtual];
    if(document.getElementById('intro-instr')) document.getElementById('intro-instr').innerText = config.descricao;

    const timerBadge = document.querySelector('.badge-timer');
    if (timerBadge) {
        timerBadge.innerHTML = `<img src="${JOGO_CONFIG.caminhoImg}lampada.png" style="height:30px; width:30px; cursor:pointer;" onclick="usarAjuda()">`;
        timerBadge.style.background = "transparent"; timerBadge.style.padding = "0";
    }
    renderTutorialAnimation();
};

function renderTutorialAnimation() {
    const container = document.getElementById('intro-animation-container');
    const tipo = JOGO_CATEGORIAS[categoriaAtual].tipo;
    if (tipo === "drag") {
        container.innerHTML = `
            <div style="width:120px; height:120px; background:linear-gradient(#e0f2fe 50%, #3b82f6 50%); border:3px solid #333; border-radius:15px; position:relative; overflow:hidden;">
                <div style="position:absolute; top:10px; left:40px; font-size:40px; animation: dragH 3s infinite;">🪵</div>
            </div>
            <p style="margin-top:10px; font-weight:900; color:var(--primary-blue);">ARRASTA PARA O SÍTIO CERTO!</p>
            <style>@keyframes dragH { 0%, 100% { top: 10px; } 50% { top: 70px; } }</style>
        `;
    } else {
        container.innerHTML = `<div style="font-size:70px; animation: pulse 2s infinite;">🧪</div>`;
    }
}

window.selecionarCategoria = function(key) {
    categoriaAtual = key;
    window.startLogic();
};

// === 2. MOTOR DO JOGO ===
window.initGame = function() {
    acertos = 0; erros = 0; ajudasUtilizadas = 0; rondaAtual = 0; jogoAtivo = true;
    const base = JOGO_CATEGORIAS[categoriaAtual].itens;
    perguntasSorteio = [...base].sort(() => 0.5 - Math.random()).slice(0, 4);
    
    document.getElementById('hits-val').innerText = "0";
    document.getElementById('miss-val').innerText = "0";
    document.getElementById('round-val').innerText = "Desafio";
    renderizarJogo();
};

function renderizarJogo() {
    const container = document.getElementById('game-main-content');
    const tipo = JOGO_CATEGORIAS[categoriaAtual].tipo;
    if (tipo === "drag") renderizarTanque(container);
    else renderizarConclusoes(container);
}

function renderizarTanque(container) {
    container.innerHTML = `
        <style>
            .lab-drag-wrap { width: 100%; height: 100%; display: flex; flex-direction: column; gap: 10px; padding: 5px; box-sizing: border-box; }
            .water-tank { 
                flex: 1; width: 100%; border-radius: 25px; border: 5px solid #334155;
                background: linear-gradient(to bottom, #e0f2fe 50%, #0284c7 50%);
                position: relative; display: flex; flex-direction: column; overflow: hidden;
            }
            .tank-label { position: absolute; left: 15px; font-weight: 900; font-size: 11px; text-transform: uppercase; color: rgba(0,0,0,0.2); }
            .items-shelf { height: 90px; width: 100%; display: flex; justify-content: center; gap: 20px; align-items: center; background: rgba(255,255,255,0.8); border-radius: 20px; border: 2px dashed #ccc; }
            .drag-obj { width: clamp(60px, 12vh, 80px); height: clamp(60px, 12vh, 80px); background: white; border-radius: 15px; display: flex; align-items: center; justify-content: center; font-size: clamp(30px, 8vh, 45px); cursor: grab; box-shadow: 0 4px 10px rgba(0,0,0,0.1); border: 2px solid #eee; touch-action: none; }
            .drop-zone { flex: 1; width: 100%; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; }
        </style>
        <div class="lab-drag-wrap">
            <div class="water-tank">
                <span class="tank-label" style="top:10px;">SUPERFÍCIE (FLUTUA)</span>
                <div class="drop-zone" id="zone-flutua" ondragover="event.preventDefault()" ondrop="dropItem(event, 'flutua')"></div>
                <div style="height:4px; width:100%; border-top:2px dashed white; background: rgba(255,255,255,0.2);"></div>
                <div class="drop-zone" id="zone-afunda" ondragover="event.preventDefault()" ondrop="dropItem(event, 'afunda')"></div>
                <span class="tank-label" style="bottom:10px;">FUNDO (AFUNDA)</span>
            </div>
            <div class="items-shelf" id="shelf">
                ${perguntasSorteio.map((item, i) => `<div class="drag-obj" id="obj-${i}" draggable="true" ondragstart="e => e.dataTransfer.setData('text', e.target.id)" data-certa="${item.certa}">${item.icone}</div>`).join('')}
            </div>
        </div>
    `;
    // Suporte para Touch (Telemóvel)
    document.querySelectorAll('.drag-obj').forEach(obj => {
        obj.addEventListener('touchstart', handleTouchStart, false);
        obj.addEventListener('touchmove', handleTouchMove, false);
        obj.addEventListener('touchend', handleTouchEnd, false);
    });
}

function renderizarConclusoes(container) {
    let html = `<div style="display:flex; flex-direction:column; gap:10px; width:100%; height:100%; padding:10px; box-sizing:border-box; overflow-y:auto;">`;
    perguntasSorteio.forEach((item, qIdx) => {
        const partes = item.texto.split('[[L]]');
        let txt = partes[0];
        for (let i = 0; i < item.certa.length; i++) {
            txt += `<select class="exp-sel" id="q-${qIdx}-l-${i}" style="background:#f8fafc; border:2px solid var(--primary-blue); border-radius:8px; padding:3px 6px; font-weight:900; color:var(--primary-blue); font-size:0.9em;">
                    <option value="">...</option>
                    ${item.opcoes[i].map(opt => `<option value="${opt}">${opt}</option>`).join('')}
                </select>${partes[i+1] || ""}`;
        }
        html += `<div class="exp-card" id="card-${qIdx}" style="background:white; border-radius:15px; padding:12px; display:flex; align-items:center; gap:15px; border:2px solid #eee;"><div style="font-size:30px;">${item.icone}</div><div style="font-size:1rem; font-weight:800; color:#555; flex:1;">${txt}</div><div id="mark-${qIdx}">❓</div></div>`;
    });
    html += `<button onclick="validarTudo()" style="background:var(--primary-blue); color:white; padding:15px; border-radius:25px; font-weight:900; border:none; cursor:pointer; box-shadow:0 5px 0 var(--primary-dark); width:100%; max-width:300px; margin:10px auto;">VERIFICAR ✔️</button></div>`;
    container.innerHTML = html;
}

// LÓGICA DE ARRASTO E TOQUE
function dropItem(e, zona) {
    e.preventDefault(); const id = e.dataTransfer.getData("text"); const el = document.getElementById(id);
    if (el.getAttribute('data-certa') === zona) { acertos++; somAcerto.play(); e.target.appendChild(el); el.draggable = false; if (acertos === 4) setTimeout(finalizarJogo, 1000); }
    else { erros++; somErro.play(); el.animate([{transform:'translateX(-10px)'},{transform:'translateX(10px)'},{transform:'translateX(0)'}], 200); }
    document.getElementById('hits-val').innerText = acertos; document.getElementById('miss-val').innerText = erros;
}

let touchObj = null;
function handleTouchStart(e) { touchObj = e.target; }
function handleTouchMove(e) { e.preventDefault(); let touch = e.touches[0]; touchObj.style.position = 'fixed'; touchObj.style.left = touch.clientX - 30 + 'px'; touchObj.style.top = touch.clientY - 30 + 'px'; touchObj.style.zIndex = '1000'; }
function handleTouchEnd(e) {
    let touch = e.changedTouches[0]; touchObj.style.position = 'static'; touchObj.style.zIndex = '1';
    const zoneF = document.getElementById('zone-flutua').getBoundingClientRect();
    const zoneA = document.getElementById('zone-afunda').getBoundingClientRect();
    let dropZone = "";
    if (touch.clientY > zoneF.top && touch.clientY < zoneF.bottom) dropZone = "flutua";
    else if (touch.clientY > zoneA.top && touch.clientY < zoneA.bottom) dropZone = "afunda";
    
    if (dropZone === touchObj.getAttribute('data-certa')) {
        acertos++; somAcerto.play(); document.getElementById('zone-' + dropZone).appendChild(touchObj); touchObj.style.pointerEvents = 'none';
        if (acertos === 4) setTimeout(finalizarJogo, 1000);
    } else { erros++; somErro.play(); }
    document.getElementById('hits-val').innerText = acertos; document.getElementById('miss-val').innerText = erros;
}

window.validarTudo = function() {
    let count = 0;
    perguntasSorteio.forEach((item, qIdx) => {
        let ok = true;
        for (let i = 0; i < item.certa.length; i++) { if (document.getElementById(`q-${qIdx}-l-${i}`).value !== item.certa[i]) ok = false; }
        if (ok) { document.getElementById(`mark-${qIdx}`).innerText = "✅"; count++; } else { document.getElementById(`mark-${qIdx}`).innerText = "❌"; }
    });
    if (count === 4) { acertos = 4; somAcerto.play(); setTimeout(finalizarJogo, 1000); } else { somErro.play(); erros++; }
    document.getElementById('hits-val').innerText = acertos; document.getElementById('miss-val').innerText = erros;
};

window.usarAjuda = function() {
    if (!jogoAtivo) return; ajudasUtilizadas++;
    if (JOGO_CATEGORIAS[categoriaAtual].tipo === "drag") {
        const obj = document.querySelector('.drag-obj[draggable="true"]');
        if (obj) { document.getElementById('zone-' + obj.getAttribute('data-certa')).appendChild(obj); obj.draggable = false; acertos++; if (acertos === 4) setTimeout(finalizarJogo, 1000); }
    } else {
        for (let q = 0; q < 4; q++) { for (let l = 0; l < 2; l++) { let el = document.getElementById(`q-${q}-l-${l}`); if (el && el.value !== perguntasSorteio[q].certa[l]) { el.value = perguntasSorteio[q].certa[l]; return; } } }
    }
};

function finalizarJogo() {
    jogoAtivo = false; somVitoria.play();
    const rel = JOGO_CONFIG.relatorios.find(r => (acertos/4*100) >= r.min && (acertos/4*100) <= r.max);
    document.getElementById('scr-game').classList.remove('active');
    const res = document.getElementById('scr-result'); res.classList.add('active');
    document.getElementById('status-bar').style.display = 'none';

    res.innerHTML = `
        <div class="screen-box" style="justify-content: center; padding: 20px; display: flex !important;">
            <div style="display:flex; flex-direction:column; align-items:center; width:100%; max-width:450px; margin:auto;">
                <img src="${JOGO_CONFIG.caminhoImg}${rel.img}" style="width:130px; margin-bottom:10px; display:block; margin-left:auto; margin-right:auto;">
                <h1 style="color:var(--primary-blue); font-weight:900; font-size:2.2rem; margin:15px 0; text-align:center; line-height:1;">${rel.titulo}</h1>
                <div style="display:flex; gap:15px; margin-bottom:30px; width:100%; justify-content:center;">
                    <div style="background:white; border-radius:25px; width:105px; height:105px; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border:1px solid #f0f0f0;"><span style="font-size:1.8rem; font-weight:900; color:#7ed321;">${acertos}</span><span style="font-size:0.65rem; font-weight:900; color:#88a; text-transform:uppercase;">Certos</span></div>
                    <div style="background:white; border-radius:20px; width:100px; height:100px; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow: 0 10px 20px rgba(0,0,0,0.05); border:1px solid #f0f0f0;"><span style="font-size:1.8rem; font-weight:900; color:#ff5e5e;">${erros}</span><span style="font-size:0.65rem; font-weight:900; color:#88a; text-transform:uppercase;">Errados</span></div>
                    <div style="background:white; border-radius:20px; width:100px; height:100px; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow: 0 10px 20px rgba(0,0,0,0.05); border:1px solid #f0f0f0;"><span style="font-size:1.8rem; font-weight:900; color:#ff9f43;">${ajudasUtilizadas}</span><span style="font-size:0.65rem; font-weight:900; color:#88a; text-transform:uppercase;">Ajudas</span></div>
                </div>
                <button style="height:60px; border-radius:30px; font-size:1.2rem; width:100%; max-width:320px; background:var(--primary-blue); color:white; border:none; box-shadow:0 6px 0 var(--primary-dark); font-weight:900; cursor:pointer;" onclick="location.reload()"><i class="fas fa-redo"></i> JOGAR DE NOVO</button>
                <button style="height:60px; border-radius:30px; font-size:1.1rem; background:white; color:var(--primary-blue); border:3px solid var(--primary-blue); margin: 12px 0; width:100%; max-width:320px; font-weight:900; cursor:pointer;" onclick="openRDMenu()"><i class="fas fa-chart-line"></i> OUTRO NÍVEL</button>
                <a href="${JOGO_CONFIG.linkVoltar}" style="height:60px; border-radius:30px; font-size:1.1rem; background:#e2e8f0; color:#64748b; text-decoration:none; display:flex; align-items:center; justify-content:center; width:100%; max-width:320px; font-weight:900;"><i class="fas fa-sign-out-alt"></i> SAIR</a>
            </div>
        </div>
    `;
}

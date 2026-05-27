let acertos = 0;
let erros = 0;
let ajudasUtilizadas = 0;
let categoriaAtual = "nivel1";
let perguntasSorteio = [];
let jogoAtivo = false;
let ajudaDisponivel = true;

const somAcerto = new Audio(JOGO_CONFIG.sons.acerto);
const somErro = new Audio(JOGO_CONFIG.sons.erro);
const somVitoria = new Audio(JOGO_CONFIG.sons.vitoria);

// === 1. INICIALIZAÇÃO ===
window.startLogic = function() {
    const primeiraCat = Object.keys(JOGO_CATEGORIAS)[0];
    if (!categoriaAtual) categoriaAtual = primeiraCat;
    
    // BARRA DE STATUS: Lâmpada de Ajuda
    const timerBadge = document.querySelector('.badge-timer');
    if (timerBadge) {
        timerBadge.innerHTML = `<img src="${JOGO_CONFIG.caminhoImg}lampada.png" style="height:30px; width:30px; cursor:pointer;" onclick="usarAjuda()">`;
        timerBadge.style.background = "transparent"; timerBadge.style.padding = "0";
    }

    const container = document.getElementById('intro-animation-container');
    container.innerHTML = `
        <div style="font-size: clamp(60px, 15vh, 100px); animation: bounce 2s infinite;">🧪</div>
        <div style="font-weight: 900; color: var(--primary-blue); font-size: clamp(1rem, 3vh, 1.5rem); margin-top: 15px; text-transform: uppercase;">Laboratório Científico</div>
    `;
    
    if(document.getElementById('intro-instr')) 
        document.getElementById('intro-instr').innerText = JOGO_CATEGORIAS[categoriaAtual].descricao;
};

window.selecionarCategoria = function(key) {
    categoriaAtual = key;
    if(document.getElementById('intro-instr')) 
        document.getElementById('intro-instr').innerText = JOGO_CATEGORIAS[key].descricao;
};

// === 2. MOTOR DO JOGO ===
window.initGame = function() {
    acertos = 0; erros = 0; ajudasUtilizadas = 0; jogoAtivo = true;
    
    // Sorteia 4 das 30 perguntas disponíveis
    const base = JOGO_CATEGORIAS[categoriaAtual].itens;
    perguntasSorteio = [...base].sort(() => 0.5 - Math.random()).slice(0, 4);

    document.getElementById('hits-val').innerText = "0";
    document.getElementById('miss-val').innerText = "0";
    document.getElementById('round-val').innerText = "Fase Única";
    
    renderizarJogo();
};

function renderizarJogo() {
    const container = document.getElementById('game-main-content');
    
    let html = `
        <style>
            .lab-grid { 
                width: 100%; height: 100%; display: flex; flex-direction: column; 
                gap: clamp(5px, 1vh, 15px); padding: 5px; box-sizing: border-box; overflow: hidden;
            }
            .exp-card { 
                background: white; border-radius: clamp(15px, 3vh, 25px); 
                padding: clamp(8px, 2vh, 20px); flex: 1; display: flex; align-items: center; 
                gap: clamp(10px, 2vw, 25px); border: 2px solid #f0f4f8; 
                box-shadow: 0 4px 10px rgba(0,0,0,0.02); transition: 0.3s;
            }
            .exp-icon { font-size: clamp(30px, 6vh, 60px); flex-shrink: 0; }
            .exp-text { 
                font-size: clamp(0.9rem, 2.8vh, 1.8rem); 
                font-weight: 800; color: #5d7082; flex: 1; line-height: 1.3;
            }
            .exp-select { 
                background: #f8fafc; border: 2px solid var(--primary-blue); 
                border-radius: 10px; padding: 2px 8px; font-weight: 900; 
                color: var(--primary-blue); cursor: pointer; outline: none;
                font-size: 0.9em; vertical-align: middle;
            }
            .btn-verify-all { 
                background: var(--primary-blue); color: white; 
                padding: clamp(10px, 2.5vh, 20px) 40px; border-radius: 30px; 
                font-weight: 900; border: none; cursor: pointer; 
                box-shadow: 0 5px 0 var(--primary-dark); font-size: 1.1rem; 
                text-transform: uppercase; margin: 5px auto; flex-shrink: 0;
            }
            .btn-verify-all:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--primary-dark); }
            .status-icon { font-size: 20px; width: 30px; text-align: center; }
            
            @media (max-width: 600px) {
                .exp-card { gap: 10px; padding: 10px; }
                .exp-text { line-height: 1.2; }
            }
        </style>
        <div class="lab-grid">
    `;

    perguntasSorteio.forEach((item, qIdx) => {
        // Divide o texto pelas lacunas [[L]]
        const partes = item.texto.split('[[L]]');
        let textoFinal = partes[0];
        
        // Constrói o texto com os selects
        for (let i = 0; i < item.certa.length; i++) {
            const opcoes = item.opcoes.length > 2 ? item.opcoes[i] : item.opcoes;
            textoFinal += `
                <select class="exp-select" id="q-${qIdx}-l-${i}">
                    <option value="">...</option>
                    ${opcoes.map(opt => `<option value="${opt}">${opt}</option>`).join('')}
                </select>
                ${partes[i+1] || ""}
            `;
        }

        html += `
            <div class="exp-card" id="card-${qIdx}">
                <div class="exp-icon">${item.icone}</div>
                <div class="exp-text">${textoFinal}</div>
                <div class="status-icon" id="mark-${qIdx}">❓</div>
            </div>
        `;
    });

    html += `
            <button class="btn-verify-all" onclick="validarTudo()">Verificar Laboratório ✔️</button>
        </div>
    `;
    container.innerHTML = html;
}

window.validarTudo = function() {
    if (!jogoAtivo) return;
    let acertosNestaSessao = 0;
    let errosNestaSessao = 0;

    perguntasSorteio.forEach((item, qIdx) => {
        let questaoCorreta = true;
        for (let i = 0; i < item.certa.length; i++) {
            const val = document.getElementById(`q-${qIdx}-l-${i}`).value;
            if (val !== item.certa[i]) questaoCorreta = false;
        }

        const mark = document.getElementById(`mark-${qIdx}`);
        const card = document.getElementById(`card-${qIdx}`);
        if (questaoCorreta) {
            mark.innerText = "✅"; card.style.borderColor = "#7ed321"; acertosNestaSessao++;
        } else {
            mark.innerText = "❌"; card.style.borderColor = "#ff5e5e"; errosNestaSessao++;
        }
    });

    acertos = acertosNestaSessao;
    erros += errosNestaSessao;
    document.getElementById('hits-val').innerText = acertos;
    document.getElementById('miss-val').innerText = erros;

    if (acertosNestaSessao === 4) {
        somAcerto.play();
        setTimeout(finalizarJogo, 1200);
    } else {
        somErro.play();
    }
};

window.usarAjuda = function() {
    if (!jogoAtivo || !ajudaDisponivel) return;
    ajudaDisponivel = false; ajudasUtilizadas++;
    
    // Procura a primeira lacuna vazia ou errada para preencher
    for (let q = 0; q < perguntasSorteio.length; q++) {
        let item = perguntasSorteio[q];
        for (let l = 0; q < item.certa.length; l++) {
            let el = document.getElementById(`q-${q}-l-${l}`);
            if (el && el.value !== item.certa[l]) {
                el.value = item.certa[l];
                el.style.backgroundColor = "#fff5e6";
                setTimeout(() => { el.style.backgroundColor = ""; ajudaDisponivel = true; }, 1000);
                return;
            }
        }
    }
};

function finalizarJogo() {
    jogoAtivo = false; somVitoria.play();
    const perc = Math.round((acertos / 4) * 100);
    let rank = JOGO_CONFIG.relatorios.find(r => perc >= r.min && perc <= r.max);
    
    document.getElementById('scr-game').classList.remove('active');
    const resScreen = document.getElementById('scr-result');
    resScreen.classList.add('active');
    document.getElementById('status-bar').style.display = 'none';

    resScreen.innerHTML = `
        <div class="screen-box" style="justify-content: center; padding: 20px; display: flex !important;">
            <div style="display:flex; flex-direction:column; align-items:center; width:100%; max-width:450px; margin:auto;">
                <img src="${JOGO_CONFIG.caminhoImg}${rank.img}" style="width:120px; margin-bottom:10px;">
                <h1 style="color:var(--primary-blue); font-weight:900; font-size:2.2rem; margin:15px 0; text-align:center; line-height:1;">${rank.titulo}</h1>
                <div style="display:flex; gap:12px; margin-bottom:30px; width:100%; justify-content:center;">
                    <div style="background:white; border-radius:20px; width:100px; height:100px; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border:1px solid #f0f0f0;"><span style="font-size:1.8rem; font-weight:900; color:#7ed321;">${acertos}</span><span style="font-size:0.6rem; font-weight:900; color:#88a; text-transform:uppercase;">Certos</span></div>
                    <div style="background:white; border-radius:20px; width:100px; height:100px; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border:1px solid #f0f0f0;"><span style="font-size:1.8rem; font-weight:900; color:#ff5e5e;">${erros}</span><span style="font-size:0.6rem; font-weight:900; color:#88a; text-transform:uppercase;">Errados</span></div>
                    <div style="background:white; border-radius:20px; width:100px; height:100px; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border:1px solid #f0f0f0;"><span style="font-size:1.8rem; font-weight:900; color:#ff9f43;">${ajudasUtilizadas}</span><span style="font-size:0.6rem; font-weight:900; color:#88a; text-transform:uppercase;">Ajudas</span></div>
                </div>
                <button style="height:60px; border-radius:30px; font-size:1.2rem; width:100%; max-width:320px; background:var(--primary-blue); color:white; border:none; box-shadow:0 6px 0 var(--primary-dark); font-weight:900; cursor:pointer;" onclick="location.reload()"><i class="fas fa-redo"></i> JOGAR DE NOVO</button>
                <button style="height:60px; border-radius:30px; font-size:1.1rem; background:white; color:var(--primary-blue); border:3px solid var(--primary-blue); margin: 12px 0; width:100%; max-width:320px; font-weight:900; cursor:pointer;" onclick="openRDMenu()"><i class="fas fa-chart-line"></i> OUTRO NÍVEL</button>
                <a href="${JOGO_CONFIG.linkVoltar}" style="height:60px; border-radius:30px; font-size:1.1rem; background:#e2e8f0; color:#64748b; text-decoration:none; display:flex; align-items:center; justify-content:center; width:100%; max-width:320px; font-weight:900;"><i class="fas fa-sign-out-alt"></i> SAIR</a>
            </div>
        </div>
    `;
}

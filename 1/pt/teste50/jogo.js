let acertos = 0;
let erros = 0;
let ajudasUtilizadas = 0;
let rondaAtual = 0;
let categoriaAtual = "fisica";
let perguntasRonda = [];
let jogoAtivo = false;
let ajudaDisponivel = true;

const somAcerto = new Audio(JOGO_CONFIG.sons.acerto);
const somErro = new Audio(JOGO_CONFIG.sons.erro);
const somVitoria = new Audio(JOGO_CONFIG.sons.vitoria);

// === 1. INICIALIZAÇÃO ===
window.startLogic = function() {
    const primeiraCat = Object.keys(JOGO_CATEGORIAS)[0];
    if (!categoriaAtual) categoriaAtual = primeiraCat;
    
    // BARRA DE STATUS: Lampada de Ajuda
    const timerBadge = document.querySelector('.badge-timer');
    if (timerBadge) {
        timerBadge.innerHTML = `<img src="${JOGO_CONFIG.caminhoImg}lampada.png" style="height:30px; width:30px; cursor:pointer;" onclick="usarAjuda()">`;
        timerBadge.style.background = "transparent"; timerBadge.style.padding = "0";
    }

    const container = document.getElementById('intro-animation-container');
    container.innerHTML = `
        <div style="font-size: 80px; animation: bounce 2s infinite;">🧪</div>
        <div style="font-weight: 900; color: var(--primary-blue); font-size: 1.3rem; margin-top: 15px; text-transform: uppercase;">Laboratório Científico</div>
    `;
    
    if(document.getElementById('intro-instr')) 
        document.getElementById('intro-instr').innerText = JOGO_CATEGORIAS[categoriaAtual].descricao;
};

window.selecionarCategoria = function(key) {
    categoriaAtual = key;
    if(document.getElementById('intro-instr')) 
        document.getElementById('intro-instr').innerText = JOGO_CATEGORIAS[key].descricao;
};

// === 2. MOTOR DO JOGO (POR RONDAS) ===
window.initGame = function() {
    acertos = 0; erros = 0; ajudasUtilizadas = 0; rondaAtual = 0; jogoAtivo = true;
    
    // Seleciona as perguntas da categoria
    const basePerguntas = JOGO_CATEGORIAS[categoriaAtual].itens;
    // Se houver poucas perguntas, repete-as aleatoriamente até ter 10, ou usa as que existem
    perguntasRonda = [...basePerguntas].sort(() => 0.5 - Math.random());
    if (perguntasRonda.length > 10) perguntasRonda = perguntasRonda.slice(0, 10);

    document.getElementById('hits-val').innerText = "0";
    document.getElementById('miss-val').innerText = "0";
    
    mostrarPergunta();
};

function mostrarPergunta() {
    const container = document.getElementById('game-main-content');
    const item = perguntasRonda[rondaAtual];
    const totalRondas = perguntasRonda.length;
    
    document.getElementById('round-val').innerText = `${rondaAtual + 1} / ${totalRondas}`;

    const partes = item.texto.split('[[L]]');

    container.innerHTML = `
        <style>
            .exp-wrapper { 
                width: 100%; height: 100%; display: flex; flex-direction: column; 
                align-items: center; justify-content: center; padding: 10px; box-sizing: border-box; 
            }
            /* Card que escala conforme o monitor */
            .exp-main-card {
                background: white; width: 95%; max-width: 700px;
                padding: clamp(20px, 5vh, 40px); border-radius: 35px;
                border: 4px dashed var(--primary-blue);
                display: flex; flex-direction: column; align-items: center; gap: 25px;
                box-shadow: 0 15px 35px rgba(0,0,0,0.05);
                animation: slideIn 0.5s ease-out;
            }
            .exp-icon { font-size: clamp(60px, 15vh, 100px); transition: 0.3s; }
            .exp-sentence { 
                font-size: clamp(1.2rem, 3.5vh, 2.2rem); 
                font-weight: 800; color: #5d7082; text-align: center; line-height: 1.6;
            }
            .exp-select { 
                background: #f8fafc; border: 3px solid var(--primary-blue); 
                border-radius: 15px; padding: 5px 15px; font-weight: 900; 
                color: var(--primary-blue); cursor: pointer; outline: none;
                font-size: inherit; vertical-align: middle;
            }
            .btn-check-round { 
                background: var(--primary-blue); color: white; padding: 18px 50px; 
                border-radius: 30px; font-weight: 900; border: none; cursor: pointer; 
                box-shadow: 0 6px 0 var(--primary-dark); font-size: 1.2rem; 
                text-transform: uppercase; transition: 0.1s;
            }
            .btn-check-round:active { transform: translateY(3px); box-shadow: 0 3px 0 var(--primary-dark); }
            
            @keyframes slideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
            
            /* Ajuste Vertical Mobile */
            @media (max-width: 500px) {
                .exp-main-card { padding: 20px; width: 98%; }
                .btn-check-round { width: 100%; padding: 15px; }
            }
        </style>
        <div class="exp-wrapper">
            <div class="exp-main-card" id="current-card">
                <div class="exp-icon">${item.icone}</div>
                <div class="exp-sentence">
                    ${partes[0]}
                    <select class="exp-select" id="user-choice">
                        <option value="">...</option>
                        ${item.opcoes.map(opt => `<option value="${opt}">${opt}</option>`).join('')}
                    </select>
                    ${partes[1]}
                </div>
                <button class="btn-check-round" onclick="verificarRonda()">Verificar ✔️</button>
            </div>
        </div>
    `;
}

window.verificarRonda = function() {
    if (!jogoAtivo) return;
    const item = perguntasRonda[rondaAtual];
    const select = document.getElementById('user-choice');
    const card = document.getElementById('current-card');
    
    if (select.value === "") return; // Forçar escolha

    if (select.value === item.certa) {
        acertos++;
        somAcerto.play();
        card.style.borderColor = "#7ed321";
        card.style.background = "#f0fff4";
        jogoAtivo = false;
        
        setTimeout(() => {
            rondaAtual++;
            if (rondaAtual < perguntasRonda.length) {
                jogoAtivo = true;
                mostrarPergunta();
            } else {
                finalizarJogo();
            }
        }, 1200);
    } else {
        erros++;
        somErro.play();
        card.style.borderColor = "#ff5e5e";
        // Efeito de abanar o card no erro
        card.animate([
            { transform: 'translateX(0px)' },
            { transform: 'translateX(-10px)' },
            { transform: 'translateX(10px)' },
            { transform: 'translateX(0px)' }
        ], { duration: 300 });
        
        setTimeout(() => { card.style.borderColor = "var(--primary-blue)"; }, 800);
    }
    
    document.getElementById('hits-val').innerText = acertos;
    document.getElementById('miss-val').innerText = erros;
};

window.usarAjuda = function() {
    if (!jogoAtivo || !ajudaDisponivel) return;
    const item = perguntasRonda[rondaAtual];
    const select = document.getElementById('user-choice');
    
    ajudaDisponivel = false;
    ajudasUtilizadas++;
    
    select.value = item.certa;
    select.style.background = "#fff5e6";
    select.style.borderColor = "#ff9800";
    
    setTimeout(() => {
        select.style.background = "#f8fafc";
        select.style.borderColor = "var(--primary-blue)";
        ajudaDisponivel = true;
    }, 1200);
};

// === 3. ECRÃ DE RESULTADOS (DESIGN PADRÃO CORRIGIDO) ===
function finalizarJogo() {
    jogoAtivo = false;
    somVitoria.play();
    
    const perc = Math.round((acertos / perguntasRonda.length) * 100);
    const rel = JOGO_CONFIG.relatorios.find(r => perc >= r.min && perc <= r.max);
    
    document.getElementById('scr-game').classList.remove('active');
    const resScreen = document.getElementById('scr-result');
    resScreen.classList.add('active');
    document.getElementById('status-bar').style.display = 'none';

    resScreen.innerHTML = `
        <div class="screen-box" style="justify-content: center; padding: 20px; display: flex !important;">
            <style>
                .res-container { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; max-width: 450px; margin:auto; }
                .res-trophy { height: 110px; margin-bottom: 10px; object-fit: contain; }
                .res-msg { color: var(--primary-blue); font-weight: 900; font-size: 2rem; margin-bottom: 25px; text-align: center; line-height: 1; }
                .res-stats-row { display: flex; gap: 15px; margin-bottom: 30px; width: 100%; justify-content: center; }
                .stat-box { background: white; border-radius: 25px; width: 100px; height: 100px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
                .stat-val { font-size: 1.8rem; font-weight: 900; margin-bottom: 2px; }
                .stat-lab { font-size: 0.65rem; font-weight: 900; color: #88a; text-transform: uppercase; letter-spacing: 0.5px; }
                .res-actions { display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 340px; }
                .btn-res { height: 55px; border-radius: 30px; display: flex; align-items: center; justify-content: center; gap: 15px; font-weight: 900; font-size: 1.1rem; text-decoration: none; cursor: pointer; transition: 0.2s; border: none; }
                .btn-redo { background: var(--primary-blue); color: white; box-shadow: 0 6px 0 var(--primary-dark); }
                .btn-redo:active { transform: translateY(3px); box-shadow: 0 3px 0 var(--primary-dark); }
                .btn-outline { background: white; color: var(--primary-blue); border: 3px solid var(--primary-blue); }
                .btn-exit { background: #e2e8f0; color: #64748b; }
            </style>
            <div class="res-container">
                <img src="${JOGO_CONFIG.caminhoImg}${rel.img}" class="res-trophy">
                <h1 class="res-msg">${rel.titulo}</h1>
                <div class="res-stats-row">
                    <div class="stat-box"><span class="stat-val" style="color: #7ed321;">${acertos}</span><span class="stat-lab">Certos</span></div>
                    <div class="stat-box"><span class="stat-val" style="color: #ff5e5e;">${erros}</span><span class="stat-lab">Errados</span></div>
                    <div class="stat-box"><span class="stat-val" style="color: #ff9f43;">${ajudasUtilizadas}</span><span class="stat-lab">Ajudas</span></div>
                </div>
                <div class="res-actions">
                    <button class="btn-res btn-redo" onclick="location.reload()"><i class="fas fa-redo"></i> JOGAR DE NOVO</button>
                    <button class="btn-res btn-outline" onclick="openRDMenu()"><i class="fas fa-chart-line"></i> OUTRO NÍVEL</button>
                    <a href="${JOGO_CONFIG.linkVoltar}" class="btn-res btn-exit"><i class="fas fa-sign-out-alt"></i> SAIR</a>
                </div>
            </div>
        </div>
    `;
}

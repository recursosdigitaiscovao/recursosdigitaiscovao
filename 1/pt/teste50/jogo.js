let acertos = 0;
let erros = 0;
let ajudasUtilizadas = 0;
let categoriaAtual = "fisica";
let jogoAtivo = false;
let ajudaDisponivel = true;

const somAcerto = new Audio(JOGO_CONFIG.sons.acerto);
const somErro = new Audio(JOGO_CONFIG.sons.erro);
const somVitoria = new Audio(JOGO_CONFIG.sons.vitoria);

// === 1. INICIALIZAÇÃO E TUTORIAL ===
window.startLogic = function() {
    const primeiraCat = Object.keys(JOGO_CATEGORIAS)[0];
    if (!categoriaAtual) categoriaAtual = primeiraCat;
    
    document.getElementById('intro-instr').innerText = JOGO_CATEGORIAS[categoriaAtual].descricao;
    
    // CONFIGURAÇÃO DA BARRA DE STATUS: Trocar Timer pela Lâmpada de Ajuda
    const timerBadge = document.querySelector('.badge-timer');
    if (timerBadge) {
        timerBadge.innerHTML = `<img src="${JOGO_CONFIG.caminhoImg}lampada.png" style="height:30px; width:30px; cursor:pointer;" onclick="usarAjuda()">`;
        timerBadge.style.background = "transparent"; timerBadge.style.padding = "0";
    }

    // Animação de introdução
    const container = document.getElementById('intro-animation-container');
    container.innerHTML = `
        <div style="font-size: 80px; animation: bounce 2s infinite;">🧪</div>
        <div style="font-weight: 900; color: var(--primary-blue); font-size: 1.2rem; margin-top: 10px; text-transform: uppercase;">Laboratório de Experiências</div>
    `;
};

window.gerarIntroJogo = function() {
    return JOGO_CATEGORIAS[categoriaAtual].descricao;
};

window.selecionarCategoria = function(key) {
    categoriaAtual = key;
    if(document.getElementById('intro-instr')) 
        document.getElementById('intro-instr').innerText = JOGO_CATEGORIAS[key].descricao;
};

// === 2. LÓGICA DO JOGO ===
window.initGame = function() {
    acertos = 0; erros = 0; ajudasUtilizadas = 0; jogoAtivo = true;
    document.getElementById('hits-val').innerText = "0";
    document.getElementById('miss-val').innerText = "0";
    renderizarExperiencias();
};

function renderizarExperiencias() {
    const container = document.getElementById('game-main-content');
    const catData = JOGO_CATEGORIAS[categoriaAtual];
    document.getElementById('round-val').innerText = `Desafio`;

    let html = `
        <style>
            .lab-outer { width: 100%; height: 100%; display: flex; flex-direction: column; padding: 10px; box-sizing: border-box; }
            .exp-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding-right: 5px; }
            .exp-card { background: white; border-radius: 20px; padding: 15px; display: flex; align-items: center; gap: 15px; border: 2px solid #f0f0f0; box-shadow: 0 4px 10px rgba(0,0,0,0.02); }
            .exp-text { font-size: 1.1rem; font-weight: 800; color: #5d7082; flex: 1; line-height: 1.4; }
            .exp-select { background: #f8fafc; border: 2.5px solid var(--primary-blue); border-radius: 10px; padding: 5px 10px; font-weight: 900; color: var(--primary-blue); cursor: pointer; outline: none; }
            .check-btn-wrap { padding-top: 15px; display: flex; justify-content: center; }
            .btn-verify { background: var(--primary-blue); color: white; padding: 16px 40px; border-radius: 25px; font-weight: 900; border: none; cursor: pointer; box-shadow: 0 6px 0 var(--primary-dark); font-size: 1.1rem; text-transform: uppercase; }
            .btn-verify:active { transform: translateY(3px); box-shadow: 0 3px 0 var(--primary-dark); }
            .mark { font-size: 24px; min-width: 35px; text-align: center; }
        </style>
        <div class="lab-outer">
            <div class="exp-list">
    `;

    catData.itens.forEach(item => {
        const partes = item.texto.split('[[L]]');
        html += `
            <div class="exp-card" id="card-${item.id}">
                <div style="font-size: 35px;">${item.icone}</div>
                <div class="exp-text">
                    ${partes[0]}
                    <select class="exp-select" id="sel-${item.id}">
                        <option value="">...</option>
                        ${item.opcoes.map(opt => `<option value="${opt}">${opt}</option>`).join('')}
                    </select>
                    ${partes[1]}
                </div>
                <div class="mark" id="mark-${item.id}">❓</div>
            </div>
        `;
    });

    html += `
            </div>
            <div class="check-btn-wrap">
                <button class="btn-verify" onclick="validarLaboratorio()">Verificar Tudo ✔️</button>
            </div>
        </div>
    `;
    container.innerHTML = html;
}

window.validarLaboratorio = function() {
    if (!jogoAtivo) return;
    const catData = JOGO_CATEGORIAS[categoriaAtual];
    let errosNestaTentativa = 0;
    let acertosNestaTentativa = 0;

    catData.itens.forEach(item => {
        const select = document.getElementById(`sel-${item.id}`);
        const mark = document.getElementById(`mark-${item.id}`);
        const card = document.getElementById(`card-${item.id}`);

        if (select.value === item.certa) {
            mark.innerText = "✅";
            card.style.borderColor = "#7ed321";
            acertosNestaTentativa++;
        } else {
            mark.innerText = "❌";
            card.style.borderColor = "#ff5e5e";
            errosNestaTentativa++;
        }
    });

    if (errosNestaTentativa === 0) {
        acertos = acertosNestaTentativa;
        somAcerto.play();
        document.getElementById('hits-val').innerText = acertos;
        setTimeout(finalizarJogo, 1200);
    } else {
        somErro.play();
        erros += errosNestaTentativa;
        document.getElementById('miss-val').innerText = erros;
    }
};

window.usarAjuda = function() {
    if (!jogoAtivo || !ajudaDisponivel) return;
    const catData = JOGO_CATEGORIAS[categoriaAtual];
    
    // Procura a primeira lacuna vazia ou errada
    for (let item of catData.itens) {
        const select = document.getElementById(`sel-${item.id}`);
        if (select.value !== item.certa) {
            ajudaDisponivel = false;
            ajudasUtilizadas++;
            select.value = item.certa;
            select.style.background = "#fff5e6";
            select.style.borderColor = "#ff9800";
            
            setTimeout(() => {
                select.style.background = "#f8fafc";
                select.style.borderColor = "var(--primary-blue)";
                ajudaDisponivel = true;
            }, 1000);
            break;
        }
    }
};

// === 3. ECRÃ DE RESULTADOS (PADRÃO REQUISITADO) ===
function finalizarJogo() {
    jogoAtivo = false;
    somVitoria.play();
    
    const totalPossivel = JOGO_CATEGORIAS[categoriaAtual].itens.length;
    const perc = Math.round((acertos / totalPossivel) * 100);
    const rel = JOGO_CONFIG.relatorios.find(r => perc >= r.min && perc <= r.max);
    
    document.getElementById('scr-game').classList.remove('active');
    const resScreen = document.getElementById('scr-result');
    resScreen.classList.add('active');
    document.getElementById('status-bar').style.display = 'none';

    resScreen.innerHTML = `
        <div class="screen-box" style="justify-content: center; padding: 20px; display: flex !important;">
            <style>
                .res-container { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; max-width: 450px; margin:auto; }
                .res-trophy { height: 120px; margin-bottom: 10px; object-fit: contain; }
                .res-msg { color: var(--primary-blue); font-weight: 900; font-size: 2.2rem; margin-bottom: 25px; text-align: center; line-height: 1; }
                .res-stats-row { display: flex; gap: 15px; margin-bottom: 30px; width: 100%; justify-content: center; }
                .stat-box { background: white; border-radius: 25px; width: 105px; height: 105px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
                .stat-val { font-size: 1.8rem; font-weight: 900; margin-bottom: 2px; }
                .stat-lab { font-size: 0.65rem; font-weight: 900; color: #88a; text-transform: uppercase; letter-spacing: 0.5px; }
                .res-actions { display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 320px; }
                .btn-res { height: 60px; border-radius: 30px; display: flex; align-items: center; justify-content: center; gap: 15px; font-weight: 900; font-size: 1.1rem; text-decoration: none; cursor: pointer; transition: 0.2s; border: none; }
                .btn-redo { background: var(--primary-blue); color: white; box-shadow: 0 6px 0 var(--primary-dark); }
                .btn-redo:active { transform: translateY(3px); box-shadow: 0 3px 0 var(--primary-dark); }
                .btn-outline { background: white; color: var(--primary-blue); border: 3px solid var(--primary-blue); }
                .btn-exit { background: #e2e8f0; color: #64748b; }
            </style>
            <div class="res-container">
                <img src="${JOGO_CONFIG.caminhoImg}${rel.img}" class="res-trophy">
                <h1 class="res-msg">${rel.titulo}</h1>
                
                <div class="res-stats-row">
                    <div class="stat-box">
                        <span class="stat-val" style="color: #7ed321;">${acertos}</span>
                        <span class="stat-lab">Certos</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-val" style="color: #ff5e5e;">${erros}</span>
                        <span class="stat-lab">Errados</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-val" style="color: #ff9f43;">${ajudasUtilizadas}</span>
                        <span class="stat-lab">Ajudas</span>
                    </div>
                </div>

                <div class="res-actions">
                    <button class="btn-res btn-redo" onclick="location.reload()">
                        <i class="fas fa-redo"></i> JOGAR DE NOVO
                    </button>
                    <button class="btn-res btn-outline" onclick="openRDMenu()">
                        <i class="fas fa-chart-line"></i> OUTRO NÍVEL
                    </button>
                    <a href="${JOGO_CONFIG.linkVoltar}" class="btn-res btn-exit">
                        <i class="fas fa-sign-out-alt"></i> SAIR
                    </a>
                </div>
            </div>
        </div>
    `;
}

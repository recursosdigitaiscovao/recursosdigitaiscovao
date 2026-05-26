let acertos = 0;
let erros = 0;
let rondaAtual = 0;
let categoriaAtual = "fisica";
let jogoAtivo = false;

const somAcerto = new Audio(JOGO_CONFIG.sons.acerto);
const somErro = new Audio(JOGO_CONFIG.sons.erro);
const somVitoria = new Audio(JOGO_CONFIG.sons.vitoria);

// === 1. INICIALIZAÇÃO E TUTORIAL ===
window.startLogic = function() {
    const primeiraCat = Object.keys(JOGO_CATEGORIAS)[0];
    if (!categoriaAtual) categoriaAtual = primeiraCat;
    
    document.getElementById('intro-instr').innerText = JOGO_CATEGORIAS[categoriaAtual].descricao;
    
    // Animação de introdução (Cientista)
    const container = document.getElementById('intro-animation-container');
    container.innerHTML = `
        <div style="font-size: 80px; animation: bounce 2s infinite;">🧪</div>
        <div style="font-weight: 900; color: var(--primary-blue); font-size: 1.2rem; margin-top: 10px;">LABORATÓRIO CIENTÍFICO</div>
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
    acertos = 0;
    erros = 0;
    rondaAtual = 0;
    jogoAtivo = true;
    
    document.getElementById('hits-val').innerText = "0";
    document.getElementById('miss-val').innerText = "0";
    
    renderizarExperiencias();
};

function renderizarExperiencias() {
    const container = document.getElementById('game-main-content');
    const catData = JOGO_CATEGORIAS[categoriaAtual];
    
    document.getElementById('round-val').innerText = `Fase Única`;

    let html = `
        <style>
            .lab-container { width: 100%; height: 100%; display: flex; flex-direction: column; gap: 10px; padding: 10px; box-sizing: border-box; overflow-y: auto; }
            .exp-card { background: white; border-radius: 15px; padding: 12px; display: flex; align-items: center; gap: 15px; border: 2px solid #eee; box-shadow: 0 4px 8px rgba(0,0,0,0.03); transition: 0.3s; }
            .exp-text { font-size: 1rem; font-weight: 800; color: #555; flex: 1; line-height: 1.4; }
            .exp-select { background: #f8fafc; border: 2px solid var(--primary-blue); border-radius: 8px; padding: 4px 8px; font-weight: 900; color: var(--primary-blue); cursor: pointer; outline: none; }
            .check-btn { background: var(--primary-blue); color: white; padding: 15px; border-radius: 20px; font-weight: 900; border: none; cursor: pointer; box-shadow: 0 5px 0 var(--primary-dark); width: 100%; max-width: 300px; margin: 10px auto; }
            .check-btn:active { transform: translateY(3px); box-shadow: none; }
            .result-mark { font-size: 20px; min-width: 30px; text-align: center; }
        </style>
        <div class="lab-container">
            <h3 style="text-align:center; font-weight:900; color:var(--primary-blue); margin-bottom:10px;">${catData.nome}</h3>
    `;

    catData.itens.forEach(item => {
        const partes = item.texto.split('[[L]]');
        html += `
            <div class="exp-card" id="card-${item.id}">
                <div style="font-size: 30px;">${item.icone}</div>
                <div class="exp-text">
                    ${partes[0]}
                    <select class="exp-select" id="sel-${item.id}">
                        <option value="">...</option>
                        ${item.opcoes.map(opt => `<option value="${opt}">${opt}</option>`).join('')}
                    </select>
                    ${partes[1]}
                </div>
                <div class="result-mark" id="mark-${item.id}">❓</div>
            </div>
        `;
    });

    html += `
            <button class="check-btn" onclick="validarLaboratorio()">VERIFICAR RESULTADOS</button>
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
        erros = 0; // Se acertou tudo, ignoramos erros de tentativas falhadas no placar final
        somAcerto.play();
        document.getElementById('hits-val').innerText = acertos;
        setTimeout(finalizarJogo, 1000);
    } else {
        somErro.play();
        erros += errosNestaTentativa;
        document.getElementById('miss-val').innerText = erros;
        alert("Algumas conclusões estão erradas. Tenta corrigir!");
    }
};

// === 3. FINALIZAÇÃO E RESULTADOS ===
function finalizarJogo() {
    jogoAtivo = false;
    somVitoria.play();
    
    const totalItens = JOGO_CATEGORIAS[categoriaAtual].itens.length;
    const perc = Math.round((acertos / totalItens) * 100);
    const rel = JOGO_CONFIG.relatorios.find(r => perc >= r.min && perc <= r.max);
    
    document.getElementById('scr-game').classList.remove('active');
    const resScreen = document.getElementById('scr-result');
    resScreen.classList.add('active');
    document.getElementById('status-bar').style.display = 'none';

    resScreen.innerHTML = `
        <div class="screen-box" style="justify-content: center; padding: 20px;">
            <style>
                .res-card { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; max-width: 450px; }
                .res-stats-row { display: flex; gap: 15px; margin-bottom: 30px; width: 100%; justify-content: center; }
                .stat-box { background: white; border-radius: 25px; width: 100px; height: 100px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
            </style>
            <div class="res-card">
                <div style="font-size: 80px; margin-bottom: 10px;">${perc > 70 ? '🏆' : '💪'}</div>
                <h1 style="color:var(--primary-blue); font-weight:900; font-size:2.2rem; margin-bottom:25px; text-align:center;">${rel.titulo}</h1>
                
                <div class="res-stats-row">
                    <div class="stat-box"><span style="font-size:1.8rem; font-weight:900; color:#7ed321;">${acertos}</span><span style="font-size:0.65rem; font-weight:900; color:#88a; text-transform:uppercase;">Certos</span></div>
                    <div class="stat-box"><span style="font-size:1.8rem; font-weight:900; color:#ff5e5e;">${erros}</span><span style="font-size:0.65rem; font-weight:900; color:#88a; text-transform:uppercase;">Erros</span></div>
                </div>

                <button class="btn-jogar-stretch" style="height:60px; border-radius:30px; font-size:1.2rem; width:100%;" onclick="location.reload()">JOGAR DE NOVO</button>
            </div>
        </div>
    `;
}

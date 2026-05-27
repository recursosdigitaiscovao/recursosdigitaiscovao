const JOGO_CATEGORIAS = {
    nivel1: {
        nome: "Prática no Tanque",
        descricao: "Arrasta os objetos para o sítio certo: à superfície se flutuam, ou ao fundo se afundam!",
        imgCapa: "comida/maca.png",
        tipo: "drag",
        itens: [
            { nome: "Rolha de Cortiça", icone: "🪵", certa: "flutua" },
            { nome: "Pedra", icone: "🪨", certa: "afunda" },
            { nome: "Chave", icone: "🔑", certa: "afunda" },
            { nome: "Barco de Papel", icone: "⛵", certa: "flutua" },
            { nome: "Âncora", icone: "⚓", certa: "afunda" },
            { nome: "Folha Seca", icone: "🍂", certa: "flutua" },
            { nome: "Moeda", icone: "🪙", certa: "afunda" },
            { nome: "Balão", icone: "🎈", certa: "flutua" },
            { nome: "Prego", icone: "🔩", certa: "afunda" },
            { nome: "Pena", icone: "🪶", certa: "flutua" },
            { nome: "Tijolo", icone: "🧱", certa: "afunda" },
            { nome: "Lápis", icone: "✏️", certa: "flutua" },
            { nome: "Clipe", icone: "📎", certa: "afunda" },
            { nome: "Bola de Ténis", icone: "🎾", certa: "flutua" },
            { nome: "Martelo", icone: "🔨", certa: "afunda" },
            { nome: "Esponja", icone: "🧽", certa: "flutua" },
            { nome: "Pilha", icone: "🔋", certa: "afunda" },
            { nome: "Maçã", icone: "🍎", certa: "flutua" },
            { nome: "Parafuso", icone: "🔩", certa: "afunda" },
            { nome: "Sabonete", icone: "🧼", certa: "afunda" },
            { nome: "Cubo de Gelo", icone: "🧊", certa: "flutua" },
            { nome: "Pau de Madeira", icone: "🥢", certa: "flutua" },
            { nome: "Tesoura", icone: "✂️", certa: "afunda" },
            { nome: "Pente plástico", icone: "🪮", certa: "flutua" },
            { nome: "Canoa", icone: "🚣", certa: "flutua" },
            { nome: "Colher Metal", icone: "🥄", certa: "afunda" },
            { nome: "Garrafa vazia", icone: "🍼", certa: "flutua" },
            { nome: "Tampinha", icone: "🧴", certa: "flutua" },
            { nome: "Berlindes", icone: "🔮", certa: "afunda" },
            { nome: "Pneu", icone: "🛞", certa: "afunda" }
        ]
    },
    nivel2: {
        nome: "Conclusões do Laboratório",
        descricao: "Completa as conclusões sobre a flutuação dos materiais!",
        imgCapa: "fisica.png",
        tipo: "select",
        itens: [
            { texto: "A cortiça [[L]] porque é muito [[L]].", opcoes: [["flutua", "afunda"], ["leve", "pesada"]], certa: ["flutua", "leve"] },
            { texto: "O metal na água [[L]] porque é [[L]].", opcoes: [["flutua", "afunda"], ["leve", "pesado"]], certa: ["afunda", "pesado"] },
            { texto: "A madeira costuma [[L]] na água [[L]].", opcoes: [["flutuar", "afundar"], ["parada", "doce"]], certa: ["flutuar", "parada"] },
            { texto: "O ferro é um material que [[L]] na [[L]].", opcoes: [["flutua", "afunda"], ["água", "nuvem"]], certa: ["afunda", "água"] },
            { texto: "Uma pedra na água [[L]] até ao [[L]].", opcoes: [["sobe", "afunda"], ["fundo", "telhado"]], certa: ["afunda", "fundo"] },
            { texto: "O plástico oco costuma [[L]] na [[L]].", opcoes: [["flutuar", "afundar"], ["superfície", "estrada"]], certa: ["flutuar", "superfície"] },
            { texto: "Um prego de ferro [[L]] porque é [[L]].", opcoes: [["flutua", "afunda"], ["pesado", "leve"]], certa: ["afunda", "pesado"] },
            { texto: "O barco de papel [[L]] enquanto estiver [[L]].", opcoes: [["flutua", "afunda"], ["seco", "molhado"]], certa: ["flutua", "seco"] },
            { texto: "Uma pena de ave [[L]] porque é muito [[L]].", opcoes: [["flutua", "afunda"], ["leve", "pesada"]], certa: ["flutua", "leve"] },
            { texto: "A moeda de metal [[L]] rapidamente no [[L]].", opcoes: [["flutua", "afunda"], ["tanque", "céu"]], certa: ["afunda", "tanque"] },
            // ... (Podes adicionar mais até completar as 30 seguindo este padrão)
        ]
    }
};

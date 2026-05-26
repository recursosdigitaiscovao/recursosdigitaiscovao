// === DEFINIÇÃO DAS CATEGORIAS E EXPERIÊNCIAS ===
const JOGO_CATEGORIAS = {
    "fisica": {
        nome: "Física",
        imgCapa: "fisica.png",
        descricao: "Completa as conclusões sobre magnetismo e flutuação!",
        itens: [
            { id: 1, icone: "🪵", texto: "A rolha de cortiça na água [[L]] porque é leve.", opcoes: ["flutua", "afunda"], certa: "flutua" },
            { id: 2, icone: "🪨", texto: "A pedra de basalto na água [[L]] porque é pesada.", opcoes: ["flutua", "afunda"], certa: "afunda" },
            { id: 3, icone: "🧲", texto: "O clipe de metal [[L]] pelo íman.", opcoes: ["é atraído", "não é atraído"], certa: "é atraído" },
            { id: 4, icone: "✏️", texto: "O lápis de madeira [[L]] pelo íman.", opcoes: ["é atraído", "não é atraído"], certa: "não é atraído" }
        ]
    },
    "quimica": {
        nome: "Matéria",
        imgCapa: "quimica.png",
        descricao: "Vamos descobrir o que acontece com a água e a luz!",
        itens: [
            { id: 5, icone: "🧂", texto: "O açúcar na água [[L]] (é solúvel).", opcoes: ["dissolve-se", "não se dissolve"], certa: "dissolve-se" },
            { id: 6, icone: "🏖️", texto: "A areia na água [[L]] (é insolúvel).", opcoes: ["dissolve-se", "não se dissolve"], certa: "não se dissolve" },
            { id: 7, icone: "👓", texto: "O vidro é [[L]] e deixa passar a luz.", opcoes: ["transparente", "opaco"], certa: "transparente" },
            { id: 8, icone: "📁", texto: "A cartolina é [[L]] e não deixa passar a luz.", opcoes: ["transparente", "opaco"], certa: "opaco" }
        ]
    }
};

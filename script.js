// Função principal do Agente Fitness IA
document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.getElementById("startBtn");
  const userProfile = document.getElementById("userProfile");
  const planOutput = document.getElementById("planOutput");

  startBtn.addEventListener("click", () => {
    const input = userProfile.value.trim();

    if (input === "") {
      planOutput.innerHTML = "⚠️ Por favor, descreva seu perfil e objetivo antes de gerar o plano.";
      return;
    }

    // Simulação de IA gerando plano
    planOutput.innerHTML = "⏳ Analisando seu perfil e gerando plano personalizado...";
    startBtn.disabled = true;

    setTimeout(() => {
      const plan = gerarPlanoFitness(input);
      planOutput.innerHTML = plan;
      startBtn.disabled = false;
    }, 1500); // Reduzi o tempo de espera
  });
});

// --- NOVA LÓGICA DE GERAÇÃO DE PLANO ---

// 1. Funções de detecção (o "cérebro" que lê o input)
function detectarObjetivo(texto) {
  texto = texto.toLowerCase();
  if (texto.includes("massa") || texto.includes("hipertrofia") || texto.includes("ganhar peso")) {
    return "massa";
  } else if (texto.includes("emagrecer") || texto.includes("perder peso") || texto.includes("queimar gordura")) {
    return "emagrecer";
  } else {
    return "geral"; // Um plano padrão
  }
}

function detectarFrequencia(texto) {
  texto = texto.toLowerCase();
  if (texto.includes("5") || texto.includes("cinco")) {
    return 5;
  } else if (texto.includes("4") || texto.includes("quatro")) {
    return 4;
  } else if (texto.includes("3") || texto.includes("três")) {
    return 3;
  } else {
    // Se não especificar, define um padrão
    return 3;
  }
}

// 2. Nosso "Banco de Dados" de Planos (AGORA COM PLANOS DE 4 DIAS)
const planosDatabase = {
  "emagrecer": {
    3: {
      meta: "Combine treinos aeróbicos e alimentação com déficit calórico controlado.",
      dias: [
        "<b>Dia 1:</b> Treino Full-Body (foco em compostos) + 25 min HIIT",
        "<b>Dia 2:</b> Descanso",
        "<b>Dia 3:</b> Treino Full-Body (foco em compostos) + 30 min Cardio moderado",
        "<b>Dia 4:</b> Descanso",
        "<b>Dia 5:</b> Treino Full-Body (foco em compostos) + 25 min HIIT",
        "<b>Dia 6:</b> Descanso",
        "<b>Dia 7:</b> Descanso Ativo (Caminhada leve)",
      ]
    },
    4: { // <-- PLANO DE 4 DIAS ADICIONADO
      meta: "Foco em 4 dias de treino com alta intensidade e déficit calórico.",
      dias: [
        "<b>Dia 1:</b> Treino de Força (Full-Body A) + 20 min HIIT",
        "<b>Dia 2:</b> Treino de Força (Full-Body B) + 20 min HIIT",
        "<b>Dia 3:</b> Descanso",
        "<b>Dia 4:</b> Treino de Força (Full-Body A) + 30 min Cardio moderado",
        "<b>Dia 5:</b> Treino de Força (Full-Body B) + 30 min Cardio moderado",
        "<b>Dia 6:</b> Descanso",
        "<b>Dia 7:</b> Descanso Ativo (Caminhada leve)",
      ]
    },
    5: {
      meta: "Combine treinos aeróbicos e alimentação com déficit calórico controlado.",
      dias: [
        "<b>Dia 1:</b> Treino de Força (Peito e Tríceps) + 20 min HIIT",
        "<b>Dia 2:</b> Treino de Força (Costas e Bíceps) + 20 min Cardio moderado",
        "<b>Dia 3:</b> Treino de Força (Pernas e Ombros)",
        "<b>Dia 4:</b> Descanso (Alongamentos)",
        "<b>Dia 5:</b> Treino Full-Body + 30 min Cardio moderado",
        "<b>Dia 6:</b> Treino HIIT (30 min) + Core",
        "<b>Dia 7:</b> Descanso Total",
      ]
    }
  },
  "massa": {
    3: {
      meta: "Foque em treinos de resistência e alimentação com superávit calórico.",
      dias: [
        "<b>Dia 1:</b> Treino Full-Body (Foco: Agachamento, Supino, Remada)",
        "<b>Dia 2:</b> Descanso",
        "<b>Dia 3:</b> Treino Full-Body (Foco: Levantamento Terra, Militar, Puxada)",
        "<b>Dia 4:</b> Descanso",
        "<b>Dia 5:</b> Treino Full-Body (Foco: Variações e acessórios)",
        "<b>Dia 6:</b> Descanso",
        "<b>Dia 7:</b> Descanso",
      ]
    },
    4: { // <-- PLANO DE 4 DIAS ADICIONADO
      meta: "Foco em 4 dias de treino com sobrecarga progressiva e superávit calórico.",
      dias: [
        "<b>Dia 1 (Upper):</b> Treino de Superiores (Peito, Costas, Ombros, Braços)",
        "<b>Dia 2 (Lower):</b> Treino de Inferiores (Pernas e Panturrilhas)",
        "<b>Dia 3:</b> Descanso",
        "<b>Dia 4 (Upper):</b> Treino de Superiores (Foco em força/progressão)",
        "<b>Dia 5 (Lower):</b> Treino de Inferiores (Foco em volume/hipertrofia)",
        "<b>Dia 6:</b> Descanso",
        "<b>Dia 7:</b> Descanso",
      ]
    },
    5: {
      meta: "Foque em treinos de resistência e alimentação com superávit calórico.",
      dias: [
        "<b>Dia 1 (Push):</b> Peito, Ombros, Tríceps",
        "<b>Dia 2 (Pull):</b> Costas, Bíceps, Antebraço",
        "<b>Dia 3 (Legs):</b> Pernas completas e Panturrilhas",
        "<b>Dia 4:</b> Descanso",
        "<b>Dia 5 (Push):</b> Peito, Ombros, Tríceps (Foco em volume)",
        "<b>Dia 6 (Pull):</b> Costas, Bíceps (Foco em volume)",
        "<b>Dia 7:</b> Descanso",
      ]
    }
  },
  "geral": {
    3: {
      meta: "Mantenha uma rotina equilibrada entre força, cardio e alimentação saudável.",
      dias: [
        "<b>Dia 1:</b> Treino Full-Body A",
        "<b>Dia 2:</b> Descanso ou Cardio leve",
        "<b>Dia 3:</b> Treino Full-Body B",
        "<b>Dia 4:</b> Descanso",
        "<b>Dia 5:</b> Treino Full-Body C",
        "<b>Dia 6:</b> Descanso",
        "<b>Dia 7:</b> Descanso",
      ]
    }
  }
};

// 3. A Nova Função Geradora (COM LÓGICA DE FALLBACK CORRIGIDA)
function gerarPlanoFitness(input) {
  const objetivo = detectarObjetivo(input);
  const frequenciaDetectada = detectarFrequencia(input); // Ex: 4
  let frequenciaFinal = frequenciaDetectada; // Frequência do plano que será exibido

  // Tenta encontrar o plano exato (ex: planosDatabase['emagrecer'][4])
  let planoEscolhido = planosDatabase[objetivo] ? planosDatabase[objetivo][frequenciaDetectada] : null;

  // Se NÃO achar o plano exato (ex: usuário pede "geral 5x", e só temos "geral 3x")
  if (!planoEscolhido) {
    // Tenta pegar o de 3 dias DO OBJETIVO (ex: "emagrecer 2x" -> pega "emagrecer 3x")
    if (planosDatabase[objetivo] && planosDatabase[objetivo][3]) {
      planoEscolhido = planosDatabase[objetivo][3];
      frequenciaFinal = 3;
    } 
    // Se não, pega o padrão GERAL 3x
    else {
      planoEscolhido = planosDatabase["geral"][3];
      frequenciaFinal = 3;
    }
  }

  // --- Monta o HTML do Plano ---
  let planoHTML = `
    <strong>🏋️ Seu Plano Personalizado (${objetivo} - ${frequenciaFinal}x por semana):</strong><br><br>
    <ul>
  `;

  // Adiciona os dias do plano dinamicamente
  planoEscolhido.dias.forEach(dia => {
    planoHTML += `<li>${dia}</li>`;
  });

  planoHTML += `
    </ul>
    <br>
    <strong>🎯 Meta recomendada:</strong><br>
    ${planoEscolhido.meta}<br><br>
    <em>💡 Lembre-se: constância é mais importante que intensidade!</em>
  `;

  return planoHTML;
}
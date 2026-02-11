// =====================
// 基本定義
// =====================
const FUNCTIONS = ["Ni", "Ne", "Fi", "Fe", "Si", "Se", "Ti", "Te"];

const MBTI_BY_DOM_AUX = {
    "Ni-Fe": "INFJ",
    "Ni-Te": "INTJ",
    "Ne-Fi": "ENFP",
    "Ne-Ti": "ENTP",
    "Si-Fe": "ISFJ",
    "Si-Te": "ISTJ",
    "Se-Fi": "ESFP",
    "Se-Ti": "ESTP",
    "Fi-Ne": "INFP",
    "Fi-Se": "ISFP",
    "Fe-Ni": "ENFJ",
    "Fe-Si": "ESFJ",
    "Ti-Ne": "INTP",
    "Ti-Se": "ISTP",
    "Te-Ni": "ENTJ",
    "Te-Si": "ESTJ"
};

// =====================
// ユーティリティ
// =====================
function getFunctionInfo(func) {
    return { type: func[0], attitude: func[1] };
}

function oppositeType(type) {
    return { N: "S", S: "N", T: "F", F: "T" }[type];
}

function oppositeAttitude(att) {
    return att === "i" ? "e" : "i";
}

function getInferior(dom) {
    const i = getFunctionInfo(dom);
    return oppositeType(i.type) + oppositeAttitude(i.attitude);
}

function getTertiary(aux) {
    const i = getFunctionInfo(aux);
    // 補助(aux)の反対のタイプ（S/N, T/F）かつ、反対の態度（e/i）にする
    return oppositeType(i.type) + oppositeAttitude(i.attitude);
}

function getAuxCandidatesFromDom(dom) {
    const info = getFunctionInfo(dom);
    return FUNCTIONS.filter(f => {
        const i = getFunctionInfo(f);
        if (i.attitude === info.attitude) return false;

        const domJudging = info.type === "T" || info.type === "F";
        const auxJudging = i.type === "T" || i.type === "F";
        return domJudging !== auxJudging;
    });
}

function getMbtiFromDomAux(dom, aux) {
    return MBTI_BY_DOM_AUX[`${dom}-${aux}`] || null;
}

// =====================
// 状態
// =====================
const state = {
    dom: null,
    aux: null
};

// =====================
// DOM取得
// =====================
const functionButtons = document.querySelectorAll(".function-btn");
const domValue = document.getElementById("domValue");
const auxValue = document.getElementById("auxValue");
const terValue = document.getElementById("terValue");
const infValue = document.getElementById("infValue");
const reverseMbti = document.getElementById("reverseMbti");

// =====================
// UI操作
// =====================
function resetUI() {
    domValue.textContent = "―";
    auxValue.textContent = "―";
    terValue.textContent = "―";
    infValue.textContent = "―";
    reverseMbti.textContent = "―";

    functionButtons.forEach(btn => {
        btn.classList.remove("active", "disabled");
        btn.disabled = false;
    });
}

// =====================
// UI操作（双方向バリデーション）
// =====================
function updateUI() {
    domValue.textContent = state.dom || "―";
    auxValue.textContent = state.aux || "―";
    terValue.textContent = state.aux ? getTertiary(state.aux) : "―";
    infValue.textContent = state.dom ? getInferior(state.dom) : "―";
    reverseMbti.textContent = (state.dom && state.aux) ? (getMbtiFromDomAux(state.dom, state.aux) || "―") : "―";

    // 補助機能(②)が固定されている場合に、主機能(①)になれる候補を取得
    // 実は MBTI の構造上「①から見た②の候補」と「②から見た①の候補」は同じ集合になります
    const auxCandidates = state.dom ? getAuxCandidatesFromDom(state.dom) : [];
    const domCandidates = state.aux ? getAuxCandidatesFromDom(state.aux) : [];

    functionButtons.forEach(btn => {
        const f = btn.dataset.function;
        btn.classList.remove("active", "disabled");
        btn.disabled = false;
        btn.textContent = f; 

        if (f === state.dom) {
            btn.classList.add("active");
            btn.textContent = "① " + f;
        } else if (f === state.aux) {
            btn.classList.add("active");
            btn.textContent = "② " + f;
        } else {
            // --- 無効化の条件判断 ---
            
            // 1. ①が固定されていて、②を選ぼうとしている時
            if (state.dom && !state.aux && !auxCandidates.includes(f)) {
                btn.classList.add("disabled");
                btn.disabled = true;
            }
            // 2. ②が固定されていて、①を選ぼうとしている時
            else if (state.aux && !state.dom && !domCandidates.includes(f)) {
                btn.classList.add("disabled");
                btn.disabled = true;
            }
            // 3. 両方埋まっている時は、他のボタンはすべて無効
            else if (state.dom && state.aux) {
                btn.classList.add("disabled");
                btn.disabled = true;
            }
        }
    });
}

// =====================
// 選択処理
// =====================
function selectFunction(func) {
    // 1. すでにドミナント(①)として選ばれているボタンを押した場合
    if (state.dom === func) {
        state.dom = null;
    } 
    // 2. すでに補助(②)として選ばれているボタンを押した場合
    else if (state.aux === func) {
        state.aux = null;
    } 
    // 3. まだ選ばれていないボタンを押した場合
    else {
        if (!state.dom) {
            state.dom = func;
        } else if (!state.aux) {
            // ドミナントと衝突しない場合のみ補助に設定
            const candidates = getAuxCandidatesFromDom(state.dom);
            if (candidates.includes(func)) {
                state.aux = func;
            }
        }
    }
    updateUI();
}

function resetDom() {
    state.dom = null;
    updateUI();
}

function resetAux() {
    state.aux = null;
    updateUI();
}

// =====================
// イベント登録
// =====================
functionButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        selectFunction(btn.dataset.function);
    });
});

// 各ラベルをクリックした時に、その項目だけを消去する
document.getElementById("domLabel").addEventListener("click", resetDom);
document.getElementById("auxLabel").addEventListener("click", resetAux);
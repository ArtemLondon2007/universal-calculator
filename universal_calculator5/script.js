document.addEventListener("DOMContentLoaded", () => {
  createEngineerButtons();
  toggleKeyInput();
  openTab('engineer');
  updateAngleModeDisplay();
});

function openTab(name) {
  document.querySelectorAll(".tab-button").forEach(btn => btn.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(content => content.classList.remove("active"));
  
  document.querySelector(`[onclick="openTab('${name}')"]`).classList.add("active");
  document.getElementById(name).classList.add("active");
}

// ========================
// ИНЖЕНЕРНЫЙ КАЛЬКУЛЯТОР
// ========================
const memory = { value: 0 };
let angleMode = 'deg';
let lastResult = 0;
let engineerExpression = "";

const constants = {
  "π": Math.PI, "e": Math.E, "φ": 1.6180339887,
  "c": 299792458, "g": 9.80665, "G": 6.67430e-11, 
  "R": 8.314462618, "h": 6.62607015e-34, "k": 1.380649e-23
};

function createEngineerButtons() {
  const btns = [
    "sin", "cos", "tan", "cot", "C",
    "7", "8", "9", "/", "×",
    "4", "5", "6", "-", "←",
    "1", "2", "3", "+", "(",
    "0", ".", "±", "=", ")",
    "log", "ln", "sinh", "cosh", "MR",
    "x²", "xʸ", "n√", "!", "MC"
  ];

  const container = document.getElementById("engineer-buttons");
  container.innerHTML = "";
  
  btns.forEach(text => {
    const btn = document.createElement("button");
    const value = text === "←" ? "←" : text;
    btn.onclick = () => engineerInput(value);
    btn.dataset.value = value;
    
    if (text === "×") {
      btn.innerHTML = "×";
    } else if (text === "←") {
      btn.innerHTML = "⌫";
      btn.title = "Удалить символ";
      btn.dataset.func = "op";
    } else if (["sin","cos","tan","cot","log","ln","sinh","cosh","x²","xʸ","n√","!"].includes(text)) {
      btn.dataset.func = "func";
      btn.textContent = text;
    } else if (constants[text]) {
      btn.dataset.func = "const";
      btn.textContent = text;
    } else {
      btn.textContent = text;
    }
    
    container.appendChild(btn);
  });
  
  updateMemoryDisplay();
  updateAngleModeDisplay();
}

function updateMemoryDisplay() {
  document.getElementById("memory-display").textContent = `M: ${memory.value.toPrecision(8)}`;
}

function updateAngleModeDisplay() {
  const memDisplay = document.getElementById("memory-display");
  memDisplay.innerHTML = `M: ${memory.value.toPrecision(8)} <span style="color:#007bff">| ${angleMode === 'deg' ? '°' : 'rad'}</span>`;
}

function engineerInput(value) {
  const display = document.getElementById("engineer-display");

  switch(value) {
    case "C":
      engineerExpression = "";
      display.textContent = "0";
      break;
      
    case "←":
      engineerExpression = engineerExpression.slice(0, -1);
      display.textContent = engineerExpression || "0";
      break;
      
    case "=":
      try {
        lastResult = evaluateExpression(engineerExpression);
        display.textContent = formatResult(lastResult);
        engineerExpression = lastResult.toString();
      } catch (e) {
        display.textContent = "Ошибка";
        engineerExpression = "";
      }
      break;
      
    case "±":
      if (engineerExpression && !isNaN(engineerExpression)) {
        engineerExpression = (-parseFloat(engineerExpression)).toString();
        display.textContent = engineerExpression;
      }
      break;
      
    case "MR":
      engineerExpression += memory.value;
      display.textContent = engineerExpression;
      break;
      
    case "MC":
      memory.value = 0;
      updateMemoryDisplay();
      break;
      
    case "M+":
    case "M-":
      try {
        const current = evaluateExpression(engineerExpression || lastResult.toString());
        memory.value += value === "M+" ? current : -current;
        updateMemoryDisplay();
      } catch {}
      break;
      
    case "x²":
      engineerExpression += "**2";
      display.textContent = engineerExpression;
      break;
      
    case "xʸ":
      engineerExpression += "**";
      display.textContent = engineerExpression;
      break;
      
    case "n√":
      engineerExpression += "root(";
      display.textContent = engineerExpression;
      break;
      
    case "!":
      engineerExpression += "fact(";
      display.textContent = engineerExpression;
      break;
      
    default:
      if (constants[value]) {
        engineerExpression += value;
      } else {
        engineerExpression += value;
      }
      display.textContent = engineerExpression;
      break;
  }
}

function formatResult(num) {
  if (Number.isInteger(num)) return num.toString();
  if (Math.abs(num) > 1e12 || Math.abs(num) < 1e-12) return num.toExponential(6);
  return num.toPrecision(10);
}

function evaluateExpression(expr) {
  if (!expr.trim()) return 0;
  
  let tempExpr = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/\^/g, "**");

  // Константы
  Object.keys(constants).forEach(c => {
    const re = new RegExp(`\\b${c}\\b`, "g");
    tempExpr = tempExpr.replace(re, `(${constants[c]})`);
  });

  // Простые функции
  const funcMap = {
    'sin(': angleMode === 'deg' ? 'degToRad(' : '',
    'cos(': angleMode === 'deg' ? 'degToRad(' : '',
    'tan(': angleMode === 'deg' ? 'degToRad(' : '',
    'cot(': angleMode === 'deg' ? '1/Math.tan(degToRad(' : '1/Math.tan(',
  };

  Object.keys(funcMap).forEach(func => {
    tempExpr = tempExpr.replace(new RegExp(func, 'g'), `Math.${func}${funcMap[func]}`);
  });

  tempExpr = tempExpr
    .replace(/log\(/g, 'Math.log10(')
    .replace(/ln\(/g, 'Math.log(')
    .replace(/sinh\(/g, 'Math.sinh(')
    .replace(/cosh\(/g, 'Math.cosh(');

  try {
    const safeEval = new Function('degToRad', `return ${tempExpr}`);
    return safeEval(degToRad);
  } catch (e) {
    throw new Error("Ошибка вычисления");
  }
}

function degToRad(deg) { 
  return deg * Math.PI / 180; 
}

// ========================
// ОСТАЛЬНЫЕ ВКЛАДКИ
// ========================
function solveEquation() {
  const input = document.getElementById("eq-input").value;
  const match = input.match(/([-+]?[\d.e+-]+)\s*x\s*\^?\s*2\s*([-+]\s*[\d.e+-]+)?\s*x?\s*([-+]\s*[\d.e+-]+)?/i);
  
  let result = "";
  if (match) {
    const a = parseFloat(match[1]) || 0;
    const b = parseFloat((match[2] || "0").replace(/\s+/g, "")) || 0;
    const c = parseFloat((match[3] || "0").replace(/\s+/g, "")) || 0;
    
    const d = b * b - 4 * a * c;
    result = `a=${a}, b=${b}, c=${c}\nD = ${d.toPrecision(8)}`;
    
    if (d > 0) {
      const x1 = (-b + Math.sqrt(d)) / (2 * a);
      const x2 = (-b - Math.sqrt(d)) / (2 * a);
      result += `\nx₁ = ${x1.toPrecision(8)}\nx₂ = ${x2.toPrecision(8)}`;
    } else if (d === 0) {
      const x = -b / (2 * a);
      result += `\nx = ${x.toPrecision(8)}`;
    } else {
      result += "\nКорней нет (D < 0)";
    }
  } else {
    result = "Формат: ax² + bx + c = 0\nПримеры:\n• 2x²+4x+2\n• x²-3x+2\n• -x²+5x-6";
  }
  document.getElementById("eq-result").textContent = result;
}

function toggleKeyInput() {
  const type = document.getElementById("code-type").value;
  document.getElementById("code-key").style.display = type === "caesar" ? "block" : "none";
  document.getElementById("code-keyword").style.display = type === "vigenere" ? "block" : "none";
}

function decode() {
  const input = document.getElementById("code-input").value;
  const type = document.getElementById("code-type").value;
  const mode = document.getElementById("decode-mode").value;
  const key = parseInt(document.getElementById("code-key").value) || 3;
  const keyword = document.getElementById("code-keyword").value;
  let output = "";

  const morseMap = {
    ".-": "А", "-...": "Б", "-.-.": "В", "-..": "Г", ".": "Д",
    "..-.": "Е", "--.": "Ё", "....": "Ж", "..": "З", ".---": "И",
    "-.-": "Й", ".-..": "К", "--": "Л", "-.": "М", "---": "Н",
    ".--.": "О", "--.-": "П", ".-.": "Р", "...": "С", "-": "Т",
    "..-": "У", "...-": "Ф", ".--": "Х", "-..-": "Ц", "-.--": "Ч",
    "--..": "Ш", "-....": "Щ", "-..-.": "Ъ", "..-..": "Ы", ".-.-": "Ь",
    "-...-": "Э", "---.": "Ю", "----": "Я", "/": " "
  };
  const morseReverse = Object.fromEntries(Object.entries(morseMap).map(([k,v]) => [v,k]));

  if (type === "morse") {
    output = mode === "decode" 
      ? input.trim().split(" ").map(code => morseMap[code] || "?").join("")
      : input.split("").map(ch => morseReverse[ch] || "?").join(" ");
  } else if (type === "caesar") {
    const shift = ((mode === "encode" ? key : -key) + 32 * 10) % 32;
    for (let ch of input) {
      if (ch >= "А" && ch <= "Я") {
        const code = ((ch.charCodeAt(0) - 1040 + shift) % 32) + 1040;
        output += String.fromCharCode(code);
      } else {
        output += ch;
      }
    }
  } else if (type === "atbash") {
    for (let ch of input) {
      let up = ch.toUpperCase();
      if (up >= "А" && up <= "Я") {
        let pos = up.charCodeAt(0) - 1040;
        output += String.fromCharCode(1040 + (31 - pos));
      } else {
        output += ch;
      }
    }
  } else if (type === "vigenere") {
    let keyIndex = 0;
    for (let ch of input) {
      if (ch >= "А" && ch <= "Я") {
        let k = keyword[keyIndex % keyword.length];
        if (k >= "А" && k <= "Я") {
          let offset = mode === "encode" 
            ? (k.charCodeAt(0) - 1040) 
            : -(k.charCodeAt(0) - 1040);
          let newCode = ((ch.charCodeAt(0) - 1040 + offset + 32) % 32) + 1040;
          output += String.fromCharCode(newCode);
          keyIndex++;
        } else {
          output += ch;
        }
      } else {
        output += ch;
      }
    }
  } else if (type === "base64") {
    try {
      output = mode === "encode" 
        ? btoa(unescape(encodeURIComponent(input)))
        : decodeURIComponent(escape(atob(input)));
    } catch(e) {
      output = "Ошибка Base64";
    }
  }

  document.getElementById("decode-result").textContent = output;
}

function calculateHealth() {
  const age = parseInt(document.getElementById("age").value) || 30;
  const height = parseInt(document.getElementById("height").value) || 170;
  const weight = parseFloat(document.getElementById("weight").value) || 70;
  const gender = document.getElementById("gender").value;
  const fat = parseFloat(document.getElementById("fat").value) || 0;
  const activity = parseFloat(document.getElementById("activity").value);
  const goal = document.getElementById("goal").value;

  let bmr;
  if (fat > 0) {
    const lbm = weight * (1 - fat / 100);
    bmr = 370 + 21.6 * lbm;
  } else {
    bmr = gender === "male" 
      ? 10 * weight + 6.25 * height - 5 * age + 5 
      : 10 * weight + 6.25 * height - 5 * age - 161;
  }

  let calories = bmr * activity;
  if (goal === "loss") calories *= 0.85;
  else if (goal === "gain") calories *= 1.15;

  const protein = weight * 2;
  const fatGr = weight * 1;
  const carbs = (calories - protein * 4 - fatGr * 9) / 4;

  document.getElementById("health-result").innerHTML = 
    `BMR: ${Math.round(bmr)} ккал<br>
    Калории: ${Math.round(calories)} ккал<br>
    Белки: ${Math.round(protein)} г<br>
    Жиры: ${Math.round(fatGr)} г<br>
    Углеводы: ${Math.round(carbs)} г<br><br>
    <small>ИМТ: ${(weight/(height/100)**2).toFixed(1)}</small>`;
}

const resultEl = document.getElementById('result');
const lengthEl = document.getElementById('length');
const uppercaseEl = document.getElementById('uppercase');
const lowercaseEl = document.getElementById('lowercase');
const numbersEl = document.getElementById('numbers');
const symbolsEl = document.getElementById('symbols');
const generateEl = document.getElementById('generate');
const clipboardEl = document.getElementById('clipboard');
const strengthIndicator = document.getElementById('strength-indicator');
const strengthEmoji = document.getElementById('strength-emoji');
const advisorEl = document.getElementById('advisor');
const expiryEl = document.getElementById('expiry-time');

const randomFunc = {
  lower: getRandomLower,
  upper: getRandomUpper,
  number: getRandomNumber,
  symbol: getRandomSymbol
};

// ✅ Password length input validation with message below
const lengthMsg = document.createElement('span');
lengthMsg.style.color = 'red';
lengthMsg.style.fontSize = '12px';
lengthMsg.style.display = 'block';
lengthMsg.style.marginTop = '4px';
lengthEl.parentNode.appendChild(lengthMsg);

function showLengthMessage(msg) {
  lengthMsg.innerText = msg;
  setTimeout(() => lengthMsg.innerText = '', 2000); // disappears after 2 seconds
}

lengthEl.addEventListener('input', () => {
  const value = parseInt(lengthEl.value);

  if (!lengthEl.value) {
    lengthMsg.innerText = '';
    return;
  }

  if (isNaN(value)) return;

  if (value < 4) {
    lengthEl.value = 4;
    showLengthMessage('Minimum length of password is 4');
  } else if (value > 20) {
    lengthEl.value = 20;
    showLengthMessage('Maximum length of password is 20');
  } else {
    lengthMsg.innerText = '';
  }
});

// ✅ Clipboard notification box
const clipboardBox = document.createElement('div');
clipboardBox.style.position = 'absolute';
clipboardBox.style.backgroundColor = '#22c55e';
clipboardBox.style.color = '#fff';
clipboardBox.style.padding = '6px 12px';
clipboardBox.style.borderRadius = '6px';
clipboardBox.style.fontSize = '14px';
clipboardBox.style.fontWeight = '500';
clipboardBox.style.boxShadow = '0 2px 6px rgba(0,0,0,0.2)';
clipboardBox.style.opacity = '0';
clipboardBox.style.transition = 'opacity 0.3s';
clipboardBox.style.pointerEvents = 'none';
document.body.appendChild(clipboardBox);

clipboardEl.addEventListener('click', () => {
  const password = resultEl.innerText;
  if (!password) return;

  navigator.clipboard.writeText(password);

  const rect = clipboardEl.getBoundingClientRect();
  clipboardBox.style.top = rect.top - 40 + window.scrollY + 'px'; // above button
  clipboardBox.style.left = rect.left + window.scrollX + 'px';
  clipboardBox.innerText = '✅ Password copied!';
  clipboardBox.style.opacity = '1';

  setTimeout(() => {
    clipboardBox.style.opacity = '0';
  }, 5000);
});

generateEl.addEventListener('click', () => {
  const length = +lengthEl.value;
  const hasLower = lowercaseEl.checked;
  const hasUpper = uppercaseEl.checked;
  const hasNumber = numbersEl.checked;
  const hasSymbol = symbolsEl.checked;

  const password = generatePassword(hasLower, hasUpper, hasNumber, hasSymbol, length);
  resultEl.innerText = password;
  updateStrength(password);
  showAdvisor(password);
  startExpiryTimer();
});

function generatePassword(lower, upper, number, symbol, length) {
  let generatedPassword = '';
  const typesCount = lower + upper + number + symbol;
  const typesArr = [{ lower }, { upper }, { number }, { symbol }].filter(item => Object.values(item)[0]);

  if (typesCount === 0) return '';

  for (let i = 0; i < length; i += typesCount) {
    typesArr.forEach(type => {
      const funcName = Object.keys(type)[0];
      generatedPassword += randomFunc[funcName]();
    });
  }

  return generatedPassword.slice(0, length);
}

function getRandomLower() {
  return String.fromCharCode(Math.floor(Math.random() * 26) + 97);
}
function getRandomUpper() {
  return String.fromCharCode(Math.floor(Math.random() * 26) + 65);
}
function getRandomNumber() {
  return String.fromCharCode(Math.floor(Math.random() * 10) + 48);
}
function getRandomSymbol() {
  const symbols = '!@#$%^&*(){}[]=<>/,.';
  return symbols[Math.floor(Math.random() * symbols.length)];
}

// 🔥 Password Strength + Emoji
function updateStrength(password) {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;

  let width = strength * 20;
  let color, emoji;

  switch (strength) {
    case 1: color = '#ef4444'; emoji = '😞 Weak'; break;
    case 2: color = '#f59e0b'; emoji = '😐 Fair'; break;
    case 3: color = '#10b981'; emoji = '😊 Good'; break;
    case 4: color = '#22c55e'; emoji = '💪 Strong'; break;
    case 5: color = '#16a34a'; emoji = '🦾 Unbreakable'; break;
    default: color = '#ef4444'; emoji = '😐';
  }

  strengthIndicator.style.width = width + '%';
  strengthIndicator.style.backgroundColor = color;
  strengthEmoji.innerText = emoji;
}

// 💡 Password Advisor
function showAdvisor(password) {
  let advice = '💡 ';
  if (password.length < 8) advice += 'Increase your password length for better security.';
  else if (!/[A-Z]/.test(password)) advice += 'Add some uppercase letters.';
  else if (!/[0-9]/.test(password)) advice += 'Include a few numbers.';
  else if (!/[^A-Za-z0-9]/.test(password)) advice += 'Add symbols like @, #, or $.';
  else advice += 'Excellent password! Keep it safe 🔐';

  advisorEl.innerText = advice;
}

// ⏳ Password Expiry Timer
let timer;
function startExpiryTimer() {
  clearInterval(timer);
  let time = 30; // seconds before expiry
  expiryEl.innerText = `${time}s`;

  timer = setInterval(() => {
    time--;
    expiryEl.innerText = `${time}s`;
    if (time <= 0) {
      clearInterval(timer);
      expiryEl.innerText = 'Expired ❌';
      advisorEl.innerText = '⚠️ Password expired! Please generate a new one.';
      resultEl.innerText = '';
    }
  }, 1000);
}

const messageInput = document.getElementById('messageInput');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultLabel = document.getElementById('resultLabel');
const resultCopy = document.getElementById('resultCopy');
const confidenceScore = document.getElementById('confidenceScore');
const progressFill = document.getElementById('progressFill');
const historyList = document.getElementById('historyList');
const loginBtn = document.getElementById('loginBtn');
const loginModal = document.getElementById('loginModal');
const closeModal = document.getElementById('closeModal');
const submitLogin = document.getElementById('submitLogin');

const STORAGE_KEY = 'scamShieldHistory';
const SCAN_LIMIT = 12;
const keywordSignals = ['otp', 'fee', 'pay', 'winner', 'lottery', 'urgent', 'investment', 'click', 'loan', 'selected', 'account', 'password', 'verify', 'secure', 'bank', 'transfer'];

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch (error) {
    return [];
  }
}

function saveHistory(entry) {
  const history = loadHistory();
  history.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, SCAN_LIMIT)));
  renderHistory();
}

function formatTimestamp(date) {
  return date.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function getBadgeClass(result) {
  if (result === 'SAFE') return 'status-safe';
  if (result === 'SCAM') return 'status-scam';
  return 'status-warning';
}

function renderHistory() {
  const history = loadHistory();
  if (!history.length) {
    historyList.innerHTML = `
      <div class="history-card">
        <p class="history-copy">No scans yet. Analyze a message to populate your history.</p>
      </div>
    `;
    return;
  }

  historyList.innerHTML = history
    .map(item => `
      <div class="history-card">
        <div class="history-header">
          <p class="history-title">${item.result} • ${item.confidence}% confidence</p>
          <span class="status-badge ${getBadgeClass(item.result)}">${item.result}</span>
        </div>
        <p class="history-meta">${item.time}</p>
        <p class="history-copy">${item.input}</p>
      </div>
    `)
    .join('');
}

function computeRisk(text) {
  const normalized = text.toLowerCase();
  let score = 10;

  keywordSignals.forEach(keyword => {
    if (normalized.includes(keyword)) score += 12;
  });

  if (normalized.includes('http') || normalized.includes('www.')) score += 14;
  if (normalized.length < 30 && normalized.length > 0) score += 6;
  if (normalized.length > 180) score -= 4;

  return Math.min(98, Math.max(10, score));
}

function getResult(score) {
  if (score >= 60) {
    return {
      title: 'SCAM DETECTED',
      text: 'The content appears high risk. Avoid clicking links or sharing sensitive details.',
      label: 'SCAM'
    };
  }
  if (score >= 35) {
    return {
      title: 'SUSPICIOUS',
      text: 'This item looks suspicious. Treat it with caution and verify the sender.',
      label: 'WARNING'
    };
  }
  return {
    title: 'SAFE',
    text: 'This message appears low risk in this demo scan. Stay cautious with unknown senders.',
    label: 'SAFE'
  };
}

function animateText(text, target, speed = 22) {
  target.textContent = '';
  let index = 0;
  const interval = setInterval(() => {
    target.textContent += text[index] || '';
    index += 1;
    if (index > text.length) clearInterval(interval);
  }, speed);
}

function updateProgress(value) {
  progressFill.style.width = `${value}%`;
}

function resetResult() {
  resultLabel.textContent = 'Awaiting your first scan...';
  resultCopy.textContent = 'Paste text above and press Analyze to see an instant scam assessment.';
  confidenceScore.textContent = '0%';
  updateProgress(0);
}

function handleAnalyze() {
  const inputText = messageInput.value.trim();
  if (!inputText) {
    resultLabel.textContent = 'Please enter text or a link to scan.';
    resultCopy.textContent = 'The analysis panel will show an AI verdict after scanning content.';
    return;
  }

  analyzeBtn.disabled = true;
  analyzeBtn.textContent = 'Scanning...';
  resultLabel.textContent = 'Analyzing threat profile...';
  resultCopy.textContent = 'The AI engine is evaluating the content now.';
  confidenceScore.textContent = '0%';
  updateProgress(12);

  let progress = 12;
  const interval = setInterval(() => {
    progress = Math.min(progress + Math.floor(Math.random() * 12 + 6), 88);
    updateProgress(progress);
  }, 220);

  setTimeout(() => {
    clearInterval(interval);
    updateProgress(100);

    const riskScore = computeRisk(inputText);
    const verdict = getResult(riskScore);
    const confidence = Math.min(99, Math.max(58, riskScore + 6));

    resultLabel.textContent = verdict.title;
    animateText(verdict.text, resultCopy);
    confidenceScore.textContent = `${confidence}%`;

    saveHistory({
      input: inputText.length > 180 ? `${inputText.slice(0, 180)}...` : inputText,
      result: verdict.label,
      confidence,
      time: formatTimestamp(new Date())
    });

    analyzeBtn.disabled = false;
    analyzeBtn.textContent = 'Analyze';
  }, 1400);
}

function openLoginModal() {
  loginModal.classList.remove('hidden');
}

function closeLoginModal() {
  loginModal.classList.add('hidden');
}

loginBtn.addEventListener('click', openLoginModal);
closeModal.addEventListener('click', closeLoginModal);
loginModal.addEventListener('click', event => {
  if (event.target === loginModal) closeLoginModal();
});
submitLogin.addEventListener('click', () => {
  closeLoginModal();
  window.location.hash = 'home';
});

analyzeBtn.addEventListener('click', handleAnalyze);
messageInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && event.ctrlKey) {
    handleAnalyze();
  }
});

window.addEventListener('load', () => {
  renderHistory();
  resetResult();
});
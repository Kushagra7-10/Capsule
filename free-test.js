const questions = [
  { q: "I feel down, depressed, or hopeless.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I have little interest or pleasure in doing things.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I feel anxious or on edge.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I have trouble relaxing.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I feel nervous or easily irritated.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I have trouble sleeping.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I feel tired or have little energy.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I have difficulty concentrating.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I feel hopeless about the future.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I have thoughts of hurting myself.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I feel overwhelmed by my responsibilities.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I feel isolated from others.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I have frequent mood swings.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I feel stressed about my work or studies.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
  { q: "I struggle with maintaining healthy habits.", options: ["Not at all","Several days","More than half the days","Nearly every day"], value: [0,1,2,3] },
];

let currentQ = 0;
let score = 0;
let answers = [];

const questionText = document.getElementById('question-text');
const optionsDiv = document.getElementById('options');
const nextBtn = document.getElementById('next-btn');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const questionContainer = document.getElementById('question-container');
const resultContainer = document.getElementById('result-container');
const resultText = document.getElementById('result-text');
const adviceText = document.getElementById('advice-text');

function showQuestion() {
  const q = questions[currentQ];
  questionText.textContent = q.q;
  optionsDiv.innerHTML = '';
  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt;
    btn.onclick = () => selectOption(idx);
    optionsDiv.appendChild(btn);
  });
  progressBar.style.width = `${((currentQ) / questions.length) * 100}%`;
  progressText.textContent = `${currentQ} / ${questions.length}`;
}

function selectOption(idx) {
  const btns = optionsDiv.querySelectorAll('.option-btn');
  btns.forEach(b => b.classList.remove('selected'));
  btns[idx].classList.add('selected');
  answers[currentQ] = questions[currentQ].value[idx];
}

nextBtn.addEventListener('click', () => {
  if (answers[currentQ] == null) { alert("Please select an option"); return; }
  currentQ++;
  if (currentQ < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
});

function showResult() {
  questionContainer.style.display = 'none';
  resultContainer.style.display = 'block';
  score = answers.reduce((a,b)=>a+b,0);
  let feeling = '', advice = '';
  if(score <= 15) { feeling="You seem to be in a stable state."; advice="Maintain your habits and check in with yourself regularly.";}
  else if(score <= 30) { feeling="You are experiencing mild stress or low mood."; advice="Consider light exercises, meditation, and talking to someone you trust.";}
  else if(score <= 45) { feeling="You are experiencing moderate stress or anxiety."; advice="Take breaks, practice mindfulness, and consider consulting a mental health professional.";}
  else { feeling="You are experiencing high stress or possible depression/anxiety."; advice="Please seek professional help and speak to a mental health expert soon.";}
  resultText.textContent = feeling;
  adviceText.textContent = advice;
  localStorage.setItem('mentalHealthScore', score);
}

function restartScreening() {
  currentQ = 0;
  score = 0;
  answers = [];
  questionContainer.style.display = 'block';
  resultContainer.style.display = 'none';
  showQuestion();
}

showQuestion();
const quizData = [
    {question:"Koji je programski jezik korišten za razvoj Android aplikacija?", answers:["Java","Python","C#","Ruby"], correct:0},
    {question:"Koji jezik se najčešće koristi za web razvoj frontend?", answers:["JavaScript","C++","PHP","Go"], correct:0},
    {question:"Šta znači HTML?", answers:["HyperText Markup Language","HighText Machine Language","Hyper Tool Markup Language","None"], correct:0},
    {question:"Koji jezik je poznat po Data Science i AI?", answers:["Python","C","JavaScript","PHP"], correct:0},
    {question:"Šta radi CSS?", answers:["Stilizuje web stranice","Programira backend","Briše podatke","Kompajlira kod"], correct:0},
];

let currentIndex = 0;
let score = 0;

const questionEl = document.getElementById("question");
const answersEl = document.getElementById("answers");
const skipBtn = document.getElementById("skip-btn");
const progressBar = document.getElementById("progress-bar");
const resultBox = document.getElementById("result-box");
const quizBox = document.getElementById("quiz-box");
const scoreText = document.getElementById("score-text");
const restartBtn = document.getElementById("restart-btn");
const pdfBtn = document.getElementById("pdfBtn");
const emailBtn = document.getElementById("emailBtn");
const emailModal = document.getElementById("emailModal");
const emailInput = document.getElementById("emailInput");
const emailSend = document.getElementById("emailSend");
const emailCancel = document.getElementById("emailCancel");

// PDF div
const pdfContent = document.getElementById("pdf-content");
const pdfScoreText = document.getElementById("pdf-score-text");

function loadQuestion(){
    const current = quizData[currentIndex];
    questionEl.innerText = current.question;
    answersEl.innerHTML = "";
    current.answers.forEach((ans,i)=>{
        const btn = document.createElement("button");
        btn.innerText = ans;
        btn.addEventListener("click",()=>selectAnswer(i,btn));
        answersEl.appendChild(btn);
    });
    progressBar.style.width = ((currentIndex)/quizData.length*100) + "%";
}

function selectAnswer(index, btn){
    const current = quizData[currentIndex];
    if(index === current.correct){ score++; btn.classList.add("correct"); }
    else{ btn.classList.add("wrong"); }
    setTimeout(()=>{
        currentIndex++;
        if(currentIndex < quizData.length) loadQuestion();
        else showResult();
    }, 400);
}

skipBtn.addEventListener("click", ()=>{
    currentIndex++;
    if(currentIndex < quizData.length) loadQuestion();
    else showResult();
});

function showResult(){
    quizBox.classList.add("hidden");
    resultBox.classList.remove("hidden");
    scoreText.innerText = `Osvojili ste ${score} od ${quizData.length} bodova.`;
}

// Ponovo
restartBtn.addEventListener("click",()=>{
    currentIndex=0; score=0;
    quizBox.classList.remove("hidden");
    resultBox.classList.add("hidden");
    loadQuestion();
});

// PDF generacija (samo rezultat)
pdfBtn.addEventListener("click", ()=>{
    pdfScoreText.innerText = `Osvojili ste ${score} od ${quizData.length} bodova.`;
    pdfContent.classList.remove("hidden");
    setTimeout(()=>{
        html2canvas(pdfContent, {scale:2}).then(canvas=>{
            const imgData = canvas.toDataURL("image/png");
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF('p','mm','a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            pdf.addImage(imgData,'PNG',0,0,pdfWidth,pdfHeight);
            pdf.save("kviz-rezultat.pdf");
            pdfContent.classList.add("hidden");
        });
    },100);
});

// EMAIL modal
emailBtn.addEventListener("click",()=> emailModal.classList.remove("hidden"));
emailCancel.addEventListener("click",()=>{
    emailModal.classList.add("hidden");
    emailInput.value = "";
});
emailSend.addEventListener("click",()=>{
    const email = emailInput.value.trim();
    if(email && validateEmail(email)){
        const subject = encodeURIComponent("Moj rezultat u kvizu");
        const body = encodeURIComponent(scoreText.innerText);
        window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
        emailModal.classList.add("hidden");
        emailInput.value = "";
    } else { alert("Unesite ispravnu email adresu!"); }
});

function validateEmail(email){
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

loadQuestion();

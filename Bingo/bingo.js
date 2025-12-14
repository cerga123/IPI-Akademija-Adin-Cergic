const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
let board = [];

/* GENERISANJE TABLE */
function generateBoard() {
    const table = document.getElementById("bingoBoard");
    table.innerHTML = "";
    board = [];
    let used = new Set();

    for (let r = 0; r < 5; r++) {
        let row = [];
        let tr = document.createElement("tr");

        for (let c = 0; c < 5; c++) {
            let cell = document.createElement("td");

            let letter;
            do { letter = letters[Math.floor(Math.random() * letters.length)]; } 
            while (used.has(letter));
            used.add(letter);

            cell.textContent = letter;
            row.push({ element: cell, clicked: false });
            cell.addEventListener("click", () => handleCellClick(r, c));
            tr.appendChild(cell);
        }

        board.push(row);
        table.appendChild(tr);
    }
}

/* KLIK NA POLJE */
function handleCellClick(r,c){
    const cell = board[r][c];
    if(cell.clicked) return;
    cell.clicked = true;
    cell.element.classList.add("clicked");
    checkForBingo();
}

/* CHECK BINGO + GOLDEN LINE */
function checkForBingo(){
    let bingo = false;
    let goldenCells = [];

    // Rows
    for(let r=0;r<5;r++){
        if(board[r].every(c=>c.clicked)){
            bingo = true;
            goldenCells.push(...board[r]);
        }
    }
    // Columns
    for(let c=0;c<5;c++){
        let col = board.map(r=>r[c]);
        if(col.every(cell=>cell.clicked)){
            bingo = true;
            goldenCells.push(...col);
        }
    }
    // Diagonals
    let diag1 = [0,1,2,3,4].map(i=>board[i][i]);
    if(diag1.every(cell=>cell.clicked)){ bingo=true; goldenCells.push(...diag1);}
    let diag2 = [0,1,2,3,4].map(i=>board[i][4-i]);
    if(diag2.every(cell=>cell.clicked)){ bingo=true; goldenCells.push(...diag2); }

    if(bingo) showWinPopup(goldenCells);
}

/* SHOW WIN POPUP */
function showWinPopup(goldenCells){
    // GOLDEN LINE EFFECT
    goldenCells.forEach(cell=>cell.element.classList.add("golden"));

    // Zvuk pobjede
    document.getElementById("winSound").play();

    // Confetti
    launchConfetti();

    document.getElementById("winPopup").style.display="flex";
}

document.getElementById("closeWinBtn").onclick = () => {
    document.getElementById("winPopup").style.display="none";
};

/* CONFETTI */
function launchConfetti(){
    const duration=2500;
    const end=Date.now()+duration;
    (function frame(){
        confetti({ particleCount: 8, spread:120, origin:{x:Math.random(),y:Math.random()-0.2},
        colors:["#ffd700","#ff00cc","#00eaff"]});
        if(Date.now()<end) requestAnimationFrame(frame);
    })();
}

/* EMAIL POPUP */
document.getElementById("sendEmailBtn").onclick = () => document.getElementById("emailPopup").style.display="flex";
document.getElementById("cancelPopupBtn").onclick = () => document.getElementById("emailPopup").style.display="none";
document.getElementById("confirmSendBtn").onclick = () => {
    const email=document.getElementById("emailInput").value;
    if(!email) return alert("Unesite email!");
    window.location.href=`mailto:${email}?subject=Vaša Bingo Tabla&body=Uspješno ste izgenerisali Bingo tablu!`;
};

/* PDF GENERATOR */
document.getElementById("downloadPdfBtn").addEventListener("click",()=>{
    const { jsPDF } = window.jspdf;
    html2canvas(document.querySelector(".board-container")).then(canvas=>{
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p","pt","a4");
        const width = pdf.internal.pageSize.getWidth();
        const height = canvas.height * (width / canvas.width);
        pdf.addImage(imgData,"PNG",0,20,width,height);
        pdf.save("bingo-luxury.pdf");
    });
});

/* INIT */
document.getElementById("newBoardBtn").addEventListener("click",generateBoard);
generateBoard();

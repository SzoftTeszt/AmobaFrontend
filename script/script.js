const APi_BASE="http://172.16.16.148:5140/"
let uid = localStorage.getItem("tic_uid")  || ""
let gameId = localStorage.getItem("tic_gameId")  || ""
let yourSymbol = localStorage.getItem("tic_yourSymbol")  || ""
let pollTimer = null; 

function $(azon){
    return document.getElementById(azon)
}

async function apiPost(ut, body) {
    const r= await fetch(APi_BASE+ut, {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify(body)
    })
    if (!r.ok){
        throw new Error(`${r.status} ${r.statusText}`)
    }
    return await r.json()
}

async function apiGet(ut) {
    const r= await fetch(APi_BASE+ut, {method:"GET"})
    if (!r.ok){
        throw new Error(`${r.status} ${r.statusText}`)
    }
    return await r.json()
}

function renderHeaders(){
    $("uid").innerHTML=uid
    $("gameId").innerHTML=gameId
    $("yourSymbol").innerHTML=yourSymbol
}

$('btnJoin').addEventListener("click",async ()=>{
    // console.log("katt")
    const data= await apiPost("api/lobby/join",{name:"Attila"})
    uid=data.uid
    gameId=data.gameId
    yourSymbol=data.yourSymbol
    localStorage.setItem("tic_uid", uid)
    localStorage.setItem("tic_gameId", gameId)
    localStorage.setItem("tic_yourSymbol", yourSymbol)
    renderHeaders()
    startPolling()
})

function stopPolling(){
    if (pollTimer) clearInterval(pollTimer)
    pollTimer=null    
}

function startPolling(){
    stopPolling()
    pollTimer= setInterval(tick,1000)
}

async function tick(){
    console.log("Tick!!!!")
    if (!uid) return;
    const lobby = await apiGet(`api/lobby/${encodeURIComponent(uid)}`)
    const state= lobby.state
    if (state=="WAITING") {
        return
    }
    renderEmptyBoard()
    const game = await apiGet(`api/games/${encodeURIComponent(gameId)}?uid=${encodeURIComponent(uid)}`)
    console.log(game)
    if (game.state =="IN_PROGRESS"){
        const canMove=game.yourSymbol==game.nextSymbol
        $('status').innerHTML=canMove?"Te jössz! Kattints!":`${game.opponent.name?game.opponent.name:"Ellenfél"} jön ....`
        renderBoard(game.board, canMove)
    } else{
        stopPolling();
        if (game.draw){
            $('status').innerHTML="Döntetlen!"
        } else{
            $('status').innerHTML= (game.winnerSymbol==game.yourSymbol) ? "Győztél! Te Isten!" : "Biztos csak csalt!"
        }
    }
    
}

function renderBoard(board, canMove) {
    $("palya").innerHTML=""
    for (let i = 0; i < 9; i++) {
        const x = i % 3
        const y = Math.floor(i/3)
        const cella = document.createElement("div")
        cella.className="cella" + (!canMove?" disabled":"")
        cella.innerHTML=board[i]
        cella.addEventListener("click",async ()=>{
            console.log("canMove"+canMove)
            if (!canMove) return;
            if (board[i] != " ") return
            const game = await apiPost(`api/games/${encodeURIComponent(gameId)}/move`, {uid, x, y})
            const lephetek = game.state=="IN_PROGRESS" && game.nextSymbol==game.yourSymbol
            renderBoard(game.board, lephetek)
            $('status').innerHTML=lephetek?"Te jössz! Kattints!":`${game.opponent.name} jön ....`
        })

        $("palya").appendChild(cella)
        
    }
}

function renderEmptyBoard(){
    renderBoard([" "," "," "," "," "," "," "," "," "], false)
}
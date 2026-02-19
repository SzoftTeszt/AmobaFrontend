const APi_BASE="http://172.16.16.148:5140/"
let uid = localStorage.getItem("tic_uid")  || ""
let gameId = localStorage.getItem("tic_gameId")  || ""
let yourSymbol = localStorage.getItem("tic_yourSymbol")  || ""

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

function renderHeaders(){
    $("uid").innerHTML=uid
    $("gameId").innerHTML=gameId
    $("yourSymbol").innerHTML=yourSymbol
}

$('btnJoin').addEventListener("click",async ()=>{
    console.log("katt")
    const data= await apiPost("api/lobby/join",{name:"Attila"})
    uid=data.uid
    gameId=data.gameId
    yourSymbol=data.yourSymbol
    localStorage.setItem("tic_uid", uid)
    localStorage.setItem("tic_gameId", gameId)
    localStorage.setItem("tic_yourSymbol", yourSymbol)
    renderHeaders()
})
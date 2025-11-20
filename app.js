
function load(k,d){return JSON.parse(localStorage.getItem(k)||d);}
function save(k,v){localStorage.setItem(k,JSON.stringify(v));}

function go(p){
 if(p=='players') screenPlayers();
 if(p=='games') screenGames();
 if(p=='wins') screenWins();
 if(p=='ranking') screenRanking();
 if(p=='history') screenHistory();
}

// PLAYERS
function screenPlayers(){
 let players = load('players','[]');

 let list = players.map(p => 
    `<div style='margin:4px 0'>
        ${p}
        <button style='background:red' onclick="deletePlayer('${p}')">Excluir</button>
     </div>`
  ).join("");

 document.getElementById('content').innerHTML=`
 <h2>Jogadores</h2>
 <input id='newP' placeholder='Novo jogador'>
 <button onclick='addP()'>Adicionar</button>
 <h3>Lista:</h3>
 ${list}`;
}

function addP(){
 let n=document.getElementById('newP').value.trim();
 if(!n) return;
 let p=load('players','[]');
 if(!p.includes(n)) p.push(n);
 save('players',p);
 screenPlayers();
}

function deletePlayer(name){
 if(!confirm("Excluir jogador " + name + "?")) return;

 let players = load('players','[]');
 players = players.filter(x => x !== name);
 save('players', players);

 let games = load('games','[]');
 games.forEach(g => {
   g.players = g.players.filter(x => x !== name);
   if(g.wins[name]) delete g.wins[name];
 });
 save('games', games);

 screenPlayers();
}

// CREATE GAME
function screenGames(){
 let p=load('players','[]');
 let check=p.map(x=>`<div><input type='checkbox' value='${x}'> ${x}</div>`).join('');
 document.getElementById('content').innerHTML=`
 <h2>Novo Jogo</h2>
 Data: <input type='date' id='gdate'><br>
 Partidas: <input type='number' id='gpart' value='1'><br>
 <h3>Jogadores</h3>${check}
 <button onclick='createGame()'>Criar Jogo</button>
 <pre id='gmsg'></pre>`;
}

function createGame(){
 let date=document.getElementById('gdate').value;
 let rounds=parseInt(document.getElementById('gpart').value);
 let sel=[...document.querySelectorAll("input[type=checkbox]:checked")].map(n=>n.value);
 if(!date||sel.length==0){document.getElementById('gmsg').textContent="Preencha tudo!";return;}
 let games=load('games','[]');
 games.push({id:games.length+1,date,rounds,players:sel,wins:{}});
 save('games',games);
 document.getElementById('gmsg').textContent="Jogo criado!";
}

// WINS
function screenWins(){
 document.getElementById('content').innerHTML=`
 <h2>Registrar Vitórias</h2>
 ID do jogo: <input id='wid'><br>
 Vencedor: <input id='wwin'><br>
 Qtde: <input id='wcount' type='number' value='1'><br>
 <button onclick='addWin()'>Registrar</button>
 <pre id='wmsg'></pre>`;
}

function addWin(){
 let id=parseInt(document.getElementById('wid').value);
 let w=document.getElementById('wwin').value.trim();
 let c=parseInt(document.getElementById('wcount').value);
 let games=load('games','[]');
 let g=games.find(x=>x.id===id);
 if(!g){document.getElementById('wmsg').textContent="Jogo não existe";return;}
 if(!g.players.includes(w)){document.getElementById('wmsg').textContent="Jogador não está no jogo";return;}
 if(!g.wins[w]) g.wins[w]=0;
 g.wins[w]+=c;
 save('games',games);
 document.getElementById('wmsg').textContent="Vitória registrada!";
}

// RANKING
const TR=[
{min:0,max:10,n:'Rúben'},{min:11,max:18,n:'Simeão'},{min:19,max:26,n:'Levi'},
{min:27,max:34,n:'Judá'},{min:35,max:42,n:'Dã'},{min:43,max:50,n:'Naftali'},
{min:51,max:60,n:'Gade'},{min:61,max:70,n:'Aser'},{min:71,max:80,n:'Issacar'},
{min:81,max:90,n:'Zebulom'},{min:91,max:100,n:'José'},{min:101,max:9999,n:'Benjamim'}
];
function tribe(w){return TR.find(t=>w>=t.min&&w<=t.max).n;}

function screenRanking(){
 let p=load('players','[]'); let g=load('games','[]');
 let st={}; p.forEach(x=>st[x]={wins:0,played:0});
 g.forEach(x=>{
   x.players.forEach(n=>st[n].played+=x.rounds);
   for(let w in x.wins) st[w].wins+=x.wins[w];
 });
 let r=p.map(n=>({player:n,wins:st[n].wins,played:st[n].played,tribe:tribe(st[n].wins)}))
        .sort((a,b)=>b.wins-a.wins);
 document.getElementById('content').innerHTML=`
 <h2>Ranking</h2>
 <pre>${JSON.stringify(r,null,2)}</pre>`;
}

// HISTORY
function screenHistory(){
 let g=load('games','[]');
 document.getElementById('content').innerHTML=`
 <h2>Histórico</h2>
 <button onclick='clearHist()'>Apagar tudo</button>
 <pre>${JSON.stringify(g,null,2)}</pre>`;
}
function clearHist(){localStorage.removeItem('games');screenHistory();}

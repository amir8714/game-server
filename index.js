const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

const DB = path.join(__dirname,'db.json');
function readDB(){ return JSON.parse(fs.readFileSync(DB)); }
function writeDB(obj){ fs.writeFileSync(DB, JSON.stringify(obj,null,2)); }

// Players
app.get('/api/players', (req,res)=>{
  const db = readDB();
  const q = req.query.q || '';
  let list = db.players;
  if(q){
    list = list.filter(p => p.name.toLowerCase().includes(q.toLowerCase()));
  }
  // simple sorting and pagination support
  const sort = req.query._sort;
  const order = req.query._order || 'desc';
  if(sort){
    list = list.sort((a,b)=> order==='desc' ? b[sort]-a[sort] : a[sort]-b[sort]);
  }
  const page = parseInt(req.query._page||'1',10);
  const limit = parseInt(req.query._limit||'0',10);
  if(limit>0){
    const start = (page-1)*limit;
    list = list.slice(start, start+limit);
  }
  res.json(list);
});

app.get('/api/players/:id',(req,res)=>{
  const db = readDB();
  const p = db.players.find(x => String(x.id)===req.params.id);
  if(!p) return res.status(404).json({error:'not found'});
  res.json(p);
});

app.post('/api/players',(req,res)=>{
  const db = readDB();
  const id = db.players.reduce((a,b)=>Math.max(a,b.id),0)+1;
  const player = { id, ...req.body };
  db.players.push(player);
  writeDB(db);
  res.json(player);
});

app.put('/api/players/:id',(req,res)=>{
  const db = readDB();
  const idx = db.players.findIndex(x=>String(x.id)===req.params.id);
  if(idx===-1) return res.status(404).json({error:'not found'});
  db.players[idx] = { ...db.players[idx], ...req.body };
  writeDB(db);
  res.json(db.players[idx]);
});

app.delete('/api/players/:id',(req,res)=>{
  const db = readDB();
  db.players = db.players.filter(x=>String(x.id)!==req.params.id);
  writeDB(db);
  res.json({ success:true });
});

// Matches
app.get('/api/matches',(req,res)=>{
  const db = readDB();
  res.json(db.matches);
});

app.get('/api/matches/:id',(req,res)=>{
  const db = readDB();
  const m = db.matches.find(x=>x.id===req.params.id);
  if(!m) return res.status(404).json({error:'not found'});
  res.json(m);
});

app.post('/api/matches',(req,res)=>{
  const db = readDB();
  const id = 'm' + String(db.matches.length+1).padStart(3,'0');
  const match = { id, ...req.body };
  db.matches.push(match);
  writeDB(db);
  res.json(match);
});

app.put('/api/matches/:id',(req,res)=>{
  const db = readDB();
  const idx = db.matches.findIndex(x=>x.id===req.params.id);
  if(idx===-1) return res.status(404).json({error:'not found'});
  db.matches[idx] = { ...db.matches[idx], ...req.body };
  writeDB(db);
  res.json(db.matches[idx]);
});

app.delete('/api/matches/:id',(req,res)=>{
  const db = readDB();
  db.matches = db.matches.filter(x=>x.id!==req.params.id);
  writeDB(db);
  res.json({ success:true });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('API server running on port', PORT));

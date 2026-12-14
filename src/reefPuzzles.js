// Cells are numbered left to right, top to bottom. Zero is an empty shell.
const shells=[
  1,0,0,2,
  0,0,4,0,
  0,3,0,0,
  4,0,0,3
]
const shellSolution=[
  1,4,3,2,
  3,2,4,1,
  2,3,1,4,
  4,1,2,3
]

function shellHint(cells){
  // Correct an earlier mistake before trying to deduce a new symbol.
  let index=cells.findIndex((v,i)=>v&&v!==shellSolution[i])
  if(index<0)index=cells.findIndex((v,i)=>{
    if(v)return false
    const row=Math.floor(i/4),col=i%4,seen=new Set()
    cells.forEach((symbol,j)=>{
      const y=Math.floor(j/4),x=j%4
      const sameBlock=(row>>1)===(y>>1)&&(col>>1)===(x>>1)
      if(symbol&&(row===y||col===x||sameBlock))seen.add(symbol)
    })
    return seen.size===3
  })
  if(index<0)index=cells.indexOf(0)
  return {index,value:shellSolution[index]}
}

// Open ends are bits in clockwise order. Every piece has exactly two ends.
const up=1,right=2,down=4,left=8
const pipes=[
  6, 3, 9,5,
  10,12,10,3,
  12,6, 6,3,
  6, 9, 5,9
]
// Straight and elbow positions permit just this route. Leave all other pieces
// alone, regardless of how often the player has rotated them.
const pipeRoute=[[4,10],[5,9],[1,6],[2,12],[6,5],[10,9],[9,6],[13,3],[14,10],[15,9],[11,6]]
const rotate=mask=>((mask<<1)&15)|(mask>>3)
function flow(p){
  const {size,cells,lit}=p
  lit.fill(false)
  let i=p.inlet,from=left
  while(i>=0&&i<cells.length&&!lit[i]&&(cells[i]&from)){
    lit[i]=true
    const to=cells[i]^from
    if(i===p.outlet&&to===right)return true
    if(to===left&&i%size===0 || to===right&&i%size===size-1)break
    if(to===left){i--;from=right}
    else if(to===right){i++;from=left}
    else if(to===up){i-=size;from=down}
    else{i+=size;from=up}
  }
  return false
}

// Enumerate the 512 light patterns backwards from all lit. A tap is its own
// inverse, so the first tap used to reach a pattern also starts a shortest
// solution for that pattern, even after an arbitrary number of player moves.
const crystals=[
  true, false,false,
  false,true, false,
  true, true, false
]
const crosses=crystals.map((_,i)=>crystals.reduce((mask,_,j)=>{
  const distance=Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))
  return distance<=1?mask|(1<<j):mask
},0))
function crystalHints(){
  const all=(1<<crystals.length)-1, queue=[all]
  const hints=new Int8Array(all+1).fill(-1)
  for(let k=0;k<queue.length;k++)crosses.forEach((mask,i)=>{
    const next=queue[k]^mask
    if(next===all||hints[next]!==-1)return
    hints[next]=i
    queue.push(next)
  })
  return hints
}
const hints=crystalHints()

export function createPuzzle(id=1){
  if(![1,2,3].includes(id))throw new RangeError('海底谜题编号应为 1 到 3')
  const cells=(id===1?shells:id===2?pipes:crystals).slice()
  const fixed=cells.map(v=>id===1&&v!==0)
  const p={id,size:id===3?3:4,cells,fixed,lit:cells.map(()=>false),solved:false,moves:0}
  if(id===2){
    p.inlet=4
    p.outlet=11
    flow(p)
  }else if(id===3)p.lit=cells
  return p
}

export function resetPuzzle(p){
  return Object.assign(p,createPuzzle(p.id))
}

export function playPuzzle(p,index,value=0){
  if(!p || p.solved || !Number.isInteger(index) || index<0 || index>=p.cells.length || p.fixed[index])return false
  const {cells}=p
  if(p.id===1){
    if(!Number.isInteger(value)||value<0||value>4||value===cells[index])return false
    cells[index]=value
    p.solved=cells.every((v,i)=>v===shellSolution[i])
  }else if(p.id===2){
    cells[index]=rotate(cells[index])
    p.solved=flow(p)
  }else{
    for(let i=0;i<cells.length;i++)if(crosses[index]&(1<<i))cells[i]=!cells[i]
    p.lit=cells
    p.solved=cells.every(Boolean)
  }
  p.moves++
  return true
}

export function puzzleHint(p){
  if(!p||p.solved)return null
  if(p.id===1)return shellHint(p.cells)
  if(p.id===2){
    const [index]=pipeRoute.find(([i,mask])=>p.cells[i]!==mask)
    return {index,value:rotate(p.cells[index])}
  }
  const state=p.cells.reduce((mask,v,i)=>v?mask|(1<<i):mask,0)
  const index=hints[state]
  return {index,value:!p.cells[index]}
}

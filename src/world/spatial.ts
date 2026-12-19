export type Position = { x: number, y: number }
export class Index<T extends Position> {
  private cells = new Map<number,T[]>()
  constructor(private readonly size = 128) {}
  add(item: T) {
    const key = Math.floor(item.y/this.size)*65536+Math.floor(item.x/this.size)
    let cell = this.cells.get(key)
    if (!cell) this.cells.set(key,cell=[])
    cell.push(item)
  }
  remove(item:T) {
    const key=Math.floor(item.y/this.size)*65536+Math.floor(item.x/this.size)
    const cell=this.cells.get(key)
    if(!cell)return
    const i=cell.indexOf(item)
    if(i>=0)cell.splice(i,1)
    if(!cell.length)this.cells.delete(key)
  }
  query(left: number,top: number,right: number,bottom: number) {
    const found: T[] = []
    for (let row=Math.floor(top/this.size); row<=Math.floor(bottom/this.size); row++) {
      for (let col=Math.floor(left/this.size); col<=Math.floor(right/this.size); col++) {
        const cell = this.cells.get(row*65536+col)
        if (cell) for (const p of cell)
          if (p.x>=left && p.x<=right && p.y>=top && p.y<=bottom) found.push(p)
      }
    }
    return found
  }
  near(x: number,y: number,r: number) { return this.query(x-r,y-r,x+r,y+r) }
}

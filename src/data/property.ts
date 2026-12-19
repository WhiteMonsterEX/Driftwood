// Local tile dimensions reserve usable ground, independent of the atlas rectangle.
export type Facility={use:string,tiles:[number,number],access:'south',origin:'found'|'possible'}
export const facilities:Record<string,Facility>={}
function group(use:string,tiles:[number,number],keys:string){
  for(const k of keys.split(' ')){
    const origin=['old_shed','old_well','old_bench','old_barrel','toolbox'].includes(k)?'found':'possible'
    facilities[k]={use,tiles,access:'south',origin}
  }
}
group('Storage',[3,3],'old_shed shed')
group('Shelter',[3,2],'woodstore lean_to pergola')
group('Workshop',[4,3],'workshop')
group('Garden shelter',[3,3],'glasshouse')
group('Animal shelter',[3,3],'coop')
group('Animal shelter',[4,4],'barn')
group('Entry',[2,1],'arch')
group('Carpentry',[2,1],'bench horse hand_saw table_saw old_bench old_saw lumber')
group('Masonry',[2,1],'stonebench wheel mortar')
group('Firing',[2,2],'kiln cold_kiln')
group('Water',[2,2],'well old_well cistern')
group('Water',[1,1],'pump old_pump barrel old_barrel')
group('Water',[2,1],'trough')
group('Garden',[2,1],'potting seeds compost old_compost')
group('Storage',[2,1],'logs stone_pile bricks crates rack old_rack')
group('Storage',[1,1],'toolbox')
group('Processing',[2,1],'drying grinder')
group('Processing',[2,2],'oven smoker')
export const additions={
  wing:{attach:'east',requires:'frame'},porch:{attach:'south',requires:'support'},
  cellar:{attach:'west',requires:'foundation'},dormer:{attach:'roof',requires:'rafters'},
} as const

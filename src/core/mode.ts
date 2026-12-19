const params=new URLSearchParams(location.search)
export const inspection=['guide','home','study','coast','lab','foundation'].some(key=>params.has(key))
const value=Number(params.get('seed'))
export const seed=!inspection&&Number.isInteger(value)&&value>0&&value<=999999?value:42

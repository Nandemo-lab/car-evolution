// Present existing source annotations, never infer new points or move anchors.
export function renderIndexedDots(container,annotations) {
  container.replaceChildren(...annotations.map((a,index)=>{
    const dot=document.createElement('span')
    dot.className='annotation-dot'
    dot.dataset.cvPoint=String(index+1)
    dot.setAttribute('aria-hidden','true')
    dot.style.left=a.x+'%'
    dot.style.top=a.y+'%'
    return dot
  }))
}
export function buildAnnotationList(annotations,hasImage) {
  const list=document.createElement('ul')
  if(hasImage)list.className='cv-numbered-annotations'
  for(const annotation of annotations) {
    const item=document.createElement('li')
    item.textContent=annotation.label.replace(/<[^>]+>/g,'')
    list.appendChild(item)
  }
  return list
}
export function comparisonSplitForKey(key,split) {
  if(key==='Home')return 0
  if(key==='End')return 100
  if(['ArrowLeft','ArrowDown'].includes(key))return Math.max(0,split-5)
  if(['ArrowRight','ArrowUp'].includes(key))return Math.min(100,split+5)
  return null
}

// Preserve the static end matter while the reader builds its toolbar and sidebar.
const endMatter=document.querySelectorAll('article > .gallery, article > .youtube')
const ready=new MutationObserver(()=>{
  if(!document.body.dataset.ready)return
  ready.disconnect()
  document.querySelector('article > .ornament').replaceWith(...endMatter)
  document.body.dataset.illustrated=String(document.querySelectorAll('.gallery .plate').length)
  const target=document.getElementById(location.hash.slice(1))
  if(target?.matches('.plate, .youtube'))target.scrollIntoView()
})
ready.observe(document.body,{attributes:true,attributeFilter:['data-ready']})

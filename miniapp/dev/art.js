// Original vector artwork for Pawlink. Run with node dev/art.js.
const fs = require('fs')
const { Resvg } = require('@resvg/resvg-js')
const out = __dirname + '/../assets/'
fs.mkdirSync(out, {recursive:true})
const ink = '#123F3C', sun = '#FFCD43', paper = '#FFFCF0', pink = '#FA8E77'
function write(name, body, size = '80 80', width = 160) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+'" stroke="'+ink+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none">'+body+'</svg>'
  fs.writeFileSync(out+name+'.png',new Resvg(svg,{fitTo:{mode:'width',value:width}}).render().asPng())
}
const p = (d,fill='none',s=ink,w=4) => '<path d="'+d+'" stroke-width="'+w+'" fill="'+fill+'" stroke="'+s+'"/>'
const c = (x,y,r,f=ink,s='none') => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'"/>'
const g = (t,b) => '<g transform="'+t+'">'+b+'</g>'
const toe = (x,y,a) => g('translate('+x+' '+y+') rotate('+a+')','<ellipse stroke="none" rx="7" ry="10"/>')
const paw = '<g fill="'+ink+'">'+toe(15,36,-25)+toe(31,22,-13)+toe(49,22,13)+toe(65,36,25)+p('M22 54 Q40 20 58 54 Q68 73 43 66 Q40 65 37 66 Q12 73 22 54Z',ink)+'</g>'
const dog = p('M20 87 Q12 8 66 14 Q114 9 108 82 L100 125 L27 125Z',paper)+
p('M20 78 Q-4 77 8 50 Q23 10 42 17 L29 63 Q26 77 20 78Z M88 18 Q110 12 123 51 Q129 75 113 76 Q102 78 99 57Z','#BD6B38')+
p('M30 46 Q33 11 59 15 Q53 25 55 41 Q53 63 40 62 Q28 58 30 46Z',sun,'none')+
c(44,48,4)+c(84,48,4)+p('M55 67 L74 67 Q72 86 65 85 Q57 85 55 67Z',pink)+p('M64 61 L64 65 Q54 75 48 65 M64 65 Q76 75 80 65')+p('M58 57 Q63 55 70 57 Q66 66 62 62Z',ink)+p('M22 88 Q64 105 107 87 L104 101 Q67 120 25 102Z','#4FBDAD')+c(65,107,8,sun,ink)
const cat = p('M10 58 L14 10 L45 28 Q61 25 76 29 L106 9 L112 59 Q118 94 90 96 L100 126 L21 126 L29 95 Q5 90 10 58Z','#FFB44F')+
p('M24 31 L25 46 L37 40Z M96 31 L97 45 L85 40Z',pink,'none')+
p('M50 30 L54 40 M64 29 L63 40 M77 32 L74 42 M30 59 Q37 50 44 59 M78 59 Q85 50 92 59')+
p('M58 63 L64 63 L61 67 Z',ink)+p('M61 67 Q55 77 49 68 M61 67 Q67 77 73 68 M17 66 L3 64 M17 75 L3 78 M105 67 L119 64 M105 75 L119 78')+p('M37 123 Q60 70 85 123',paper,'none')
const star = p('M0 -15 Q1 -1 14 0 Q2 1 0 15 Q-2 1 -14 0 Q-1 -1 0 -15',paper)
write('friends',g('translate(52 45)',star)+g('translate(227 22) scale(.64)',star)+g('translate(125 16) rotate(9 70 100) scale(1.32)',dog)+g('translate(8 50) rotate(-7 50 55) scale(1.19)',cat)+g('translate(9 110) scale(.5)',star),'300 162',720)
write('dog',g('translate(2 2) scale(.60)',dog))
write('cat',g('translate(3 3) scale(.60)',cat))
write('paw',paw)
write('wash',p('M9 41 H71 L66 56 Q63 65 53 65 H26 Q14 64 12 54Z','#6FD3C0')+p('M20 65 L17 70 M60 65 L63 70 M16 41 V24 Q24 7 32 20')+p('M24 40 Q21 29 30 29 Q37 15 47 27 Q62 19 63 40Z',paper)+c(53,11,4,sun,ink))
write('style',p('M32 48 L61 12 Q65 26 52 38 L32 54Z',paper)+p('M44 50 L15 11 Q31 14 39 28 L50 48Z',paper)+c(24,57,12,pink,ink)+c(54,57,12,sun,ink)+c(40,40,3)+g('translate(66 35) scale(.55)',star))
write('stay',p('M14 32 L40 12 L66 32 V66 H14Z',sun)+p('M8 35 L40 8 L72 35 M28 66 V52 A12 12 0 0 1 52 52 V66Z',paper)+c(40,29,4))
write('store',p('M15 32 V67 H65 V32Z',paper)+p('M15 12 H65 L73 33 Q70 47 56 39 Q49 46 40 39 Q30 46 24 39 Q10 46 7 33Z','#72D3BF')+p('M26 67 V51 H41 V67Z',sun)+p('M24 39 L29 13 M56 39 L51 13 M40 39 V13'))
const icons = {
  home:p('M9 36 L40 9 L71 36 M16 30 V64 Q16 69 21 69 H59 Q64 69 64 64 V30')+g('translate(22 28) scale(.45)',paw),
  task:p('M27 16 H19 Q14 16 14 21 V64 Q14 70 20 70 H60 Q66 70 66 64 V21 Q66 16 61 16 H53 M29 10 H51 V22 H29Z M26 39 H54 M26 52 H44'),
  work:p('M9 27 Q9 22 15 22 H65 Q71 22 71 28 V60 Q71 66 65 66 H15 Q9 66 9 60Z M27 22 V12 H53 V22 M9 37 Q40 50 71 37 M40 39 V49'),
  me:c(40,24,14,'none',ink)+p('M12 68 Q12 46 40 46 Q68 46 68 68Z'),
  heart:p('M40 68 Q-1 39 13 19 Q26 5 40 21 Q54 5 67 19 Q81 39 40 68Z'),
  book:p('M40 20 Q26 11 9 15 V61 Q26 57 40 66 Q54 57 71 61 V15 Q54 11 40 20 V66'),
  badge:p('M40 7 L66 17 V37 Q66 57 40 72 Q14 57 14 37 V17Z M29 38 L37 46 L52 30'),
  paw,star:p('M40 8 L49 28 L71 31 L55 47 L59 69 L40 58 L21 69 L25 47 L9 31 L31 28Z')
}
for(const [name,body] of Object.entries(icons)){
  for(const [suffix,color] of [['',' #728480'.trim()],['-on','#006856']]){
    write('i-'+name+suffix,'<g stroke="'+color+'" stroke-width="5">'+body.replaceAll(ink,color).replaceAll('width="4"','width="5"')+'</g>','80 80',96)
  }
}

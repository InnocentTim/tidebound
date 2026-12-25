/* ================= which way somebody looks (the pictures themselves are drawn in people.js) ================= */
/* which way somebody looks. Sideways wins a tie, and the last view holds for a moment, so a thumb on the diagonal does not make them flicker */
function viewOf(o){const x=Math.abs(o.fx||0),y=Math.abs(o.fy||0),k=o.view==='u'||o.view==='d'?0.85:1.2;return o.view=y>x*k?(o.fy<0?'u':'d'):'s';}
const sprOf=(q,o,fr)=>{const v=viewOf(o);return v==='s'?(o.fx<0?q.l:q.r)[fr]:q[v][fr];};

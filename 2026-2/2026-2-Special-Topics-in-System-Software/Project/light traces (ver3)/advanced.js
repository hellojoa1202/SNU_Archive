/* Exact analytic fields, numerical solvers and a finite endpoint-map witness.
   No distilled student is trained or simulated. */
(function(root){
'use strict';
function integrate(starts,{nfe=32,method='euler',velocity,T0=.05,T1=.95}){
 if(!['euler','heun'].includes(method)||!Number.isInteger(nfe)||nfe<2||nfe%2)throw new RangeError('Use an even NFE budget and Euler or Heun.');
 const steps=method==='heun'?nfe/2:nfe,h=(T1-T0)/steps;
 const paths=starts.map(start=>{let x=start.slice();const path=[x.slice()];for(let k=0;k<steps;k++){const t=T0+k*h,v=velocity(x,t),pred=x.map((q,j)=>q+h*v[j]);if(method==='heun'){const u=velocity(pred,t+h);x=x.map((q,j)=>q+h*(v[j]+u[j])/2);}else x=pred;path.push(x.slice());}return path;});
 return {paths,steps,nfe,method};
}
function rmse(a,b){return Math.sqrt(a.reduce((s,x,i)=>s+x.reduce((q,v,j)=>q+(v-b[i][j])**2,0),0)/a.length);}
function permute(points,shift){const n=points.length;return points.map((_,i)=>points[(i+shift)%n].slice());}
const api={integrate,rmse,permute};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LightAdvanced=api;
})(globalThis);

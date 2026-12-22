'use strict';
// World coordinates are in pixels at the reference height. Meshes have their
// own 3-D coordinate systems. Scenery is painted once onto separate depth planes.
const PI=Math.PI,TAU=2*PI,{sin,cos,sqrt,atan2,abs,max,min,floor,pow,exp}=Math;
// The light clock repeats every DURATION seconds and the journeys every JOURNEY seconds.
// JOURNEY must be a multiple of DURATION, or the film loop will show a cut.
const H=1080,DURATION=40,JOURNEY=120;
const mix=(a,b,t)=>a+(b-a)*t, sat=x=>max(0,min(1,x)),mod=(x,m)=>x-floor(x/m)*m;
function smooth(a,b,x){let y=sat((x-a)/(b-a));return y*y*(3-2*y)}
function rng(key){return function(){key=Math.imul(1664525,key)+1013904223|0;return (key>>>0)/4294967296}}
function clamp8(x){return x>=255?255:x<=0?0:x|0}
function tint(color,factor){let n=parseInt(color.slice(1),16);return 'rgb('+clamp8((n>>16)*factor)+','+clamp8((n>>8&255)*factor)+','+clamp8((n&255)*factor)+')'}

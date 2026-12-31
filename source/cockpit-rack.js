import * as THREE from 'three';
import {batchStatic} from './cockpit-static.js';
// The home AI lab: a small wall rack between the instrument shelf and the whiteboard.
// Built facing +z, then turned to face into the room. Screen and lights are decorative, not live data.
export const RACK_POSITION=[3.43,1.80,1.64];
export function addRack(scene){
 const rack=new THREE.Group();rack.name='Home lab rack';rack.position.set(...RACK_POSITION);rack.rotation.y=-Math.PI/2;scene.add(rack);
 const mat=(color,roughness=.6,metalness=.2)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const frame=mat('#1d2120',.55,.35),face=mat('#2b302e',.6,.3),dark=mat('#0e1110',.8,.1),silver=mat('#b9bcb8',.35,.55),black=mat('#171a1b',.5,.2),steel=mat('#7c827e',.4,.6);
 const W=.54,H=.80,D=.40,F=D/2;
 const box=(x,y,z,w,h,d,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;rack.add(o);return o;};
 for(const x of [-W/2+.012,W/2-.012])for(const z of [-F+.012,F-.012])box(x,0,z,.024,H,.024,frame);
 for(const y of [-H/2+.01,H/2-.01])box(0,y,0,W,.02,D,frame);
 box(0,0,-F+.004,W-.03,H-.02,.008,dark);
 // Network switch.
 box(0,.335,.02,W-.06,.062,D-.07,face);
 for(let i=0;i<8;i++)box(-.165+i*.038,.328,F-.013,.026,.022,.004,dark);
 // Display bezel.
 box(0,.205,.03,W-.06,.155,D-.08,black);
 // Shelf holding the two small computers.
 box(0,.035,0,W-.05,.012,D-.03,steel);
 box(-.115,.073,.05,.165,.062,.165,silver);
 box(.112,.069,.05,.205,.054,.205,black);box(.112,.069,F-.044,.19,.040,.004,face);
 // Workstation: a wide case with two fans behind open rings.
 box(0,-.195,0,W-.06,.33,D-.04,black);
 const ring=new THREE.TorusGeometry(.108,.008,10,48),blade=new THREE.BoxGeometry(.030,.092,.006),fans=[];
 for(const x of [-.118,.118]){
  const well=new THREE.Mesh(new THREE.CircleGeometry(.106,40),dark);well.position.set(x,-.195,F-.018);rack.add(well);
  const rim=new THREE.Mesh(ring,steel);rim.position.set(x,-.195,F-.014);rack.add(rim);
  const fan=new THREE.Group();fan.position.set(x,-.195,F-.013);
  for(let i=0;i<7;i++){const arm=new THREE.Group();arm.rotation.z=i/7*Math.PI*2;const b=new THREE.Mesh(blade,frame);b.position.y=.053;b.rotation.y=.5;arm.add(b);fan.add(arm);}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.012,24),face);hub.rotation.x=Math.PI/2;fan.add(hub);fans.push(fan);
 }
 // Patch leads from the switch to each machine.
 const lead=(points,color)=>{const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),30,.0045,6,false),mat(color,.7,0));rack.add(o);};
 lead([[-.165,.325,F-.01],[-.20,.29,F+.028],[-.243,.17,F+.02],[-.235,.09,F+.012],[-.17,.073,.135]],'#d98a3a');
 lead([[.063,.325,F-.01],[.12,.288,F+.03],[.236,.24,F+.026],[.240,.13,F+.018],[.20,.069,F-.04]],'#5f8f86');
 lead([[.101,.325,F-.01],[.14,.29,F+.028],[.256,.20,F+.022],[.258,.0,F+.015],[.236,-.06,F-.02]],'#c9c6b8');
 batchStatic(rack,[...rack.children]);
 fans.forEach(f=>rack.add(f));
 // Decorative status screen.
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=288;const c=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(.45,.135),new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));screen.position.set(0,.205,.03+(D-.08)/2+.001);screen.name='Home lab display';rack.add(screen);
 const rows=[['workstation','RTX 4080 SUPER','local models'],['optiplex','docker','agent weave'],['mac mini','M4','builds']];
 function drawScreen(t){c.fillStyle='#0c1010';c.fillRect(0,0,960,288);c.textBaseline='middle';
  rows.forEach((r,i)=>{const y=52+i*92;c.fillStyle='#ffb454';c.beginPath();c.arc(40,y,9,0,7);c.fill();c.font='600 36px system-ui,sans-serif';c.fillStyle='#f2f0ea';c.fillText(r[0],70,y);c.font='400 30px system-ui,sans-serif';c.fillStyle='#a9afa9';c.fillText(r[1],306,y);c.fillText(r[2],580,y);
   for(let k=0;k<8;k++){const h=8+30*Math.abs(Math.sin(t*.0009*(1+i*.3)+k*.9+i*2));c.fillStyle='#ffb45499';c.fillRect(800+k*17,y+19-h,10,h);}});texture.needsUpdate=true;}
 // Port and power lights.
 const lights=new THREE.InstancedMesh(new THREE.PlaneGeometry(.007,.005),new THREE.MeshBasicMaterial({toneMapped:false}),11),dummy=new THREE.Object3D(),on=new THREE.Color('#ffb454'),off=new THREE.Color('#4a3a20'),good=new THREE.Color('#9fe0b0');
 for(let i=0;i<11;i++){if(i<8)dummy.position.set(-.165+i*.038,.350,F-.0135);else dummy.position.set([-.05,.19,.225][i-8],[.058,.069,-.05][i-8],[.134,F-.0405,F-.0185][i-8]);dummy.updateMatrix();lights.setMatrixAt(i,dummy.matrix);lights.setColorAt(i,i<8?on:good);}
 rack.add(lights);
 const glow=new THREE.PointLight('#ffb871',.9,1.5,2);glow.position.set(3.0,1.95,1.64);scene.add(glow);
 let last=-1;drawScreen(0);
 return {group:rack,update(t){fans.forEach((f,i)=>f.rotation.z=-t*.004*(i?1:.93));const tick=Math.floor(t/140);if(tick===last)return;last=tick;for(let i=0;i<8;i++)lights.setColorAt(i,Math.sin(tick*(1.7+i*.61)+i*4)>-.35?on:off);lights.instanceColor.needsUpdate=true;drawScreen(t);}};
}

import {views,viewPose,cameraPath,benchRoute,routePath} from '../cockpit-views.js';
import assert from 'node:assert/strict';
for(const [w,h] of [[1440,900],[390,844],[844,390],[2560,1440]]){
 const room=viewPose('room',w,h),wood=viewPose('wood',w,h),lab=viewPose('lab',w,h);
 assert.ok(Math.abs(wood.p[0]+lab.p[0])<1e-9);
 for(const i of [1,2])assert.equal(wood.p[i],lab.p[i]);
 // Benches are framed square-on: the camera walks to face each wall rather than spinning in place at the room position.
 const yaw=v=>Math.atan2(v.t[0]-v.p[0],-(v.t[2]-v.p[2]));
 assert.ok(Math.abs(yaw(wood)+Math.PI/2)<1e-9);assert.ok(Math.abs(yaw(lab)-Math.PI/2)<1e-9);
 assert.ok(Math.hypot(wood.p[0]-room.p[0],wood.p[2]-room.p[2])>2);
 assert.equal(wood.fov,lab.fov);assert.equal(wood.fov,room.fov);
 for(const [from,to] of [['room','wood'],['wood','room'],['room','lab'],['lab','room']]){
  const a=viewPose(from,w,h),b=viewPose(to,w,h),via=benchRoute(from,to,w,h);
  assert.equal(via.length,3);
  for(let n=0;n<=40;n++){const pose=routePath(a.p,a.t,via,b.p,b.t,n/40);assert.ok([...pose.p,...pose.t].every(Number.isFinite));
   if(n===0)for(let i=0;i<3;i++)assert.ok(Math.abs(pose.p[i]-a.p[i])<1e-8);
   if(n===40)for(let i=0;i<3;i++){assert.ok(Math.abs(pose.p[i]-b.p[i])<1e-8);assert.ok(Math.abs(pose.t[i]-b.t[i])<1e-8);}}
 }
 assert.equal(benchRoute('wood','lab',w,h),null);assert.equal(benchRoute('lab','scope',w,h),null);
 for(const from of Object.keys(views))for(const to of Object.keys(views)){
  const a=viewPose(from,w,h),b=viewPose(to,w,h);
  for(let n=0;n<=20;n++){
   const pose=cameraPath(a.p,a.t,b.p,b.t,n/20);
   assert.ok([...pose.p,...pose.t].every(Number.isFinite));
   for(let i=0;i<3;i++){
    assert.ok(pose.p[i]>=Math.min(a.p[i],b.p[i])-1e-8&&pose.p[i]<=Math.max(a.p[i],b.p[i])+1e-8);
    if(n===20){assert.ok(Math.abs(pose.p[i]-b.p[i])<1e-8);assert.ok(Math.abs(pose.t[i]-b.t[i])<1e-8);}
   }
  }
 }
}
console.log('Camera routes: mirrored square-on benches, finite samples, exact endpoints, no position overshoot.');

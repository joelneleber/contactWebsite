import * as THREE from 'three';
let grain,material;
export function walnutMaterial(){
 if(!grain){grain=new THREE.TextureLoader().load('assets/cockpit/walnut-grain.webp');grain.colorSpace=THREE.SRGBColorSpace;grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.anisotropy=4;}
 return material ||= new THREE.MeshStandardMaterial({map:grain,color:'#a58a70',roughness:.76});
}

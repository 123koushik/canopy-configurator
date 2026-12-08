import {Suspense,useEffect,useMemo} from 'react';
import {Canvas,useThree} from '@react-three/fiber';
import {OrbitControls,useGLTF} from '@react-three/drei';
import * as THREE from 'three';
import {atlas} from './atlas';
import {detectPanels} from './panels';
import {useConfig} from './store';
import {modelUrl} from './catalog';
export const snapshot={take:():string|null=>null};
function Capture(){const {gl,scene,camera}=useThree();
 useEffect(()=>{snapshot.take=()=>{gl.render(scene,camera);return gl.domElement.toDataURL('image/jpeg',0.85)}},[gl,scene,camera]);return null}
function Tent({url}:{url:string}){
 const gltf=useGLTF(url) as unknown as {scene:THREE.Group};
 const setPanels=useConfig(s=>s.setPanels),frame=useConfig(s=>s.cfg.frameColor),rev=useConfig(s=>s.rev);
 const {root,metals,tex}=useMemo(()=>{
  const root=gltf.scene.clone(true),metals:THREE.MeshStandardMaterial[]=[];
  const tex=new THREE.CanvasTexture(atlas);tex.flipY=false;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  root.traverse(o=>{const m=o as THREE.Mesh;if(!m.isMesh)return;
   const src=m.material as THREE.MeshStandardMaterial,mat=src.clone();
   if(src.name==='fabric_Mat'){mat.map=tex;mat.color.set('#ffffff');mat.vertexColors=false;mat.side=THREE.DoubleSide}
   else if(src.name==='Metal_mat')metals.push(mat);
   m.material=mat});
  return {root,metals,tex}},[gltf]);
 useEffect(()=>{setPanels(detectPanels(gltf.scene))},[gltf,setPanels]);
 useEffect(()=>{metals.forEach(m=>m.color.set(frame))},[metals,frame]);
 useEffect(()=>{tex.needsUpdate=true},[rev,tex]);
 return <primitive object={root}/>;
}
export default function Scene(){
 const modelId=useConfig(s=>s.cfg.modelId);
 return <Canvas camera={{position:[4.2,2.8,4.2],fov:40}} gl={{preserveDrawingBuffer:true,antialias:true}} dpr={[1,2]}>
  <color attach="background" args={['#e9edf1']}/><hemisphereLight args={['#ffffff','#8a93a0',1.1]}/>
  <directionalLight position={[5,8,4]} intensity={2.2}/><directionalLight position={[-5,3,-4]} intensity={0.8}/>
  <Suspense fallback={null}><Tent key={modelId} url={modelUrl(modelId)}/></Suspense>
  <mesh rotation-x={-Math.PI/2} position-y={0.001}><circleGeometry args={[6,48]}/><meshStandardMaterial color="#cfd5db"/></mesh>
  <OrbitControls target={[0,1.3,0]} enablePan={false} minDistance={2.5} maxDistance={10} maxPolarAngle={Math.PI/2.05}/><Capture/>
 </Canvas>;
}

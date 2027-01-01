import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const container=document.getElementById('drub-shader');
if(container){try{
const camera=new THREE.Camera();camera.position.z=1;
const scene=new THREE.Scene(),geometry=new THREE.PlaneGeometry(2,2);
const uniforms={time:{value:1},resolution:{value:new THREE.Vector2()}};
const material=new THREE.ShaderMaterial({uniforms,vertexShader:`void main(){gl_Position=vec4(position,1.0);}`,fragmentShader:`precision highp float;uniform vec2 resolution;uniform float time;
void main(){vec2 uv=(gl_FragCoord.xy*2.0-resolution.xy)/min(resolution.x,resolution.y);float t=time*0.05;float lineWidth=0.002;vec3 color=vec3(0.0);for(int j=0;j<3;j++){for(int i=0;i<5;i++){color[j]+=lineWidth*float(i*i)/max(0.0001,abs(fract(t-0.01*float(j)+float(i)*0.01)*5.0-length(uv)+mod(uv.x+uv.y,0.2)));}}gl_FragColor=vec4(color,1.0);}`});
scene.add(new THREE.Mesh(geometry,material));
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));container.appendChild(renderer.domElement);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let visible=true,raf=0,last=0;
function resize(){renderer.setSize(Math.max(1,container.clientWidth),Math.max(1,container.clientHeight),false);renderer.getDrawingBufferSize(uniforms.resolution.value);renderer.render(scene,camera)}
function tick(now){raf=0;if(!visible||document.hidden||reduced.matches){last=0;return}uniforms.time.value+=last?Math.min((now-last)/1000,.05)*3:0;last=now;renderer.render(scene,camera);raf=requestAnimationFrame(tick)}
function resume(){if(!raf&&visible&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(tick)}
const ro=new ResizeObserver(resize);ro.observe(container);resize();
const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume()});io.observe(container);
document.addEventListener('visibilitychange',resume);reduced.addEventListener('change',resume);resume();
}catch(e){console.warn('DRUB shader unavailable',e)}}
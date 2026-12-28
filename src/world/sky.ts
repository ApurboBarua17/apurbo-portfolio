import * as THREE from 'three';

const vertexShader = 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}';

const fragmentShader = `
varying vec3 d;uniform float t,f;uniform vec3 aim;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 p){vec3 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),q.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),q.x),q.y),
 mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),q.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),q.x),q.y),q.z);}
float b(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){
 vec3 v=normalize(d);float y=v.y;
 // Clouds are flattened towards the horizon, like a real storm shelf.
 vec3 q=vec3(v.x,0.,v.z)/(max(y+.05,0.)+.28)*1.7;
 float c=b(q+vec3(t*.018,t*.01,0.)+b(q*1.4-t*.012)*1.3);
 vec3 k=mix(vec3(.062,.017,.128),vec3(.013,.004,.030),smoothstep(-.02,.20,y));
 k=mix(k,vec3(.004,.0015,.011),smoothstep(.18,.55,y));
 float edge=smoothstep(.36,.62,c);
 k=mix(k+vec3(.036,.011,.072)*(1.-edge)*smoothstep(.5,.0,y),k*.3,edge*.85);
 // The last light on the horizon.
 k+=vec3(.15,.036,.23)*exp(-abs(y-.015)*19.)*(.55+.45*(1.-edge));
 float g=max(dot(v,aim),0.);
 k+=f*(vec3(.62,.46,1.)*(pow(g,30.)*.85+pow(g,6.)*.16)*(.25+1.1*smoothstep(.3,.66,c)));
 gl_FragColor=vec4(k,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

export function createSky() {
  const uniforms = { t: { value: 0 }, f: { value: 0 }, aim: { value: new THREE.Vector3(0, 0.2, -1) } };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, side: THREE.BackSide, depthWrite: false, fog: false });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(100, 48, 32), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return {
    mesh,
    aim: (v: THREE.Vector3) => uniforms.aim.value.copy(v).normalize(),
    update(time: number, flash: number) {
      uniforms.t.value = time;
      uniforms.f.value = flash;
    },
  };
}

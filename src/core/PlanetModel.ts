import {
  AdditiveBlending,
  BackSide,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RingGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
  type Texture,
} from 'three';
import { SHAPES, modelExtent, type ModelId } from './planetShapes';
export const planetAssets = `${import.meta.env.BASE_URL}assets/games/solar-orbit-explorer/`;

export function surfaceUrl(target: ModelId | 'sun') {
  return target === 'earth'
    ? `${import.meta.env.BASE_URL}assets/games/earth-moon-explorer/earth-color.jpg`
    : planetAssets + target + '.webp';
}
export function halo(radius: number, sun: boolean) {
  const scale = sun ? 1.22 : 1.035;
  const material = new ShaderMaterial({
    uniforms: {
      ratio: { value: 1 / scale },
      tint: { value: sun ? new Vector3(1, 0.39, 0.04) : new Vector3(0.15, 0.52, 1) },
    },
    vertexShader: `
      varying float edge;
      void main(){
        vec4 point=modelViewMatrix*vec4(position,1.);
        edge=dot(normalize(normalMatrix*normal),normalize(point.xyz));
        gl_Position=projectionMatrix*point;
      }`,
    fragmentShader: `
      varying float edge;
      uniform float ratio;
      uniform vec3 tint;
      void main(){
        float r = sqrt(max(0.,1.-edge*edge));
        float fade=clamp((1.-r)/(1.-ratio),0.,1.);
        gl_FragColor=vec4(tint,fade*fade*.75);
      }`,
    transparent: true,
    side: BackSide,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  return new Mesh(new SphereGeometry(radius * scale, 64, 40), material);
}

export function createPlanetModel(
  id: ModelId,
  color: number,
  geometry: SphereGeometry,
  resources: (BufferGeometry | Material | Texture)[],
) {
  let rings: MeshBasicMaterial | undefined;
  const material = new MeshStandardMaterial({ color, roughness: 1 });
  if (id === 'jupiter') {
    // Enhance the existing storm in both resolutions of the NASA texture.
    // UVs are bottom-up. Feather the tint into the pale outer cloud bands.
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        #ifdef USE_MAP
          vec2 offset = (vMapUv - vec2(0.025, 0.418)) / vec2(0.024, 0.020);
          float storm = 1.0 - smoothstep(0.48, 1.0, length(offset));
          diffuseColor.rgb *= mix(vec3(1.0), vec3(1.12, 0.24, 0.16), storm);
        #endif`,
      );
    };
  }
  if (id === 'earth') material.emissive.setHex(0x002458);
  const mesh = new Mesh(geometry, material);
  const { tilt, polar } = SHAPES[id];
  mesh.scale.set(1, polar, id === 'haumea' ? 0.734 : 1);
  const axis = new Group();

  const tiltAxis = new Vector3(0, 0, -1);
  if (id === 'saturn' || id === 'haumea') tiltAxis.set(0.8, 0, -0.6);
  // Favor the hemisphere covered by New Horizons in the initial Pluto close-up.
  if (id === 'pluto') tiltAxis.set(0.6, 0, -0.8);
  axis.quaternion.setFromAxisAngle(tiltAxis, (tilt * Math.PI) / 180);
  axis.add(mesh);
  resources.push(material);
  if (id === 'earth') {
    const air = halo(1, false);
    axis.add(air);
    resources.push(air.geometry, air.material);
  }
  if (id === 'saturn' || id === 'haumea' || id === 'uranus') {
    const saturn = id === 'saturn';
    const outer = modelExtent(id);
    const inner = saturn ? 1.23 : outer - 0.055;
    const band = new RingGeometry(inner, outer, 160);
    // The original ring strip runs radially from the inner edge to the outer edge.
    const positions = band.getAttribute('position');
    const uv = band.getAttribute('uv');
    for (let i = 0; i < positions.count; i++) {
      const r = Math.hypot(positions.getX(i), positions.getY(i));
      uv.setXY(i, (r - inner) / (outer - inner), 0.5);
    }
    const ringMaterial = new MeshBasicMaterial({
      color: saturn ? 0xffffff : 0xb6bbce,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      opacity: saturn ? 1 : id === 'uranus' ? 0.28 : 0.68,
    });
    const ring = new Mesh(band, ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    axis.add(ring);
    resources.push(band, ringMaterial);
    if (saturn) rings = ringMaterial;
  }

  return { axis, mesh, rings };
}

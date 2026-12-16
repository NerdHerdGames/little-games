import { createPlanetModel, halo, planetAssets, surfaceUrl } from '../../core/PlanetModel';
import { modelRotation } from '../../core/planetShapes';
import { OrbitLabels } from './OrbitLabels';
import {
  AmbientLight,
  BufferGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  type Group,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  type MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type Material,
  type Texture,
  type Object3D,
} from 'three';
import {
  WORLDS,
  isDwarf,
  outerRadius,
  planetPosition,
  SUN_RADIUS,
  viewDistance,
  viewPitch,
  type ExplorerState,
  type Planet,
  type ViewTarget,
} from './rules';

interface Body {
  planet: Planet;
  axis: Group;
  mesh: Mesh<SphereGeometry, MeshStandardMaterial>;
  orbit: LineLoop;
}

type Surface = MeshStandardMaterial | MeshBasicMaterial;

export class SolarOrbitView {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(36, 1, 0.01, 220);
  private readonly bodies: Body[] = [];
  private readonly sun = new Mesh(
    new SphereGeometry(SUN_RADIUS, 64, 40),
    new MeshBasicMaterial({ color: 0xffcc57 }),
  );
  private readonly key = new DirectionalLight(0xfff9f0, 3.2);
  private readonly sunlight = new PointLight(0xfff6e7, 3, 0, 0);
  private readonly labels: OrbitLabels;
  private readonly target = new Vector3();
  private readonly projected = new Vector3();
  private readonly resources: (BufferGeometry | Material | Texture)[] = [];
  private readonly observer: ResizeObserver;
  private readonly listeners = new AbortController();
  private readonly loader = new TextureLoader();
  private readonly smallMaps = new Map<Surface, Texture>();
  private detailed: { target: ViewTarget; material: Surface; map: Texture } | undefined;
  private disposed = false;
  private sizeDirty = true;
  private textureDirty = false;
  private width = 1;
  private height = 1;

  private readonly smallSphere = new SphereGeometry(1, 24, 16);
  private readonly largeSphere = new SphereGeometry(1, 96, 64);
  private ringMaterial!: MeshBasicMaterial;
  constructor(
    private readonly host: HTMLElement,
    onContextLost: () => void,
  ) {
    this.renderer = new WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setClearColor(0x091425);

    this.renderer.domElement.setAttribute('role', 'img');
    this.renderer.domElement.setAttribute(
      'aria-label',
      'Three-dimensional Sun with eight planets and five dwarf planets',
    );
    host.append(this.renderer.domElement);
    this.renderer.domElement.addEventListener(
      'webglcontextlost',
      (event) => {
        event.preventDefault();
        onContextLost();
      },
      { signal: this.listeners.signal },
    );

    const glow = halo(SUN_RADIUS, true);
    this.sun.add(glow);
    this.resources.push(this.sun.geometry, this.sun.material, glow.geometry, glow.material);
    this.scene.add(this.sun, this.key, this.sunlight, new AmbientLight(0xe4eeff, 1.03));
    this.labels = new OrbitLabels(host);
    // Reuse two unit spheres across all worlds. Only the close-up needs the denser mesh.
    this.resources.push(this.smallSphere, this.largeSphere);
    for (const planet of WORLDS) {
      const { axis, mesh, rings } = createPlanetModel(
        planet.id,
        planet.color,
        this.smallSphere,
        this.resources,
      );
      axis.scale.setScalar(planet.radius);
      if (rings) this.ringMaterial = rings;
      const points = new Float32Array(128 * 3);
      for (let index = 0; index < 128; index += 1) {
        const point = planetPosition(planet, (index / 128) * Math.PI * 2);
        points.set([point.x, point.y, point.z], index * 3);
      }
      const orbitGeometry = new BufferGeometry().setAttribute(
        'position',
        new Float32BufferAttribute(points, 3),
      );
      const orbitMaterial = new LineBasicMaterial({
        color: isDwarf(planet.id) ? 0xd2a5ff : 0x83b4d9,
        transparent: true,
        opacity: 0.25,
      });
      this.resources.push(orbitGeometry, orbitMaterial);
      const orbit = new LineLoop(orbitGeometry, orbitMaterial);
      this.scene.add(axis, orbit);
      this.bodies.push({ planet, axis, mesh, orbit });
    }
    const stars = new Float32Array(240 * 3);
    for (let index = 0; index < 240; index += 1) {
      const latitude = Math.acos(1 - (2 * (index + 0.5)) / 240);
      const longitude = index * 2.399963;
      stars.set(
        [
          100 * Math.sin(latitude) * Math.cos(longitude),
          100 * Math.cos(latitude),
          100 * Math.sin(latitude) * Math.sin(longitude),
        ],
        index * 3,
      );
    }
    const starGeometry = new BufferGeometry().setAttribute(
      'position',
      new Float32BufferAttribute(stars, 3),
    );
    const starMaterial = new PointsMaterial({ color: 0xbdd6e8, size: 0.14 });
    this.resources.push(starGeometry, starMaterial);
    this.scene.add(new Points(starGeometry, starMaterial));
    this.observer = new ResizeObserver(() => {
      this.sizeDirty = true;
    });
    this.observer.observe(host);
  }

  get needsRender(): boolean {
    return this.sizeDirty || this.textureDirty;
  }

  async loadTextures(): Promise<void> {
    const load = async (url: string, material: Surface) => {
      try {
        const map = await this.loader.loadAsync(planetAssets + url);
        if (this.disposed) {
          map.dispose();
          return;
        }
        map.colorSpace = SRGBColorSpace;
        this.resources.push(map);
        material.map = map;
        material.color.setHex(0xffffff);
        material.needsUpdate = true;
        this.smallMaps.set(material, map);
      } catch {
        // Leave the base color available if a local texture cannot be decoded.
      }
    };
    await Promise.all([
      load('small/sun.webp', this.sun.material),
      ...this.bodies.map((body) => load('small/' + body.planet.id + '.webp', body.mesh.material)),
      load('rings.png', this.ringMaterial),
    ]);
  }

  // Retain only one detailed texture. Never apply a late load to a different selection.
  private selectTexture(target: ViewTarget): void {
    if (target === (this.detailed?.target ?? 'system')) return;
    if (this.detailed) {
      const { material, map } = this.detailed;
      material.map = this.smallMaps.get(material) ?? null;
      material.needsUpdate = true;
      map.dispose();
      this.detailed = undefined;
    }
    if (target === 'system') return;
    const material =
      target === 'sun'
        ? this.sun.material
        : this.bodies.find((b) => b.planet.id === target)!.mesh.material;
    const url = surfaceUrl(target);
    const map = this.loader.load(url, (loaded) => {
      if (this.disposed || this.detailed?.map !== loaded) {
        loaded.dispose();
        return;
      }
      material.map = loaded;
      material.color.setHex(0xffffff);
      material.needsUpdate = true;
      this.textureDirty = true;
    });
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    this.detailed = { target, map, material };
  }

  render(state: ExplorerState): void {
    if (this.disposed) return;
    if (this.sizeDirty) {
      this.width = Math.max(1, this.host.clientWidth);
      this.height = Math.max(1, this.host.clientHeight);
      this.renderer.setSize(this.width, this.height, false);
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.sizeDirty = false;
    }
    this.selectTexture(state.target);
    this.textureDirty = false;
    this.target.set(0, 0, 0);
    const overview = state.target === 'system';
    this.sun.visible = overview || state.target === 'sun';
    this.sun.rotation.y = state.spin * 0.1;
    this.sunlight.visible = overview;
    this.key.visible = !overview;
    for (const [index, body] of this.bodies.entries()) {
      const { planet, axis, mesh, orbit } = body;
      axis.visible = overview || planet.id === state.target;
      orbit.visible = overview && state.showOrbit;
      if (!axis.visible) continue;
      const { x, y, z } = planetPosition(planet, state.phases[index] ?? planet.phase);
      axis.position.set(x, y, z);
      mesh.geometry = overview ? this.smallSphere : this.largeSphere;
      mesh.rotation.y = modelRotation(planet.id, state.spin - state.focusSpin);
      if (!overview) this.target.copy(axis.position);
    }
    // Keep close-up cameras outside the surface at maximum zoom.
    const distance = viewDistance(state, this.camera.aspect);
    const pitch = viewPitch(state, this.camera.aspect);
    const cosPitch = Math.cos(pitch);
    this.camera.position.set(
      this.target.x + distance * Math.sin(state.yaw) * cosPitch,
      this.target.y + distance * Math.sin(pitch),
      this.target.z + distance * Math.cos(state.yaw) * cosPitch,
    );
    this.camera.lookAt(this.target);
    // A camera-relative light keeps details readable when turning a close-up.
    if (!overview) this.key.position.set(-0.6, 0.48, 1).applyQuaternion(this.camera.quaternion);
    this.renderer.render(this.scene, this.camera);
    if (state.target === 'system') {
      this.projectLabel(0, this.sun, SUN_RADIUS * 1.2);
      for (const [index, body] of this.bodies.entries())
        this.projectLabel(index + 1, body.axis, outerRadius(body.planet));
    }
    this.labels.render(this.width, this.height, state.target === 'system');
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.listeners.abort();
    this.observer.disconnect();
    for (const resource of this.resources) resource.dispose();
    this.resources.length = 0;
    this.detailed?.map.dispose();
    this.smallMaps.clear();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.host.replaceChildren();
  }

  private projectLabel(index: number, mesh: Object3D, radius: number): void {
    this.projected.copy(mesh.position).applyMatrix4(this.camera.matrixWorldInverse);
    const scale = this.height / (-2 * this.projected.z * Math.tan(Math.PI / 10));
    this.labels.project(
      index,
      this.width / 2 + this.projected.x * scale,
      this.height / 2 - this.projected.y * scale,
      radius * scale,
    );
  }
}

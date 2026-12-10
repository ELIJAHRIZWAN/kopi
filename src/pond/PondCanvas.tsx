import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  KOI_SPRITE_CROPS,
  MAX_RIPPLES,
  POND_ASPECT,
  RippleManager,
  computeCoverUvTransform,
  createInitialKoiStates,
  createInitialPetals,
  screenToPondUv,
  stepKoiStates,
  stepPetals,
} from './koiSimulation';
import {
  createKoiMaterial,
  createKoiShadowMaterial,
  createPondBedMaterial,
  createWaterSurfaceMaterial,
} from './shaders';
import { loadPondAssets } from './textures';
import { PondFallback } from './PondFallback';

export interface PondCanvasHandle {
  emitCenterRipple: () => void;
}

interface PondCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pondActiveRef?: React.MutableRefObject<boolean>;
  reducedMotion: boolean;
  paused?: boolean;
}

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      return { supported: false, isSoftwareGl: false };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

export const PondCanvas = forwardRef<PondCanvasHandle, PondCanvasProps>(
  function PondCanvas(
    { scrollProgressRef, pondActiveRef, reducedMotion, paused = false },
    ref,
  ) {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const mountRef = useRef<HTMLDivElement>(null);
    const [useFallback, setUseFallback] = useState(false);

    const reducedMotionRef = useRef(reducedMotion);
    reducedMotionRef.current = reducedMotion;

    const pausedRef = useRef(paused);
    pausedRef.current = paused;

    const rippleManagerRef = useRef(new RippleManager());
    const pointerRef = useRef({
      x: 0.5,
      y: 0.5,
      active: false,
      pulseX: 0.5,
      pulseY: 0.5,
      pulseStrength: 0,
    });
    const elapsedRef = useRef(0);

    useImperativeHandle(ref, () => ({
      emitCenterRipple: () => {
        const t = elapsedRef.current;
        rippleManagerRef.current.emitClick(0.5, 0.48, t, 1.15);
        pointerRef.current.pulseX = 0.5;
        pointerRef.current.pulseY = 0.48;
        pointerRef.current.pulseStrength = 1.0;
        if (wrapperRef.current) {
          wrapperRef.current.dataset.ripplesEmitted = String(
            rippleManagerRef.current.totalEmitted,
          );
        }
      },
    }));

    useEffect(() => {
      const mountEl = mountRef.current;
      const wrapperEl = wrapperRef.current;
      if (!mountEl || !wrapperEl) return;

      const { supported, isSoftwareGl } = detectSoftwareWebGL();
      if (!supported) {
        setUseFallback(true);
        return;
      }

      let disposed = false;
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: false,
        });
      } catch {
        setUseFallback(true);
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

      const initialWidth = Math.max(1, window.innerWidth);
      const initialHeight = Math.max(1, window.innerHeight);
      renderer.setSize(initialWidth, initialHeight);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      mountEl.appendChild(renderer.domElement);

      wrapperEl.dataset.rendererMode = isSoftwareGl ? 'webgl-software' : 'webgl';
      wrapperEl.dataset.koiCount = '4';
      wrapperEl.dataset.ripplesEmitted = '0';

      const onContextLost = (event: Event) => {
        event.preventDefault();
        setUseFallback(true);
      };
      const onContextRestored = () => {
        setUseFallback(false);
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

      // Pass 1: Underwater pond scene rendered in fixed 1672x941 pond coordinates
      const rtWidth = isSoftwareGl ? 1024 : 1672;
      const rtHeight = isSoftwareGl ? 576 : 941;
      const underwaterTarget = new THREE.WebGLRenderTarget(rtWidth, rtHeight, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        depthBuffer: false,
        stencilBuffer: false,
      });

      const underwaterScene = new THREE.Scene();
      const underwaterCamera = new THREE.OrthographicCamera(
        -POND_ASPECT * 0.5,
        POND_ASPECT * 0.5,
        0.5,
        -0.5,
        0.1,
        10,
      );
      underwaterCamera.position.set(0, 0, 5);

      // Pass 2: Full-viewport refractive water surface + floating petals
      const screenScene = new THREE.Scene();
      const screenCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
      screenCamera.position.set(0, 0, 5);

      const waterGeo = new THREE.PlaneGeometry(2, 2, 1, 1);
      const waterMat = createWaterSurfaceMaterial(underwaterTarget.texture);
      const waterMesh = new THREE.Mesh(waterGeo, waterMat);
      waterMesh.renderOrder = 0;
      screenScene.add(waterMesh);

      const updateCoverUniforms = (w: number, h: number) => {
        const cover = computeCoverUvTransform(w, h, POND_ASPECT);
        waterMat.uniforms.uCoverOffset.value.set(cover.offsetX, cover.offsetY);
        waterMat.uniforms.uCoverScale.value.set(cover.visibleWidth, cover.visibleHeight);
        return cover;
      };
      let currentCover = updateCoverUniforms(initialWidth, initialHeight);

      // Simulation state
      const kois = createInitialKoiStates(currentCover);
      const petals = createInitialPetals();
      const rippleBuffer = new Float32Array(MAX_RIPPLES * 4);

      const disposableGeometries: THREE.BufferGeometry[] = [waterGeo];
      const disposableMaterials: THREE.Material[] = [waterMat];
      const disposableTextures: THREE.Texture[] = [];

      interface KoiRenderNode {
        mesh: THREE.Mesh;
        material: THREE.ShaderMaterial;
        shadowMesh: THREE.Mesh;
        shadowMaterial: THREE.ShaderMaterial;
      }
      const koiNodes: KoiRenderNode[] = [];
      const petalNodes: Array<{ mesh: THREE.Mesh; material: THREE.MeshBasicMaterial }> = [];

      let frameId = 0;
      let timeoutId = 0;
      let lastTime = performance.now();

      const scheduleSoftwareNext = (cb: () => void) => {
        clearTimeout(timeoutId);
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (gl && typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
            if (state === gl.UNSIGNALED) {
              timeoutId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              timeoutId = window.setTimeout(cb, 80);
            }
          };
          timeoutId = window.setTimeout(poll, 5);
        } else {
          timeoutId = window.setTimeout(cb, 80);
        }
      };

      const renderFrame = () => {
        if (disposed) return;

        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        if ((pondActiveRef && !pondActiveRef.current) || pausedRef.current) {
          clearTimeout(timeoutId);
          if (isSoftwareGl) {
            timeoutId = window.setTimeout(renderFrame, 160);
          } else {
            frameId = requestAnimationFrame(renderFrame);
          }
          return;
        }

        const motionScale = reducedMotionRef.current ? 0.25 : 1.0;
        elapsedRef.current += dt;
        const t = elapsedRef.current;

        // Advance koi kinematics & floating petals
        stepKoiStates(kois, dt, pointerRef.current, reducedMotionRef.current);
        stepPetals(petals, dt, t, pointerRef.current, reducedMotionRef.current);
        pointerRef.current.pulseStrength *= Math.exp(-dt * 2.4);

        // Update underwater bed uniform
        if (underwaterScene.children[0]) {
          const bedMesh = underwaterScene.children[0] as THREE.Mesh<
            THREE.BufferGeometry,
            THREE.ShaderMaterial
          >;
          if (bedMesh.material?.uniforms?.uTime) {
            bedMesh.material.uniforms.uTime.value = t;
            bedMesh.material.uniforms.uMotionScale.value = motionScale;
          }
        }

        // Sync koi meshes & submerged shadows
        for (let i = 0; i < koiNodes.length; i++) {
          const koi = kois[i];
          const node = koiNodes[i];
          const worldX = (koi.x - 0.5) * POND_ASPECT;
          const worldY = koi.y - 0.5;
          const rotZ = koi.heading - Math.PI * 0.5;

          node.mesh.position.set(worldX, worldY, -koi.depth);
          node.mesh.rotation.z = rotZ;
          node.material.uniforms.uSwimPhase.value = koi.swimPhase;
          node.material.uniforms.uTurnBend.value = koi.turnBend;
          node.material.uniforms.uTime.value = t;
          node.material.uniforms.uMotionScale.value = motionScale;

          // Cast soft shadow down-left relative to upper-right sunlight
          const shadowOffset = 0.012 + koi.depth * 0.025;
          node.shadowMesh.position.set(
            worldX - shadowOffset,
            worldY - shadowOffset * 1.15,
            -koi.depth - 0.12,
          );
          node.shadowMesh.rotation.z = rotZ;
          node.shadowMaterial.uniforms.uSwimPhase.value = koi.swimPhase;
          node.shadowMaterial.uniforms.uTurnBend.value = koi.turnBend;
          node.shadowMaterial.uniforms.uTime.value = t;
          node.shadowMaterial.uniforms.uMotionScale.value = motionScale;
        }

        // Sync floating surface lotus petals in screen NDC space
        const viewAspect = window.innerWidth / Math.max(1, window.innerHeight);
        for (let i = 0; i < petalNodes.length; i++) {
          const petal = petals[i];
          const pNode = petalNodes[i];
          const screenU = (petal.x - currentCover.offsetX) / currentCover.visibleWidth;
          const screenV = (petal.y - currentCover.offsetY) / currentCover.visibleHeight;
          const ndcX = screenU * 2 - 1;
          const ndcY = screenV * 2 - 1;

          pNode.mesh.position.set(ndcX, ndcY, 0.2);
          pNode.mesh.rotation.z = petal.rotation;
          pNode.mesh.scale.set(
            (petal.scale * 2) / viewAspect,
            petal.scale * 2,
            1,
          );
        }

        // Sync water surface ripple uniforms
        rippleManagerRef.current.writeUniformBuffer(rippleBuffer, t);
        waterMat.uniforms.uTime.value = t;
        waterMat.uniforms.uMotionScale.value = motionScale;
        waterMat.uniforms.uScrollProgress.value = scrollProgressRef.current;
        waterMat.uniforms.uRipples.value = rippleBuffer;

        // Pass 1: Render underwater pond + submerged koi into offscreen target
        renderer.setRenderTarget(underwaterTarget);
        renderer.render(underwaterScene, underwaterCamera);

        // Pass 2: Render refractive water surface + floating petals to screen
        renderer.setRenderTarget(null);
        renderer.render(screenScene, screenCamera);

        if (isSoftwareGl) {
          scheduleSoftwareNext(renderFrame);
        } else {
          frameId = requestAnimationFrame(renderFrame);
        }
      };

      const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      loadPondAssets(maxAnisotropy)
        .then(({ pondTexture, koiTextures, petalTexture }) => {
          if (disposed) {
            pondTexture.dispose();
            koiTextures.forEach((t) => t.dispose());
            petalTexture.dispose();
            return;
          }

          disposableTextures.push(pondTexture, ...koiTextures, petalTexture);

          // Pond bed plane spanning [-POND_ASPECT/2 .. +POND_ASPECT/2] x [-0.5 .. +0.5]
          const bedGeo = new THREE.PlaneGeometry(POND_ASPECT, 1, 1, 1);
          const bedMat = createPondBedMaterial(pondTexture);
          const bedMesh = new THREE.Mesh(bedGeo, bedMat);
          bedMesh.position.set(0, 0, -2.0);
          bedMesh.renderOrder = 0;
          underwaterScene.add(bedMesh);
          disposableGeometries.push(bedGeo);
          disposableMaterials.push(bedMat);

          // Create articulated koi + shadow meshes sorted deepest first
          const sortedIndices = kois
            .map((k, idx) => ({ idx, depth: k.depth }))
            .sort((a, b) => b.depth - a.depth);

          for (const { idx } of sortedIndices) {
            const koi = kois[idx];
            const crop = KOI_SPRITE_CROPS[koi.spriteIndex];
            const tex = koiTextures[koi.spriteIndex];
            const spriteHeight = koi.length;
            const spriteWidth = spriteHeight * (crop.width / crop.height);

            const koiGeo = new THREE.PlaneGeometry(spriteWidth, spriteHeight, 14, 34);
            const shadowMat = createKoiShadowMaterial(tex, spriteWidth, koi.depth);
            const koiMat = createKoiMaterial(tex, spriteWidth, koi.depth);

            const shadowMesh = new THREE.Mesh(koiGeo, shadowMat);
            shadowMesh.renderOrder = 10 + (1 - koi.depth) * 10 - 0.5;
            underwaterScene.add(shadowMesh);

            const koiMesh = new THREE.Mesh(koiGeo, koiMat);
            koiMesh.renderOrder = 10 + (1 - koi.depth) * 10;
            underwaterScene.add(koiMesh);

            disposableGeometries.push(koiGeo);
            disposableMaterials.push(shadowMat, koiMat);
            koiNodes[idx] = {
              mesh: koiMesh,
              material: koiMat,
              shadowMesh,
              shadowMaterial: shadowMat,
            };
          }

          // Floating lotus petals on surface
          const petalGeo = new THREE.PlaneGeometry(1, 1, 1, 1);
          disposableGeometries.push(petalGeo);
          for (let i = 0; i < petals.length; i++) {
            const pMat = new THREE.MeshBasicMaterial({
              map: petalTexture,
              transparent: true,
              opacity: 0.70,
              color: new THREE.Color().lerpColors(
                new THREE.Color('#fae4dd'),
                new THREE.Color('#eeb3ad'),
                petals[i].tint,
              ),
              depthWrite: false,
              depthTest: false,
            });
            const pMesh = new THREE.Mesh(petalGeo, pMat);
            pMesh.renderOrder = 5;
            screenScene.add(pMesh);
            disposableMaterials.push(pMat);
            petalNodes.push({ mesh: pMesh, material: pMat });
          }

          if (!isSoftwareGl) {
            renderer.compile(underwaterScene, underwaterCamera);
            renderer.compile(screenScene, screenCamera);
          }

          // Seed a gentle initial ripple in the sunlit upper-left water so first paint feels organic
          rippleManagerRef.current.emitClick(0.24, 0.58, 0.0, 0.55);
          wrapperEl.dataset.ripplesEmitted = String(rippleManagerRef.current.totalEmitted);

          lastTime = performance.now();
          renderFrame();
        })
        .catch(() => {
          if (!disposed) setUseFallback(true);
        });

      const handleResize = () => {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
        renderer.setSize(w, h);
        currentCover = updateCoverUniforms(w, h);
      };
      window.addEventListener('resize', handleResize);

      const handlePointerMove = (e: PointerEvent) => {
        if (pondActiveRef && !pondActiveRef.current) return;
        const rect = wrapperEl.getBoundingClientRect();
        const { u, v } = screenToPondUv(e.clientX, e.clientY, rect, currentCover);
        pointerRef.current.x = u;
        pointerRef.current.y = v;
        pointerRef.current.active = true;

        const emitted = rippleManagerRef.current.emitWake(
          u,
          v,
          elapsedRef.current,
          reducedMotionRef.current ? 0.16 : 0.34,
        );
        if (emitted) {
          wrapperEl.dataset.ripplesEmitted = String(rippleManagerRef.current.totalEmitted);
        }
      };

      const handlePointerDown = (e: PointerEvent) => {
        if (pondActiveRef && !pondActiveRef.current) return;
        // Ignore clicks originating from top navigation or action buttons so UI clicks don't double-fire awkwardly
        const target = e.target as HTMLElement | null;
        if (target && target.closest('button, a, input, [role="dialog"]')) {
          return;
        }
        const rect = wrapperEl.getBoundingClientRect();
        const { u, v } = screenToPondUv(e.clientX, e.clientY, rect, currentCover);
        pointerRef.current.x = u;
        pointerRef.current.y = v;
        pointerRef.current.active = true;
        pointerRef.current.pulseX = u;
        pointerRef.current.pulseY = v;
        pointerRef.current.pulseStrength = reducedMotionRef.current ? 0.35 : 0.95;

        rippleManagerRef.current.emitClick(
          u,
          v,
          elapsedRef.current,
          reducedMotionRef.current ? 0.45 : 1.0,
        );
        wrapperEl.dataset.ripplesEmitted = String(rippleManagerRef.current.totalEmitted);
      };

      const handlePointerLeave = () => {
        pointerRef.current.active = false;
      };

      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerdown', handlePointerDown, { passive: true });
      window.addEventListener('pointerleave', handlePointerLeave);

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(timeoutId);
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerdown', handlePointerDown);
        window.removeEventListener('pointerleave', handlePointerLeave);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

        disposableGeometries.forEach((g) => g.dispose());
        disposableMaterials.forEach((m) => m.dispose());
        disposableTextures.forEach((t) => t.dispose());
        underwaterTarget.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === mountEl) {
          mountEl.removeChild(renderer.domElement);
        }
      };
    }, [scrollProgressRef]);

    if (useFallback) {
      return <PondFallback reducedMotion={reducedMotion} paused={paused} />;
    }

    return (
      <div
        ref={wrapperRef}
        data-testid="pond-surface"
        data-renderer-mode="webgl"
        data-koi-count="4"
        data-ripples-emitted="0"
        className="fixed inset-0 overflow-hidden bg-[#061c1a]"
      >
        <div ref={mountRef} className="h-full w-full" />
      </div>
    );
  },
);

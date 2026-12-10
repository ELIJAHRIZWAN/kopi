import * as THREE from 'three';
import { MAX_RIPPLES, POND_ASPECT } from './koiSimulation';

const CAUSTICS_GLSL = /* glsl */ `
float causticPattern(vec2 p, float t) {
  vec2 i = p;
  float c = 1.0;
  float inten = 0.0055;
  for (int n = 0; n < 3; n++) {
    float tn = t * (1.0 - (3.2 / float(n + 1)));
    i = p + vec2(
      cos(tn - i.x) + sin(tn + i.y),
      sin(tn - i.y) + cos(tn + i.x)
    );
    c += 1.0 / max(0.001, length(vec2(
      p.x / (sin(i.x + tn) / inten),
      p.y / (cos(i.y + tn) / inten)
    )));
  }
  c /= 3.0;
  c = 1.17 - pow(c, 1.4);
  return pow(clamp(abs(c), 0.0, 1.0), 7.5);
}
`;

export function createPondBedMaterial(pondTexture: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPondMap: { value: pondTexture },
      uTime: { value: 0 },
      uMotionScale: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uPondMap;
      uniform float uTime;
      uniform float uMotionScale;
      varying vec2 vUv;

      ${CAUSTICS_GLSL}

      void main() {
        // Localized foliage breeze masks matching corner maple, fern & lotus artwork regions
        float topRightMaple = smoothstep(0.73, 0.90, vUv.x) * smoothstep(0.66, 0.88, vUv.y);
        float topLeftLotus = (1.0 - smoothstep(0.05, 0.24, vUv.x)) * smoothstep(0.64, 0.88, vUv.y);
        float leftFerns = (1.0 - smoothstep(0.02, 0.14, vUv.x)) * smoothstep(0.02, 0.72, vUv.y) * (1.0 - smoothstep(0.68, 0.90, vUv.y));
        float bottomRightLotus = smoothstep(0.74, 0.95, vUv.x) * (1.0 - smoothstep(0.06, 0.34, vUv.y));
        float foliageMask = clamp(topRightMaple + topLeftLotus * 0.65 + leftFerns * 0.85 + bottomRightLotus * 0.6, 0.0, 1.0);

        float breezeT = uTime * uMotionScale;
        vec2 foliageDelta = vec2(
          sin(breezeT * 1.15 + vUv.y * 14.0 + vUv.x * 8.0) * 0.0022 +
          cos(breezeT * 0.65 + vUv.x * 18.0) * 0.0010,
          cos(breezeT * 0.95 + vUv.x * 11.0 + vUv.y * 10.0) * 0.0018
        ) * foliageMask;

        vec2 sampleUv = clamp(vUv + foliageDelta, vec2(0.001), vec2(0.999));
        vec4 base = texture2D(uPondMap, sampleUv);

        // Compute luminance & turquoise-water mask so caustics dance in water, not on dry moss/rocks
        float luma = dot(base.rgb, vec3(0.299, 0.587, 0.114));
        float waterness = smoothstep(0.02, 0.22, base.g - base.r * 0.45) * (1.0 - smoothstep(0.55, 0.85, luma));

        // Gentle dual-layer underwater caustic shimmer
        vec2 cUv = vec2(vUv.x * ${POND_ASPECT.toFixed(4)}, vUv.y) * 4.2;
        float t = uTime * 0.24 * uMotionScale;
        float c1 = causticPattern(cUv, t);
        float c2 = causticPattern(cUv * 1.35 + vec2(2.3, -1.7), -t * 0.72);
        float caustic = (c1 * 0.65 + c2 * 0.45) * waterness;

        // Concentrate golden-turquoise caustics subtly toward sunlit shallow stones & mid-water
        vec3 causticTint = mix(vec3(0.24, 0.66, 0.58), vec3(0.88, 0.80, 0.50), smoothstep(0.18, 0.42, luma));
        vec3 col = base.rgb + causticTint * caustic * 0.29;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthWrite: false,
    depthTest: false,
  });
}

const KOI_SWIM_VERTEX = /* glsl */ `
  uniform float uSwimPhase;
  uniform float uTurnBend;
  uniform float uTime;
  uniform float uMotionScale;
  uniform float uSpriteWidth;
  varying vec2 vUv;
  varying vec2 vWorldUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // uv.y = 1.0 at snout (head), 0.0 at caudal tail tip
    float spineT = 1.0 - uv.y;

    // Traveling lateral swimming S-wave increasing naturally from head to tail
    float waveEnvelope = pow(smoothstep(0.05, 1.0, spineT), 1.42);
    float lateralWave = sin(uSwimPhase - spineT * 5.3) * (0.010 + 0.165 * waveEnvelope) * uSpriteWidth;

    // Spine curvature when banking into turns
    float turnArc = uTurnBend * pow(spineT, 1.55) * 0.24 * uSpriteWidth;

    // Subtle pectoral fin flutter around spineT ~= 0.36
    float finMask = exp(-pow((spineT - 0.36) * 6.5, 2.0)) * smoothstep(0.14, 0.42, abs(uv.x - 0.5));
    float finFlutter = sin(uTime * 3.6 * uMotionScale + uSwimPhase * 0.5) * finMask * 0.022 * uSpriteWidth;

    pos.x += lateralWave + turnArc + finFlutter * sign(uv.x - 0.5);

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    // Pond plane spans [-POND_ASPECT/2, +POND_ASPECT/2] x [-0.5, +0.5]
    vWorldUv = vec2(worldPos.x / ${POND_ASPECT.toFixed(6)} + 0.5, worldPos.y + 0.5);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export function createKoiMaterial(
  spriteTexture: THREE.Texture,
  spriteWidthWorld: number,
  depth: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSpriteMap: { value: spriteTexture },
      uSwimPhase: { value: 0 },
      uTurnBend: { value: 0 },
      uTime: { value: 0 },
      uMotionScale: { value: 1 },
      uSpriteWidth: { value: spriteWidthWorld },
      uDepth: { value: depth },
    },
    vertexShader: KOI_SWIM_VERTEX,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSpriteMap;
      uniform float uTime;
      uniform float uMotionScale;
      uniform float uDepth;
      varying vec2 vUv;
      varying vec2 vWorldUv;

      ${CAUSTICS_GLSL}

      void main() {
        vec4 tex = texture2D(uSpriteMap, vUv);
        if (tex.a < 0.015) discard;

        vec3 fishColor = tex.rgb;

        // Submerged emerald-turquoise water veil (stronger at greater depth & tail)
        float spineT = 1.0 - vUv.y;
        float veil = clamp(0.16 + uDepth * 0.44 + spineT * 0.11, 0.14, 0.62);
        vec3 deepEmerald = vec3(0.028, 0.215, 0.195);
        vec3 submerged = mix(fishColor, deepEmerald, veil);

        // Warm sunlit back highlights + projected underwater caustics across scales
        vec2 cUv = vec2(vWorldUv.x * ${POND_ASPECT.toFixed(4)}, vWorldUv.y) * 4.2;
        float t = uTime * 0.24 * uMotionScale;
        float caustic = causticPattern(cUv, t) * (1.0 - uDepth * 0.45);
        float dorsalMask = 1.0 - smoothstep(0.12, 0.44, abs(vUv.x - 0.5));

        submerged += vec3(0.32, 0.64, 0.52) * caustic * 0.22 * (0.35 + 0.65 * dorsalMask);
        submerged += vec3(0.12, 0.09, 0.04) * dorsalMask * (1.0 - uDepth * 0.6);

        float alpha = tex.a * mix(0.95, 0.80, uDepth);
        gl_FragColor = vec4(submerged, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
}

export function createKoiShadowMaterial(
  spriteTexture: THREE.Texture,
  spriteWidthWorld: number,
  depth: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSpriteMap: { value: spriteTexture },
      uSwimPhase: { value: 0 },
      uTurnBend: { value: 0 },
      uTime: { value: 0 },
      uMotionScale: { value: 1 },
      uSpriteWidth: { value: spriteWidthWorld },
      uDepth: { value: depth },
    },
    vertexShader: KOI_SWIM_VERTEX,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSpriteMap;
      uniform float uDepth;
      varying vec2 vUv;

      void main() {
        float a0 = texture2D(uSpriteMap, vUv).a;
        float a1 = texture2D(uSpriteMap, vUv + vec2(0.015, 0.008)).a;
        float a2 = texture2D(uSpriteMap, vUv - vec2(0.015, 0.008)).a;
        float a3 = texture2D(uSpriteMap, vUv + vec2(0.0, 0.018)).a;
        float a4 = texture2D(uSpriteMap, vUv - vec2(0.0, 0.018)).a;
        float softAlpha = (a0 * 0.36 + (a1 + a2 + a3 + a4) * 0.16);
        if (softAlpha < 0.02) discard;

        float shadowStrength = mix(0.34, 0.20, uDepth);
        gl_FragColor = vec4(0.008, 0.068, 0.062, softAlpha * shadowStrength);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
}

export function createWaterSurfaceMaterial(
  underwaterTexture: THREE.Texture,
): THREE.ShaderMaterial {
  const initialRipples = new Float32Array(MAX_RIPPLES * 4);
  for (let i = 0; i < MAX_RIPPLES; i++) {
    initialRipples[i * 4] = -10;
    initialRipples[i * 4 + 1] = -10;
    initialRipples[i * 4 + 2] = -100;
    initialRipples[i * 4 + 3] = 0;
  }

  return new THREE.ShaderMaterial({
    uniforms: {
      uUnderwaterTex: { value: underwaterTexture },
      uTime: { value: 0 },
      uMotionScale: { value: 1 },
      uCoverOffset: { value: new THREE.Vector2(0, 0) },
      uCoverScale: { value: new THREE.Vector2(1, 1) },
      uScrollProgress: { value: 0 },
      uRipples: { value: initialRipples },
    },
    vertexShader: /* glsl */ `
      varying vec2 vScreenUv;
      void main() {
        vScreenUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uUnderwaterTex;
      uniform float uTime;
      uniform float uMotionScale;
      uniform vec2 uCoverOffset;
      uniform vec2 uCoverScale;
      uniform float uScrollProgress;
      uniform vec4 uRipples[${MAX_RIPPLES}];
      varying vec2 vScreenUv;

      // Evaluates total wave height at metric pond coordinates
      float waterHeight(vec2 metricPos, float t) {
        // Slow, organic ambient surface swell + subtle localized open-water current
        float swell =
          sin(metricPos.x * 8.5 + t * 0.55) * cos(metricPos.y * 7.2 - t * 0.45) * 0.0012 +
          sin((metricPos.x - metricPos.y) * 12.5 + t * 0.72) * 0.00075 +
          cos(metricPos.x * 16.0 - metricPos.y * 11.0 + t * 0.9) * 0.00032;

        float rippleSum = 0.0;
        for (int i = 0; i < ${MAX_RIPPLES}; i++) {
          vec4 r = uRipples[i];
          if (r.w <= 0.001) continue;
          float age = t - r.z;
          if (age < 0.0 || age > 3.8) continue;

          vec2 originMetric = vec2(r.x * ${POND_ASPECT.toFixed(6)}, r.y);
          float dist = length(metricPos - originMetric);
          float speed = 0.21;
          float front = age * speed;

          float ringDist = dist - front;
          float packetWidth = 0.032 + age * 0.015;
          float envelope = exp(-(ringDist * ringDist) / (2.0 * packetWidth * packetWidth));
          float fade = exp(-age * 1.05) * smoothstep(0.0, 0.09, age);

          float wave = sin(ringDist * 112.0) * envelope * fade * r.w;
          rippleSum += wave * 0.0038;
        }

        return swell * uMotionScale + rippleSum;
      }

      void main() {
        float zoom = 1.0 - uScrollProgress * 0.22;
        vec2 centeredScreen = (vScreenUv - 0.5) * zoom + 0.5;
        vec2 pondUv = uCoverOffset + centeredScreen * uCoverScale;

        vec2 metricPos = vec2(pondUv.x * ${POND_ASPECT.toFixed(6)}, pondUv.y);
        float eps = 0.0018;

        float h0 = waterHeight(metricPos, uTime);
        float hx = waterHeight(metricPos + vec2(eps, 0.0), uTime);
        float hy = waterHeight(metricPos + vec2(0.0, eps), uTime);

        vec2 grad = vec2((hx - h0) / eps, (hy - h0) / eps);

        // Delicate underwater refraction proportional to surface slope
        vec2 refractUv = pondUv - grad * vec2(0.0076 / ${POND_ASPECT.toFixed(6)}, 0.0076);
        refractUv = clamp(refractUv, vec2(0.001), vec2(0.999));

        vec3 underwater = texture2D(uUnderwaterTex, refractUv).rgb;

        // Crystalline surface normal & delicate afternoon sun specular glints + sky reflection veil
        vec3 normal = normalize(vec3(-grad.x * 0.26, -grad.y * 0.26, 1.0));
        vec3 viewDir = vec3(0.0, 0.0, 1.0);
        vec3 sunDir = normalize(vec3(0.45, 0.56, 0.69));
        vec3 halfVec = normalize(sunDir + viewDir);

        float slopeMag = length(grad);
        float crispSpec = pow(max(dot(normal, halfVec), 0.0), 86.0);
        float softGlint = pow(max(dot(normal, halfVec), 0.0), 24.0);
        float rippleMask = smoothstep(0.025, 0.26, slopeMag);

        // Localized open-water ambient reflection shimmer toward upper-right canopy reflection zone
        float canopyReflectZone = smoothstep(0.26, 0.78, pondUv.x) * smoothstep(0.42, 0.92, pondUv.y);
        float shimmerWave = 0.5 + 0.5 * sin(metricPos.x * 22.0 + metricPos.y * 14.0 + uTime * 1.15 * uMotionScale);

        vec3 sunGold = vec3(1.0, 0.92, 0.74);
        vec3 col = underwater;
        col += sunGold * crispSpec * 0.45 * rippleMask;
        col += vec3(0.55, 0.76, 0.68) * softGlint * 0.075 * rippleMask;
        col += vec3(0.95, 0.85, 0.62) * canopyReflectZone * shimmerWave * 0.032;

        // Subtle emerald vignette & dive immersion tint
        float vig = smoothstep(1.02, 0.28, length(vScreenUv - 0.5) * 1.08);
        col *= mix(0.90, 1.0, vig);
        col = mix(col, col * vec3(0.68, 0.84, 0.82), uScrollProgress * 0.52);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthWrite: false,
    depthTest: false,
  });
}

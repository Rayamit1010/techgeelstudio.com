'use client';
import { useEffect, useRef } from 'react';

/**
 * Real Three.js WebGL Earth Globe
 * Uses NASA Blue Marble texture + specular ocean map + cloud layer
 */
export default function EarthGlobe() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let rafId: number;
    let renderer: import('three').WebGLRenderer;

    (async () => {
      const THREE = await import('three');

      const W = el.clientWidth  || 210;
      const H = el.clientHeight || 210;

      // ── Renderer ────────────────────────────────────────────────────────────
      renderer = new THREE.WebGLRenderer({
        antialias:        true,
        alpha:            true,
        powerPreference:  'high-performance',
      });
      renderer.setSize(W, H);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.toneMapping        = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      el.appendChild(renderer.domElement);

      // ── Scene / Camera ───────────────────────────────────────────────────────
      const scene  = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);
      camera.position.z = 2.75;

      // ── Textures ─────────────────────────────────────────────────────────────
      const loader  = new THREE.TextureLoader();
      const dayTex  = loader.load('/textures/earth_day.jpg');
      const specTex = loader.load('/textures/earth_specular.jpg');
      const cloudTex = loader.load('/textures/earth_clouds.png');

      dayTex.colorSpace   = THREE.SRGBColorSpace;
      cloudTex.colorSpace = THREE.SRGBColorSpace;
      dayTex.anisotropy   = renderer.capabilities.getMaxAnisotropy();

      // ── Earth sphere ─────────────────────────────────────────────────────────
      const earthGeo = new THREE.SphereGeometry(1, 64, 64);
      const earthMat = new THREE.MeshPhongMaterial({
        map:         dayTex,
        specularMap: specTex,
        specular:    new THREE.Color(0x3355aa),
        shininess:   22,
      });
      const earthMesh = new THREE.Mesh(earthGeo, earthMat);
      earthMesh.rotation.x = -0.20; // slight axial tilt like real Earth
      scene.add(earthMesh);

      // ── Cloud layer ──────────────────────────────────────────────────────────
      const cloudGeo = new THREE.SphereGeometry(1.010, 64, 64);
      const cloudMat = new THREE.MeshPhongMaterial({
        map:        cloudTex,
        transparent: true,
        opacity:    0.50,
        depthWrite: false,
        blending:   THREE.NormalBlending,
      });
      const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
      cloudMesh.rotation.x = -0.20;
      scene.add(cloudMesh);

      // ── Thin atmosphere halo (inner, blue scatter) ────────────────────────────
      const atmoInnerGeo = new THREE.SphereGeometry(1.025, 48, 48);
      const atmoInnerMat = new THREE.MeshPhongMaterial({
        color:       new THREE.Color(0x4488ff),
        transparent: true,
        opacity:     0.06,
        side:        THREE.BackSide,
        depthWrite:  false,
      });
      scene.add(new THREE.Mesh(atmoInnerGeo, atmoInnerMat));

      // ── Outer atmosphere rim glow ─────────────────────────────────────────────
      const atmoOuterGeo = new THREE.SphereGeometry(1.10, 48, 48);
      const atmoOuterMat = new THREE.MeshPhongMaterial({
        color:       new THREE.Color(0x2266ee),
        transparent: true,
        opacity:     0.04,
        side:        THREE.BackSide,
        depthWrite:  false,
      });
      scene.add(new THREE.Mesh(atmoOuterGeo, atmoOuterMat));

      // ── Lighting ─────────────────────────────────────────────────────────────
      // Sun — warm slightly off-white, from upper-right (where spec highlight will appear)
      const sun = new THREE.DirectionalLight(0xfff5ee, 2.4);
      sun.position.set(4.5, 2.5, 4.5);
      scene.add(sun);

      // Dim fill from opposite side — stops night side being pitch black
      const fill = new THREE.DirectionalLight(0x334488, 0.25);
      fill.position.set(-4, -1, -3);
      scene.add(fill);

      // Deep-space ambient — cold blue so shadows look realistic
      const ambient = new THREE.AmbientLight(0x0d1a33, 1.8);
      scene.add(ambient);

      // ── Animation loop ────────────────────────────────────────────────────────
      const animate = () => {
        rafId = requestAnimationFrame(animate);
        earthMesh.rotation.y  += 0.00085;
        cloudMesh.rotation.y  += 0.00098; // clouds drift slightly faster
        renderer.render(scene, camera);
      };
      animate();
    })();

    return () => {
      cancelAnimationFrame(rafId);
      if (renderer) {
        renderer.dispose();
        if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{ position: 'absolute', inset: 0 }}
    />
  );
}

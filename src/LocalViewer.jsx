import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { MTLLoader } from "three/addons/loaders/MTLLoader.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { unzip } from "fflate";

const decode = new TextDecoder();
async function readModel(file, urls) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const files = /\.zip$/i.test(file.name)
    ? await new Promise((res, rej) =>
        unzip(bytes, (error, data) => (error ? rej(error) : res(data))),
      )
    : { [file.name]: bytes };
  const names = Object.keys(files).filter((k) => !k.startsWith("__MACOSX/"));
  const path = ["glb", "gltf", "fbx", "obj", "stl"]
    .map((ext) => names.find((k) => k.toLowerCase().endsWith("." + ext)))
    .find(Boolean);
  if (!path)
    throw Error("Choose a ZIP containing a GLB, glTF, FBX, OBJ or STL model.");
  const manager = new THREE.LoadingManager();
  const directory = path.slice(0, path.lastIndexOf("/") + 1);
  const cache = new Map();
  manager.setURLModifier((uri) => {
    if (/^(data|blob):/.test(uri)) return uri;
    const key = decodeURIComponent(uri).replaceAll("\\", "/");
    const name =
      names.find((n) => n === key || n === directory + key) ||
      names.find((n) => n.split("/").pop() === key.split("/").pop());
    if (!name)
      throw Error("A model texture or buffer is missing from the archive.");
    if (!cache.has(name)) {
      const url = URL.createObjectURL(new Blob([files[name]]));
      urls.push(url);
      cache.set(name, url);
    }
    return cache.get(name);
  });
  const data = files[path];
  const buffer = data.buffer.slice(
    data.byteOffset,
    data.byteOffset + data.byteLength,
  );
  if (/\.gltf$|\.glb$/i.test(path)) {
    const gltf = await new GLTFLoader(manager)
      .setMeshoptDecoder(MeshoptDecoder)
      .parseAsync(buffer, directory);
    return gltf.scene;
  }
  if (/\.fbx$/i.test(path))
    return new FBXLoader(manager).parse(buffer, directory);
  if (/\.obj$/i.test(path)) {
    const loader = new OBJLoader(manager),
      mtl = names.find((n) => /\.mtl$/i.test(n));
    if (mtl)
      loader.setMaterials(
        new MTLLoader(manager).parse(decode.decode(files[mtl]), directory),
      );
    return loader.parse(decode.decode(data));
  }
  return new THREE.Mesh(
    new STLLoader().parse(buffer),
    new THREE.MeshStandardMaterial({
      color: 0x33383e,
      metalness: 0.65,
      roughness: 0.28,
    }),
  );
}
function release(scene) {
  const textures = new Set();
  scene?.traverse((obj) => {
    obj.geometry?.dispose();
    for (const material of [].concat(obj.material || [])) {
      Object.values(material).forEach((value) => {
        if (value?.isTexture) textures.add(value);
      });
      material.dispose();
    }
  });
  textures.forEach((t) => t.dispose());
}
export default function LocalViewer({
  file,
  controller,
  state,
  onReady,
  onError,
}) {
  const host = useRef(null);
  useEffect(() => {
    let gone = false,
      renderer,
      observer,
      environment,
      frame = 0;
    const urls = [],
      scene = new THREE.Scene(),
      pivot = new THREE.Group();
    scene.add(pivot);
    async function start() {
      const model = await readModel(file, urls);
      if (gone) {
        release(model);
        urls.forEach(URL.revokeObjectURL);
        return;
      }
      pivot.add(model);
      const box = new THREE.Box3().setFromObject(model),
        size = box.getSize(new THREE.Vector3());
      if (!Number.isFinite(size.length()) || !size.length())
        throw Error("The file contains no visible geometry.");
      const centered = new THREE.Group();
      pivot.add(centered);
      centered.add(model);
      centered.position
        .copy(box.getCenter(new THREE.Vector3()))
        .multiplyScalar(-1);
      // Normalize the longest dimension along Z and the smallest along Y.
      const axes = [size.x, size.y, size.z];
      const forward = new THREE.Vector3().setComponent(
        axes.indexOf(Math.max(...axes)),
        1,
      );
      const up = new THREE.Vector3().setComponent(
        axes.indexOf(Math.min(...axes)),
        1,
      );
      if (Math.abs(up.dot(forward)) < 0.5) {
        const basis = new THREE.Matrix4().makeBasis(
          new THREE.Vector3().crossVectors(up, forward),
          up,
          forward,
        );
        pivot.quaternion.setFromRotationMatrix(basis).invert();
      }
      const turn = new THREE.Group();
      scene.add(turn);
      turn.add(pivot);
      pivot.scale.setScalar(4.8 / Math.max(...axes));
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      host.current.append(renderer.domElement);
      const studio = new RoomEnvironment(),
        pmrem = new THREE.PMREMGenerator(renderer);
      environment = pmrem.fromScene(studio, 0.04);
      scene.environment = environment.texture;
      studio.dispose();
      pmrem.dispose();
      scene.add(new THREE.HemisphereLight(0xf2f7ff, 0x5b626d, 1.2));
      const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
      function paint(pose) {
        turn.rotation.y = -THREE.MathUtils.degToRad(pose.angle);
        const yaw = THREE.MathUtils.degToRad(pose.angle);
        const profileWeight = Math.abs(Math.sin(yaw));
        const width = 2.1 + 2.7 * profileWeight;
        const depth = 4.8 - 2.7 * profileWeight;
        const fit =
          width /
          (2 *
            Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) *
            camera.aspect *
            0.8);
        const distance =
          ((fit + depth * 0.48) * pose.zoom) / (0.72 + 0.3 * profileWeight);
        camera.position.set(0, distance * 0.14, distance);
        camera.lookAt(0, 0, 0);
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => renderer.render(scene, camera));
      }
      function resize() {
        const { clientWidth: w, clientHeight: h } = host.current;
        renderer.setSize(w, h, false);
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
        paint(state.current);
      }
      controller.current = paint;
      observer = new ResizeObserver(resize);
      observer.observe(host.current);
      resize();
      onReady();
    }
    start().catch((err) => {
      if (!gone) onError(err.message);
    });
    return () => {
      gone = true;
      controller.current = null;
      observer?.disconnect();
      cancelAnimationFrame(frame);
      release(scene);
      environment?.dispose();
      renderer?.dispose();
      renderer?.domElement.remove();
      urls.forEach(URL.revokeObjectURL);
    };
  }, [file, controller, state, onReady, onError]);
  return (
    <div
      className="local-viewer"
      ref={host}
      aria-label="Uploaded Koenigsegg 3D model"
    />
  );
}

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { gsap } from 'gsap';

const GlobeAnimation = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Création de la scène
    const scene = new THREE.Scene();
    
    // Configuration du rendu
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true
    });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);
    
    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 2;
    
    // Contrôles
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.rotateSpeed = 0.5;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;
    
    // Globe
    const globeRadius = 1;
    const globeGeometry = new THREE.SphereGeometry(globeRadius, 64, 64);
    
    // Texture de base bleue
    const globeMaterial = new THREE.MeshPhongMaterial({
      color: 0x3A71D1,
      transparent: true,
      opacity: 0.8,
      shininess: 30
    });
    
    const globe = new THREE.Mesh(globeGeometry, globeMaterial);
    scene.add(globe);
    
    // Ajouter des continents stylisés
    const continentsGeometry = new THREE.SphereGeometry(globeRadius * 1.01, 64, 64);
    const continentsMaterial = new THREE.MeshPhongMaterial({
      color: 0x6C63FF,
      transparent: true,
      opacity: 0.9,
      shininess: 20,
      emissive: 0x2a2a8f,
      emissiveIntensity: 0.2
    });
    
    const continents = new THREE.Mesh(continentsGeometry, continentsMaterial);
    // Ne pas ajouter le mesh entier
    
    // Créer des points aléatoires pour simuler les villes
    const citiesCount = 100;
    const citiesGeometry = new THREE.BufferGeometry();
    const citiesPositions = new Float32Array(citiesCount * 3);
    
    for (let i = 0; i < citiesCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / citiesCount);
      const theta = Math.sqrt(citiesCount * Math.PI) * phi;
      
      const x = Math.cos(theta) * Math.sin(phi) * (globeRadius + 0.015);
      const y = Math.sin(theta) * Math.sin(phi) * (globeRadius + 0.015);
      const z = Math.cos(phi) * (globeRadius + 0.015);
      
      citiesPositions[i * 3] = x;
      citiesPositions[i * 3 + 1] = y;
      citiesPositions[i * 3 + 2] = z;
    }
    
    citiesGeometry.setAttribute('position', new THREE.BufferAttribute(citiesPositions, 3));
    
    const citiesMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.02,
      transparent: true
    });
    
    const cities = new THREE.Points(citiesGeometry, citiesMaterial);
    scene.add(cities);
    
    // Ajouter des connexions entre certaines villes
    const connectionsCount = 30;
    const connectionsMaterial = new THREE.LineBasicMaterial({
      color: 0xaaaaff,
      transparent: true,
      opacity: 0.5
    });
    
    for (let i = 0; i < connectionsCount; i++) {
      const index1 = Math.floor(Math.random() * citiesCount);
      const index2 = Math.floor(Math.random() * citiesCount);
      
      const connectionGeometry = new THREE.BufferGeometry();
      const points = [
        new THREE.Vector3(
          citiesPositions[index1 * 3],
          citiesPositions[index1 * 3 + 1],
          citiesPositions[index1 * 3 + 2]
        ),
        new THREE.Vector3(
          citiesPositions[index2 * 3],
          citiesPositions[index2 * 3 + 1],
          citiesPositions[index2 * 3 + 2]
        )
      ];
      connectionGeometry.setFromPoints(points);
      
      const connection = new THREE.Line(connectionGeometry, connectionsMaterial);
      scene.add(connection);
    }
    
    // Lumière ambiante
    const ambientLight = new THREE.AmbientLight(0x404040, 1);
    scene.add(ambientLight);
    
    // Lumière directionnelle
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);
    
    // Animation de la lumière qui se déplace
    const movingLight = new THREE.PointLight(0x6C63FF, 1, 10);
    movingLight.position.set(2, 0, 2);
    scene.add(movingLight);
    
    gsap.to(movingLight.position, {
      x: -2,
      duration: 7,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true
    });
    
    // Animation de l'atmosphère
    const atmosphereGeometry = new THREE.SphereGeometry(globeRadius * 1.1, 64, 64);
    const atmosphereMaterial = new THREE.MeshPhongMaterial({
      color: 0x6C63FF,
      transparent: true,
      opacity: 0.1,
      side: THREE.BackSide
    });
    
    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    scene.add(atmosphere);
    
    gsap.to(atmosphere.scale, {
      x: 1.05,
      y: 1.05,
      z: 1.05,
      duration: 2,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true
    });
    
    // Animation
    const animate = () => {
      requestAnimationFrame(animate);
      
      controls.update();
      renderer.render(scene, camera);
    };
    
    animate();
    
    // Handle window resize
    const handleResize = () => {
      if (!mountRef.current) return;
      
      const width = mountRef.current.clientWidth;
      const height = mountRef.current.clientHeight;
      
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    
    window.addEventListener('resize', handleResize);
    
    // Cleanup
    return () => {
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      window.removeEventListener('resize', handleResize);
      
      // Dispose resources
      globe.geometry.dispose();
      globe.material.dispose();
      cities.geometry.dispose();
      cities.material.dispose();
      atmosphere.geometry.dispose();
      atmosphere.material.dispose();
    };
  }, []);

  return (
    <div 
      ref={mountRef} 
      className="w-full h-full rounded-lg overflow-hidden shadow-xl"
    />
  );
};

export default GlobeAnimation;

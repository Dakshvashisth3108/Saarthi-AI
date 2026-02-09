"use client";

import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Color, Vector2, ShaderMaterial } from 'three';
import { Button } from "@/components/ui/button";
import { MoveRight } from 'lucide-react';
import Link from 'next/link';

// Shader code
const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec3 u_color_start;
  uniform vec3 u_color_end;

  varying vec2 vUv;

  // Simple noise function
  float hash(float n) { return fract(sin(n) * 43758.5453123); }
  float noise(vec2 x) {
    vec2 p = floor(x);
    vec2 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 57.0;
    return mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
               mix(hash(n + 57.0), hash(n + 58.0), f.x), f.y);
  }

  void main() {
    vec2 st = vUv;
    
    // Create flowing pattern
    float t = u_time * 0.1;
    float n = noise(st * 3.0 + vec2(t, t * 0.5));
    
    // Mix colors based on noise and uv
    vec3 color = mix(u_color_start, u_color_end, n + st.y * 0.5);
    
    // Add subtle glow
    float glow = smoothstep(0.3, 0.7, n);
    color += vec3(0.1) * glow;
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

function GradientMesh() {
    const meshRef = useRef<any>(null);

    const uniforms = useMemo(
        () => ({
            u_time: { value: 0.0 },
            u_resolution: { value: new Vector2() },
            u_color_start: { value: new Color('#f97316') }, // Orange-500
            u_color_end: { value: new Color('#eab308') },   // Yellow-500
        }),
        []
    );

    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.material.uniforms.u_time.value = state.clock.getElapsedTime();
        }
    });

    return (
        <mesh ref={meshRef}>
            <planeGeometry args={[10, 10, 32, 32]} />
            <shaderMaterial
                fragmentShader={fragmentShader}
                vertexShader={vertexShader}
                uniforms={uniforms}
            />
        </mesh>
    );
}

export function AnimatedShaderHero() {
    return (
        <div className="relative w-full h-[600px] overflow-hidden bg-background">
            {/* Background WebGL */}
            <div className="absolute inset-0 z-0">
                <Suspense fallback={<div className="w-full h-full bg-orange-100/20" />}>
                    {/* Use a Key to force re-mount on navigation if needed, though not critical here */}
                    <Canvas
                        camera={{ position: [0, 0, 2], fov: 75 }}
                        className="w-full h-full"
                        gl={{ alpha: true, antialias: true }}
                    >
                        <GradientMesh />
                    </Canvas>
                </Suspense>
            </div>

            {/* Content Overlay */}
            <div className="relative z-10 flex flex-col items-center justify-center h-full px-4 text-center">
                <div className="max-w-4xl space-y-8 animate-in fade-in zoom-in duration-1000 slide-in-from-bottom-10">
                    <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl md:text-7xl">
                        <span className="block text-foreground drop-shadow-sm">
                            File Government Forms
                        </span>
                        <span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-yellow-600 drop-shadow-sm">
                            Without Fear
                        </span>
                    </h1>

                    <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground/90 font-medium">
                        Saarthi AI guides you step-by-step, validates your inputs, and prevents costly mistakes before submission.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8">
                        <Button asChild size="lg" className="h-12 px-8 text-base shadow-lg bg-orange-600 hover:bg-orange-700 text-white border-none transition-transform hover:scale-105">
                            <Link href="/gov-form">
                                Start Filing <MoveRight className="ml-2 w-4 h-4" />
                            </Link>
                        </Button>

                        <Button asChild variant="outline" size="lg" className="h-12 px-8 text-base bg-white/80 backdrop-blur-sm border-orange-200 hover:bg-orange-50 hover:text-orange-700 transition-transform hover:scale-105">
                            <Link href="#how-it-works">
                                See How It Works
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Decorative gradient overlay at bottom to blend with next section */}
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent z-20 pointer-events-none" />
        </div>
    );
}

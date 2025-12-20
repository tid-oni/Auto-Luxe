import { useInView } from "react-intersection-observer";
import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";

interface LazyCanvasProps extends React.ComponentProps<typeof Canvas> {
  children: React.ReactNode;
}

export default function LazyCanvas({ children, ...props }: LazyCanvasProps) {
  const { ref, inView } = useInView({
    triggerOnce: false,
    threshold: 0,
    rootMargin: "200px 0px", // Preload a bit before entering viewport
  });

  return (
    <div ref={ref} className="w-full h-full">
      {inView && (
        <Suspense fallback={null}>
          <Canvas {...props}>
            {children}
          </Canvas>
        </Suspense>
      )}
    </div>
  );
}

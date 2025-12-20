import { useInView } from "react-intersection-observer";
import { Canvas } from "@react-three/fiber";

interface LazyCanvasProps extends React.ComponentProps<typeof Canvas> {
  children: React.ReactNode;
}

export default function LazyCanvas({ children, ...props }: LazyCanvasProps) {
  const { ref, inView } = useInView({
    triggerOnce: true, // Keep mounted once loaded to prevent context trashing
    threshold: 0,
    rootMargin: "200px 0px",
  });

  return (
    <div ref={ref} className="w-full h-full">
      {inView ? (
        <Canvas {...props}>
          {children}
        </Canvas>
      ) : null}
    </div>
  );
}

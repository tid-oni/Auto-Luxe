import { useEffect, useRef } from "react";
import Matter from "matter-js";
import { motion } from "framer-motion";
import RevealText from "@/components/RevealText";

export default function PhysicsSection() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);

  useEffect(() => {
    if (!sceneRef.current) return;

    // Module aliases
    const Engine = Matter.Engine,
      Render = Matter.Render,
      Runner = Matter.Runner,
      Bodies = Matter.Bodies,
      Composite = Matter.Composite,
      Mouse = Matter.Mouse,
      MouseConstraint = Matter.MouseConstraint,
      Events = Matter.Events;

    // Create engine
    const engine = Engine.create();
    engineRef.current = engine;

    // Create renderer
    const width = sceneRef.current.clientWidth;
    const height = sceneRef.current.clientHeight;

    const render = Render.create({
      element: sceneRef.current,
      engine: engine,
      options: {
        width,
        height,
        background: "transparent",
        wireframes: false,
        pixelRatio: window.devicePixelRatio,
      },
    });
    renderRef.current = render;

    // Create bodies
    const wallOptions = { 
      isStatic: true, 
      render: { fillStyle: "transparent" } 
    };
    
    const ground = Bodies.rectangle(width / 2, height + 50, width, 100, wallOptions);
    const leftWall = Bodies.rectangle(-50, height / 2, 100, height, wallOptions);
    const rightWall = Bodies.rectangle(width + 50, height / 2, 100, height, wallOptions);

    // Dynamic bodies (Falling shapes/text blocks)
    const shapes = [];
    const colors = ["#7c3aed", "#ffffff", "#2563eb", "#333333"];
    
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * width;
      const y = Math.random() * -500; // Start above screen
      const size = 40 + Math.random() * 40;
      const color = colors[Math.floor(Math.random() * colors.length)];
      
      let body;
      const randomType = Math.random();
      
      if (randomType < 0.33) {
        body = Bodies.circle(x, y, size / 2, {
          restitution: 0.9,
          render: { fillStyle: color }
        });
      } else if (randomType < 0.66) {
        body = Bodies.rectangle(x, y, size, size, {
          restitution: 0.9,
          render: { fillStyle: color }
        });
      } else {
        body = Bodies.polygon(x, y, 3 + Math.floor(Math.random() * 3), size / 2, {
          restitution: 0.9,
          render: { fillStyle: color }
        });
      }
      
      shapes.push(body);
    }

    Composite.add(engine.world, [ground, leftWall, rightWall, ...shapes]);

    // Add mouse control
    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.2,
        render: {
          visible: false,
        },
      },
    });

    Composite.add(engine.world, mouseConstraint);

    // Keep the mouse in sync with rendering
    render.mouse = mouse;

    // Run the engine
    Render.run(render);
    
    // Create runner
    const runner = Runner.create();
    runnerRef.current = runner;
    Runner.run(runner, engine);

    // Resize handler
    const handleResize = () => {
      if (!sceneRef.current || !renderRef.current) return;
      
      const newWidth = sceneRef.current.clientWidth;
      const newHeight = sceneRef.current.clientHeight;

      renderRef.current.canvas.width = newWidth;
      renderRef.current.canvas.height = newHeight;
      
      Matter.Body.setPosition(ground, { x: newWidth / 2, y: newHeight + 50 });
      Matter.Body.setPosition(rightWall, { x: newWidth + 50, y: newHeight / 2 });
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      Render.stop(render);
      Runner.stop(runner);
      if (render.canvas) render.canvas.remove();
    };
  }, []);

  return (
    <section className="relative h-screen w-full bg-black overflow-hidden flex flex-col items-center justify-center">
      <div className="absolute inset-0 z-0" ref={sceneRef} />
      
      <div className="relative z-10 pointer-events-none text-center mix-blend-difference px-4">
         <RevealText 
          text="INTERACTIVE" 
          className="text-6xl md:text-9xl font-display font-bold text-white mb-4"
          char={true}
        />
        <RevealText 
          text="PHYSICS" 
          className="text-6xl md:text-9xl font-display font-bold text-white"
          char={true}
          delay={0.2}
        />
        <motion.p 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-8 text-white/60 font-mono text-sm tracking-widest uppercase"
        >
          Drag and throw the shapes
        </motion.p>
      </div>
    </section>
  );
}

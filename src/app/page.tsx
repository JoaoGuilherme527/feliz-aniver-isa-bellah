"use client";

import { motion, Variants, MotionConfig } from "framer-motion";
import { useState, useEffect, useRef } from "react";

// Interactive ScratchCard Component using HTML5 Canvas
function ScratchCard({ prizeText }: { prizeText: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScratching, setIsScratching] = useState(false);

  // ResizeObserver handles dynamic layout shifts and updates canvas dimensions instantly without stretching
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        if (width === 0 || height === 0) continue;

        canvas.width = width;
        canvas.height = height;

        ctx.fillStyle = "#e4e4e7"; // zinc-200
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = "italic 11px sans-serif";
        ctx.fillStyle = "#a1a1aa"; // zinc-400
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("", canvas.width / 2, canvas.height / 2);
      }
    });

    resizeObserver.observe(canvas.parentElement || canvas);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Global mouse/touch dragging handler
  useEffect(() => {
    if (!isScratching) return;

    const handleWindowMove = (e: MouseEvent | TouchEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      let clientX, clientY;

      if ("touches" in e) {
        if (e.touches.length === 0) return;
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      // Convert page viewport coordinate to canvas resolution coordinates
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;

      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
    };

    const handleWindowUp = () => {
      setIsScratching(false);
    };

    window.addEventListener("mousemove", handleWindowMove);
    window.addEventListener("mouseup", handleWindowUp);
    window.addEventListener("touchmove", handleWindowMove, { passive: false });
    window.addEventListener("touchend", handleWindowUp);
    window.addEventListener("touchcancel", handleWindowUp);

    return () => {
      window.removeEventListener("mousemove", handleWindowMove);
      window.removeEventListener("mouseup", handleWindowUp);
      window.removeEventListener("touchmove", handleWindowMove);
      window.removeEventListener("touchend", handleWindowUp);
      window.removeEventListener("touchcancel", handleWindowUp);
    };
  }, [isScratching]);

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsScratching(true);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ("touches" in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <div className="relative w-2/3 min-h-[72px] rounded-md overflow-hidden shadow-inner flex items-center justify-center p-3 select-none text-center">
      <span className="text-lg sm:text-lg font-semibold text-red-700 leading-normal font-sans">
        {prizeText}
      </span>
      <canvas
        ref={canvasRef}
        onMouseDown={handleStart}
        onTouchStart={handleStart}
        className="absolute inset-0 w-full h-full cursor-crosshair touch-none rounded-md"
      />
    </div>
  );
}

interface GlitterParticle {
  id: number;
  isStar: boolean;
  style: React.CSSProperties;
  animate: any;
  transition: any;
}

export default function Home() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [cardZIndex, setCardZIndex] = useState(2);
  const [flapZIndex, setFlapZIndex] = useState(10);
  const [glitters, setGlitters] = useState<GlitterParticle[]>([]);

  // Gentle wiggling and floating animation when closed
  const wiggleVariants: Variants = {
    closed: {
      y: [0, -6, 2, -4, 0],
      rotate: [0, -1.5, 1, -1, 0],
      transition: {
        duration: 3,
        repeat: Infinity,
        repeatType: "mirror" as const,
        ease: "easeInOut",
      },
    },
    open: {
      y: 0,
      rotate: 0,
      transition: {
        duration: 0.4,
        ease: "easeOut",
      },
    },
  };

  // Generate glitter particles on open
  useEffect(() => {
    if (isOpen) {
      const newGlitters = Array.from({ length: 75 }).map((_, i) => {
        const angle = (Math.PI * (15 + Math.random() * 150)) / 180; // wide range of angles pointing left & right (15 to 165 deg)
        const duration = 4.5 + Math.random() * 3.0; // prolonged fall (4.5s to 7.5s)
        const delay = 6 + Math.random() * 1.5; // spread out birth to make the effect feel continuous

        // Arc calculation (Gravity simulation)
        const peakDist = 70 + Math.random() * 110;
        const peakX = Math.cos(angle) * peakDist;
        const peakY = -130 - Math.random() * 150; // upward trajectory peak

        const endDist = peakDist * (1.6 + Math.random() * 1.2);
        const endX = Math.cos(angle) * endDist;
        const endY = 300 + Math.random() * 250; // falling down past the envelope'

        const size = 3 + Math.random() * 5; // tiny sparkles, 3px to 8px
        const isStar = true;

        return {
          id: i,
          isStar,
          style: {
            position: "absolute" as const,
            left: "50%",
            top: "50%",
            width: `${size}px`,
            height: `${size}px`,
            backgroundColor: "transparent",
            color: "#ffffff",
            pointerEvents: "none" as const,
            zIndex: 35,
            transform: "translate(-50%, -50%)",
          },
          animate: {
            x: ["0px", `${peakX}px`, `${endX}px`],
            y: ["0px", `${peakY}px`, `${endY}px`],
            scale: [0, 1.3, 1.2, 0.6, 0],
            rotate: [0, 360 + Math.random() * 720],
          },
          transition: {
            duration: duration,
            delay: delay,
            x: {
              ease: ["easeOut", "easeIn"],
              times: [0, 0.4, 1],
            },
            y: {
              ease: ["easeOut", "easeIn"],
              times: [0, 0.4, 1],
            },
            scale: {
              ease: "easeInOut",
              times: [0, 0.2, 0.6, 0.8, 1],
            },
            rotate: {
              ease: "linear",
            }
          },
        };
      });
      setGlitters(newGlitters);
    } else {
      setGlitters([]);
    }
  }, [isOpen]);


  // Synchronize zIndex swap exactly at the animation peaks/phases
  useEffect(() => {
    let cardTimer: NodeJS.Timeout;
    let flapTimer: NodeJS.Timeout;

    if (isOpen) {
      cardTimer = setTimeout(() => {
        setCardZIndex(20);
      }, 1300);

      flapTimer = setTimeout(() => {
        setFlapZIndex(1);
      }, 600);
    } else {
      if (hasInteracted) {
        cardTimer = setTimeout(() => {
          setCardZIndex(2);
        }, 2000);

        flapTimer = setTimeout(() => {
          setFlapZIndex(10);
        }, 2400);
      } else {
        setCardZIndex(2);
        setFlapZIndex(10);
      }
    }

    return () => {
      clearTimeout(cardTimer);
      clearTimeout(flapTimer);
    };
  }, [isOpen, hasInteracted]);

  return (
    <MotionConfig reducedMotion="never">
      <main className="relative w-full min-h-screen overflow-hidden font-sans">
        {/* Background gradients and noise */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-100 via-gray-400 to-gray-500" />
        <div className="absolute inset-0 bg-gradient-to-tr from-pink-200/30 via-blue-200/20 to-green-200/30 mix-blend-overlay" />

        <div
          className="absolute inset-0 opacity-40 mix-blend-color-burn pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
          }}
        />

        {/* Glittering Stars */}
        <div className="absolute inset-0 pointer-events-none">
          <svg className="absolute top-[15%] left-[20%] w-4 h-4 text-white animate-pulse" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" />
          </svg>
          <svg className="absolute top-[25%] left-[75%] w-5 h-5 text-pink-100 animate-[pulse_2s_ease-in-out_infinite]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" />
          </svg>
          <svg className="absolute top-[65%] left-[12%] w-3 h-3 text-blue-100 animate-[pulse_1.5s_ease-in-out_infinite]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" />
          </svg>
          <svg className="absolute top-[80%] left-[85%] w-4 h-4 text-white animate-pulse delay-75" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" />
          </svg>
          <svg className="absolute top-[45%] left-[50%] w-3 h-3 text-green-100 animate-[pulse_2.5s_ease-in-out_infinite]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" />
          </svg>
        </div>

        {/* Content Layer (Envelope Container) */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 sm:p-6">
          {/* Interactive Envelope Container */}
          <motion.div
            variants={wiggleVariants}
            animate={isOpen ? "open" : "closed"}
            whileHover={!isOpen ? { scale: 1.03, rotate: 1 } : {}}
            onTouchStart={() => {
              if (!isOpen) {
                setIsOpen(true);
                setHasInteracted(true);
              }
            }}
            onClick={() => {
              if (!isOpen) {
                setIsOpen(true);
                setHasInteracted(true);
              }
            }}
            className="relative w-[340px] h-[238px] sm:w-[400px] sm:h-[280px] cursor-pointer select-none"
            style={{ perspective: "1000px" }}
          >
            {/* Transparent click/tap overlay for 100% mobile touch reliability, aligned exactly with the Wax Seal */}
            {!isOpen && (
              <div
                className="absolute left-1/2 bottom-[-22px] -translate-x-1/2 z-[99999] cursor-pointer w-16 h-16 rounded-full bg-black/0"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  setIsOpen(true);
                  setHasInteracted(true);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(true);
                  setHasInteracted(true);
                }}
              />
            )}

          {/* Glitter particles shooting out */}
          {glitters.map((g) => (
            <motion.div
              key={g.id}
              style={g.style}
              animate={g.animate}
              transition={g.transition}
            >
              {g.isStar && (
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                  <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
                </svg>
              )}
            </motion.div>
          ))}

          {/* 1. Envelope Back Background (the inside lining) */}
          <div className="absolute inset-0 bg-[#cfa997] rounded-xl shadow-2xl shadow-black/15 overflow-hidden">
            {/* Inner shadow representing depth inside */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/5 to-transparent" />
          </div>

          {/* 2. Top Flap (animated folding - declared early in DOM to be behind card when open) */}
          <motion.div
            style={{
              zIndex: flapZIndex,
              transformStyle: "preserve-3d"
            }}
            initial={{ rotateX: 0 }}
            animate={{
              rotateX: isOpen ? -180 : 0,
            }}
            transition={{
              duration: !hasInteracted ? 0 : 0.6,
              delay: !hasInteracted ? 0 : (isOpen ? 0 : 2.4),
              ease: "easeInOut",
            }}
            className="absolute top-0 left-0 w-full h-[50%] origin-top pointer-events-none"
          >
            {/* Front SVG */}
            <svg
              className="absolute inset-0 w-full h-[200%]"
              style={{
                filter: "drop-shadow(0px 8px 6px rgba(0,0,0,0.12))",
                backfaceVisibility: "hidden",
              }}
              viewBox="0 0 400 280"
            >
              <path
                d="M 0,0 L 160,115 C 180,135 220,135 240,115 L 400,0 Z"
                fill="#e3cbbf"
              />
            </svg>

            {/* Wax Seal (Selo de Cera) */}
            <div
              className="absolute left-1/2 bottom-[-22px] w-16 h-16 group pointer-events-auto"
              style={{
                transform: "translateX(-50%) translateZ(2px)",
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
                zIndex: 9999,
              }}
            >
              {/* 1. Sombra projetada na página */}
              <div className="absolute inset-1 bg-black/45 blur-md rounded-full translate-y-1.5 opacity-70 group-hover:translate-y-2 transition-transform duration-500" />

              {/* 2. Borda externa orgânica (O excesso de cera derretida) */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#a61c1c] via-[#850b0b] to-[#4a0404] rounded-[48%_52%_45%_55%/53%_49%_55%_47%] shadow-[inset_0_0_6px_#3d0202]">
                {/* Reflexo especular 1 */}
                <div className="absolute inset-0 rounded-[48%_52%_45%_55%/53%_49%_55%_47%] bg-gradient-to-tl from-transparent via-transparent to-white/20 mix-blend-overlay" />

                {/* Gotas de cera escorrendo */}
                <div className="absolute bottom-[-3px] left-[45%] w-2.5 h-3.5 bg-[#6b0606] rounded-[50%_50%_45%_55%] shadow-[inset_-0.5px_-0.5px_1px_rgba(0,0,0,0.5)]" />
                <div className="absolute bottom-[-1.5px] right-[30%] w-1.5 h-2 bg-[#4a0404] rounded-full" />

                {/* 3. Depressão central */}
                <div className="absolute inset-2 bg-gradient-to-br from-[#4a0404] to-[#850b0b] rounded-full shadow-[inset_1px_2px_4px_rgba(0,0,0,0.8),_inset_-1px_-1px_2px_rgba(255,255,255,0.2)] flex items-center justify-center border border-[#3d0202]">
                  {/* Letra 'I' com efeito de Baixo-Relevo */}
                  <span
                    className="text-2xl font-serif font-bold text-[#750a0a] select-none leading-none"
                    style={{
                      textShadow:
                        "-0.5px -0.5px 1px rgba(0,0,0,0.9), 0.5px 0.5px 1.5px rgba(255,255,255,0.25)",
                    }}
                  >
                    I
                  </span>

                  {/* Simulação de pequenas bolhas de ar na cera */}
                  <div className="absolute top-1.5 left-2.5 w-0.5 h-0.5 bg-[#850b0b] rounded-full shadow-[inset_-0.2px_-0.2px_0.5px_rgba(0,0,0,0.7),_0.2px_0.2px_0.5px_rgba(255,255,255,0.3)]" />
                  <div className="absolute bottom-2 right-3 w-0.5 h-0.5 bg-[#850b0b] rounded-full shadow-[inset_-0.2px_-0.2px_0.5px_rgba(0,0,0,0.7),_0.2px_0.2px_0.5px_rgba(255,255,255,0.3)]" />
                  <div className="absolute top-3 right-2.5 w-0.5 h-0.5 bg-[#850b0b] rounded-full shadow-[inset_-0.2px_-0.2px_0.5px_rgba(0,0,0,0.7),_0.2px_0.2px_0.5px_rgba(255,255,255,0.3)]" />
                  <div className="absolute bottom-3 left-2 w-0.5 h-0.5 bg-[#850b0b] rounded-full shadow-[inset_-0.2px_-0.2px_0.5px_rgba(0,0,0,0.7),_0.2px_0.2px_0.5px_rgba(255,255,255,0.3)]" />
                </div>
              </div>

              {/* 4. Reflexo de Luz Focada */}
              <div className="absolute top-0.5 left-1 w-7 h-2.5 border-t border-white/30 rounded-[50%] blur-[0.5px] -rotate-12 pointer-events-none" />
              <div className="absolute bottom-2 right-2 w-4 h-2 border-b border-white/20 rounded-[50%] blur-[0.5px] -rotate-12 pointer-events-none" />
            </div>

            {/* Back Face (visible when open / flipped) */}
            <svg
              className="absolute inset-0 w-full h-[200%]"
              style={{
                transform: "rotateX(180deg) rotate(180deg)",
                backfaceVisibility: "hidden",
              }}
              viewBox="0 0 400 280"
            >
              <path
                d="M 0,0 L 160,115 C 180,135 220,135 240,115 L 400,0 Z"
                fill="#d4b7aa"
              />
            </svg>
          </motion.div>

          {/* 3. The Clean White Card (slides out and unfolds in 3D) */}
          <motion.div
            style={{
              zIndex: cardZIndex,
              pointerEvents: isOpen ? "auto" : "none",
              left: "50%",
              x: "-50%",
              transformStyle: "preserve-3d"
            }}
            initial={{ y: 0, width: "88%" }}
            animate={
              !hasInteracted
                ? { y: 0, width: "88%" }
                : isOpen
                  ? {
                    y: [0, 0, -240, 0],
                    width: "90vw",
                  }
                  : {
                    y: 0,
                    width: "88%",
                  }
            }
            transition={
              !hasInteracted
                ? { duration: 0 }
                : {
                  y: { duration: 2.0, times: [0, 0.3, 0.65, 1], ease: "easeInOut" },
                  width: { duration: 0.9, delay: 1.3, ease: [0.25, 1, 0.5, 1] },
                }
            }
            className="absolute bottom-6 bg-[#faf8f5] shadow-md flex flex-col justify-center items-center border-x border-zinc-100 max-w-[420px] h-[80%]"
          >
            {/* Top Section (unfolds upwards) */}
            <motion.div
              style={{
                transformStyle: "preserve-3d"
              }}
              initial={{ rotateX: -180 }}
              animate={{
                rotateX: isOpen ? 0 : -180,
              }}
              transition={{
                duration: !hasInteracted ? 0 : 0.7,
                delay: !hasInteracted ? 0 : (isOpen ? 2.0 : 0),
                ease: "easeOut",
              }}
              className="absolute bottom-full left-0 w-full h-full bg-[#faf8f5] border-x border-t border-zinc-100 rounded-t-sm origin-bottom p-4 sm:p-5 flex flex-col justify-center items-center shadow-md shadow-black/5 select-none"
            >
              {/* Content of Top Section (hidden when folded with opacity 0) */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: isOpen ? 1 : 0 }}
                transition={{
                  duration: !hasInteracted ? 0 : 0.3,
                  delay: !hasInteracted ? 0 : (isOpen ? 2.3 : 0),
                }}
                className="flex flex-col items-center justify-center"
              >
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-amber-800 italic text-center tracking-wide">
                  Querida Isah,
                </h2>
                <div className="w-16 h-[1px] bg-amber-200 mt-2" />
              </motion.div>
            </motion.div>

            {/* Middle Section (Stationary base with custom message blocks) */}
            <div className="w-full h-full flex flex-col justify-center items-stretch text-left p-4 sm:p-5 select-none bg-[#faf8f5]">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: isOpen ? 1 : 0 }}
                transition={{
                  duration: !hasInteracted ? 0 : 0.3,
                  delay: !hasInteracted ? 0 : (isOpen ? 2.0 : 0),
                }}
                className="flex flex-col gap-3 justify-center h-full"
              >
                {/* Message 1 */}
                <div className="flex flex-col">
                  <p className="text-zinc-700 font-sans text-[10px] sm:text-[11px] leading-relaxed">
                    "Amiga, você é uma das pessoas mais especiais da minha vida. Obrigada por todo carinho, companhia e por estar sempre comigo. Te amo muito 💖"
                  </p>
                  <span className="text-[9px] sm:text-[10px] font-bold text-amber-800 font-sans mt-0.5 self-end">
                    — TRINDADE, Bárbara
                  </span>
                </div>

                {/* Divider */}
                <div className="w-full h-[1px] bg-zinc-200/55" />

                {/* Message 2 */}
                <div className="flex flex-col">
                  <p className="text-zinc-700 font-sans text-[10px] sm:text-[11px] leading-relaxed">
                    "Isah, obrigada pela parceria de todos esses anos, que seus 22 seja uma fase repleta de novas experiências, tempo de quality, e muito Direito. Te amo amiga, receba esse presente com carinho."
                  </p>
                  <span className="text-[9px] sm:text-[10px] font-bold text-amber-800 font-sans mt-0.5 self-end">
                    — TARRAGÔ, Thalita
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Bottom Section (unfolds downwards with minimal scratchcard) */}
            <motion.div
              style={{
                transformStyle: "preserve-3d"
              }}
              initial={{ rotateX: 180 }}
              animate={{
                rotateX: isOpen ? 0 : 180,
              }}
              transition={{
                duration: !hasInteracted ? 0 : 0.7,
                delay: !hasInteracted ? 0 : (isOpen ? 2.7 : 0),
                ease: "easeOut",
              }}
              className="absolute top-full left-0 w-full h-full bg-[#faf8f5] border-x border-b border-zinc-100 rounded-b-sm origin-top p-4 sm:p-5 flex flex-col justify-center items-center shadow-md shadow-black/5 select-none"
            >
              {/* Content of Bottom Section (hidden when folded with opacity 0) */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: isOpen ? 1 : 0 }}
                transition={{
                  duration: !hasInteracted ? 0 : 0.3,
                  delay: !hasInteracted ? 0 : (isOpen ? 3.0 : 0),
                }}
                className="w-full flex flex-col justify-center gap-2"
              >
                <span className="text-zinc-700 font-sans text-[10px] sm:text-[11px] leading-relaxed text-center">
                  Você ganhou um presente especial!
                </span>

                <div className="w-full flex items-center justify-center">
                  {/*<ScratchCard prizeText="Você ganhou um vale pre=[sente no valor de R$ 200,00 para comprar seu uniforme de futura advogata" />*/}
                  <ScratchCard prizeText="R$ 200,00" />
                </div>

                <p className="text-[8px] sm:text-[9px] text-zinc-400 italic text-center">
                  Passe o dedo para raspar e descobrir o valor!
                </p>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* 4. Left Flap */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 3 }}
            viewBox="0 0 400 280"
          >
            <path d="M 0,0 L 195,140 L 0,280 Z" fill="#dfc3b7" />
          </svg>

          {/* 5. Right Flap */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 3 }}
            viewBox="0 0 400 280"
          >
            <path d="M 400,0 L 205,140 L 400,280 Z" fill="#dfc3b7" />
          </svg>

          {/* 6. Bottom Flap */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{
              zIndex: 4,
              filter: "drop-shadow(0px -3px 4px rgba(0,0,0,0.04))",
            }}
            viewBox="0 0 400 280"
          >
            <path d="M 0,280 L 200,130 L 400,280 Z" fill="#e1c5b9" />
          </svg>
        </motion.div>

        <h1 className="text-gray-100/50 font-medium text-shadow-sm absolute bottom-5 w-full left-1/2 transform -translate-x-1/2 text-center">Brincadeirinha gostosa feita por, João Guilherme</h1>

      </div>
    </main>
  </MotionConfig>
);
}

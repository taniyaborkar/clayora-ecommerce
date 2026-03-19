import { motion } from 'framer-motion'

export default function HeroSection() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_center,_#322A24_0%,_#171513_100%)] text-[#F4F1EC] relative overflow-hidden flex flex-col justify-center">

      {/* ── HERO CONTENT ────────────────────────────────── */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 py-32">

        {/* Logo */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="font-serif text-5xl md:text-6xl lg:text-7xl mb-8 tracking-wider text-[#F4F1EC]"
        >
          Clay<span className="text-[#C08A6A]">ora</span>
        </motion.h1>

        {/* Overline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-[#C08A6A] text-xs md:text-sm tracking-[0.3em] uppercase font-sans mb-12"
        >
          — HANDCRAFTED WITH LOVE —
        </motion.p>

        {/* Main Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-center mb-8"
        >
          <h2 className="font-serif text-5xl md:text-6xl lg:text-7xl xl:text-8xl leading-tight mb-2 text-[#F4F1EC]">
            Where Clay Meets
          </h2>
          <h2 className="font-serif text-5xl md:text-6xl lg:text-7xl xl:text-8xl leading-tight text-[#C08A6A] italic font-light">
            Timeless Elegance
          </h2>
        </motion.div>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="text-center font-sans text-sm md:text-base leading-relaxed text-[#F4F1EC]/60 max-w-2xl mx-auto"
        >
          Discover the art of ceramic craftsmanship through our curated collection of
          handmade pieces. Each creation tells a story of dedication, skill, and timeless beauty.
        </motion.p>
      </div>

      {/* ── STATS SECTION ───────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="relative z-10 px-6 pb-16"
      >
        {/* Divider Line */}
        <div className="w-full h-px bg-[#F4F1EC]/10 mb-12 max-w-6xl mx-auto" />

        {/* Stats Grid */}
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-8 md:gap-16 text-center">
          {/* Stat 1 */}
          <div>
            <div className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#F4F1EC] mb-2">
              500<span className="text-[#C08A6A]">+</span>
            </div>
            <div className="text-[10px] md:text-xs tracking-[0.2em] uppercase text-[#F4F1EC]/50 font-sans">
              Pieces Crafted
            </div>
          </div>

          {/* Stat 2 */}
          <div>
            <div className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#F4F1EC] mb-2 flex items-center justify-center gap-1">
              4.9<span className="text-[#C08A6A] text-3xl md:text-4xl">★</span>
            </div>
            <div className="text-[10px] md:text-xs tracking-[0.2em] uppercase text-[#F4F1EC]/50 font-sans">
              Customer Rating
            </div>
          </div>

          {/* Stat 3 */}
          <div>
            <div className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#F4F1EC] mb-2">
              100<span className="text-[#C08A6A]">%</span>
            </div>
            <div className="text-[10px] md:text-xs tracking-[0.2em] uppercase text-[#F4F1EC]/50 font-sans">
              Handmade
            </div>
          </div>
        </div>
      </motion.div>

      {/* Background Decorative Elements (optional subtle texture) */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-[#C08A6A] blur-3xl" />
        <div className="absolute bottom-32 right-20 w-96 h-96 rounded-full bg-[#F4F1EC] blur-3xl" />
      </div>
    </div>
  )
}

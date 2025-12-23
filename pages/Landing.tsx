import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Zap, Image as ImageIcon } from 'lucide-react';
import { Button } from '../components/Button';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';

export const Landing: React.FC = () => {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
           <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white dark:to-black z-10"></div>
           {/* Placeholder for a nice architectural background image */}
           <img 
             src="/images/hero_image.png" 
             alt="Modern Interior" 
             className="w-full h-full object-cover opacity-80"
           />
        </div>

        <div className="relative z-20 container mx-auto px-4 flex justify-center">
          <div className="backdrop-blur-md bg-white/15 dark:bg-black/40 border border-white/20 dark:border-white/10 p-8 md:p-12 rounded-3xl shadow-xl max-w-4xl w-full text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 text-black dark:text-white drop-shadow-sm"
            >
              Reimagine Your Space <br/> with AI Precision
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-xl md:text-2xl text-neutral-800 dark:text-neutral-200 mb-10 max-w-2xl mx-auto font-medium"
            >
              Upload a photo. Describe your vision. <br/> Watch your room transform instantly.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex gap-4 justify-center"
            >
              <Link to="/signup">
                <Button className="h-14 px-8 text-lg shadow-lg">Start Remodeling Free <ArrowRight className="ml-2 w-5 h-5"/></Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-white dark:bg-black">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 tracking-tight dark:text-white">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { icon: <ImageIcon size={32}/>, title: "1. Upload", desc: "Snap a photo of your current room and upload it." },
              { icon: <Layers size={32}/>, title: "2. Customize", desc: "Upload material inspirations or just describe your style." },
              { icon: <Zap size={32}/>, title: "3. Generate", desc: "Our AI completely remodels the space in seconds." }
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                whileHover={{ y: -10 }}
                className="flex flex-col items-center text-center p-8 border border-neutral-100 dark:border-neutral-800 hover:border-black dark:hover:border-white transition-colors"
              >
                <div className="mb-6 p-4 bg-neutral-50 dark:bg-neutral-900 rounded-full dark:text-white">{item.icon}</div>
                <h3 className="text-xl font-bold mb-3 dark:text-white">{item.title}</h3>
                <p className="text-neutral-500 dark:text-neutral-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Before/After Showcase */}
      <section className="py-24 bg-neutral-50 dark:bg-neutral-900 border-t border-neutral-100 dark:border-neutral-800">
        <div className="container mx-auto px-4">
           <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 tracking-tight text-black dark:text-white">See the Transformation</h2>
           
           <div className="grid md:grid-cols-2 gap-12">
             {/* Bathroom Example */}
             <div className="space-y-6">
                                 <BeforeAfterSlider 
                                  className="aspect-[4/3] shadow-2xl"
                                  originalUrl="/images/bathroom_original.png"
                                  generatedUrl="/images/bathroom_generated.png"                />
                <div className="text-center">
                   <h3 className="text-xl font-bold text-black dark:text-white mb-2">Modern Spa Bathroom</h3>
                   <p className="text-neutral-500 dark:text-neutral-400">From dated beige tiles to a clean, minimalist white marble sanctuary.</p>
                </div>
             </div>

             {/* Kitchen Example */}
             <div className="space-y-6">
                 <BeforeAfterSlider 
                  className="aspect-[4/3] shadow-2xl"
                  originalUrl="/images/kitchen_original.png"
                  generatedUrl="/images/kitchen_generated.png"
                />
                <div className="text-center">
                   <h3 className="text-xl font-bold text-black dark:text-white mb-2">Open Concept Kitchen</h3>
                   <p className="text-neutral-500 dark:text-neutral-400">Reimagining a cramped cooking space into an airy, light-filled chef's kitchen.</p>
                </div>
             </div>
           </div>

           <div className="mt-12 text-center">
              <Link to="/signup">
                <Button variant="outline" className="px-8">Try it on your room</Button>
              </Link>
           </div>
        </div>
      </section>

      {/* Feature Split */}
      <section className="py-24 bg-white dark:bg-black">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2">
             <img 
               src="/images/movie_room.png" 
               alt="After Remodel" 
               className="w-full h-auto grayscale hover:grayscale-0 transition-all duration-700 shadow-2xl rounded-lg"
             />
          </div>
          <div className="md:w-1/2 space-y-6">
             <h2 className="text-3xl md:text-4xl font-bold tracking-tight dark:text-white">Minimalist Design, Maximum Impact</h2>
             <p className="text-lg text-neutral-600 dark:text-neutral-300 font-light">
               Our engine understands architectural integrity. We don't just paste images; we re-render lighting, shadows, and textures to make your renovation ideas look photorealistic.
             </p>
             <ul className="space-y-3 mt-4">
               {["Real-time material swapping", "Lighting adjustment", "Style transfer", "High resolution output"].map((feat, i) => (
                 <li key={i} className="flex items-center gap-3 text-neutral-700 dark:text-neutral-300">
                   <div className="w-1.5 h-1.5 bg-black dark:bg-white rounded-full"></div>
                   {feat}
                 </li>
               ))}
             </ul>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 bg-neutral-50 dark:bg-neutral-900 border-t border-neutral-100 dark:border-neutral-800">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 tracking-tight dark:text-white">Simple Pricing</h2>
          <p className="text-neutral-500 dark:text-neutral-400 mb-12">Start for free. Upgrade for professional features.</p>
          
          <div className="p-8 border-2 border-black dark:border-white relative bg-white dark:bg-black">
             <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black dark:bg-white text-white dark:text-black px-4 py-1 text-sm font-medium">BETA ACCESS</span>
             <h3 className="text-2xl font-bold mb-2 dark:text-white">Free Tier</h3>
             <div className="text-5xl font-bold mb-6 dark:text-white">$0<span className="text-lg font-normal text-neutral-400">/mo</span></div>
             <ul className="text-left space-y-4 mb-8 max-w-xs mx-auto dark:text-white">
               <li className="flex gap-2 items-center"><Layers size={16}/> 5 Generations per day</li>
               <li className="flex gap-2 items-center"><Layers size={16}/> Standard Quality</li>
               <li className="flex gap-2 items-center"><Layers size={16}/> Save to History</li>
             </ul>
             <Link to="/signup">
                <Button className="w-full">Get Started Now</Button>
             </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
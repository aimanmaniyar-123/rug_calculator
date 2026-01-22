import React, { useState, useRef, useEffect } from 'react';
import { Upload, Palette, Ruler, DollarSign, RefreshCw, Layers, ArrowRight, MousePointer2, Lock, Info } from 'lucide-react';

export default function RugCalculator() {
  // --- 1. State Management ---
  const [uploadedImage, setUploadedImage] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  
  // IMMUTABLE Original Data (For Reference Box)
  const [originalData, setOriginalData] = useState({
    shape: '',
    colors: [],
    width: 0,
    height: 0,
    aspectRatio: 1
  });

  // MUTABLE Modified Data (For Editing)
  const [modShape, setModShape] = useState('rectangular');
  const [modColors, setModColors] = useState([]);
  const [modDimensions, setModDimensions] = useState({ width: 8, height: 10 });
  const [constructionType, setConstructionType] = useState('tufted');
  
  const [previewImage, setPreviewImage] = useState(null);
  const [activeColorIndex, setActiveColorIndex] = useState(0); 
  
  const fileInputRef = useRef(null);

  // --- 2. Expanded Data Sets ---
  
  const constructionOptions = [
    { 
      id: 'tufted', 
      name: 'Hand Tufted', 
      price: 35, 
      desc: 'Standard plush pile, cotton backing',
      textureOverlay: 'opacity-[0.05] bg-[url("https://www.transparenttextures.com/patterns/felt.png")]' 
    },
    { 
      id: 'handloom', 
      name: 'Handloom', 
      price: 45, 
      desc: 'Double knotted, horizontal striations',
      textureOverlay: 'opacity-[0.15] bg-[linear-gradient(0deg,rgba(0,0,0,0.1)_1px,transparent_1px)] bg-[size:100%_4px]' 
    },
    { 
      id: 'knotted', 
      name: 'Hand Knotted', 
      price: 85, 
      desc: 'Premium heirloom, 60-100 knots/in',
      textureOverlay: 'opacity-[0.1] bg-[url("https://www.transparenttextures.com/patterns/binding-dark.png")]' 
    },
    { 
      id: 'flatweave', 
      name: 'Flatweave / Kilim', 
      price: 28, 
      desc: 'No pile, thin, geometric weave',
      textureOverlay: 'opacity-[0.1] bg-[url("https://www.transparenttextures.com/patterns/woven.png")]' 
    },
    { 
      id: 'soumak', 
      name: 'Soumak', 
      price: 55, 
      desc: 'Braided texture, durable & thick',
      textureOverlay: 'opacity-[0.1] bg-[url("https://www.transparenttextures.com/patterns/diagmonds-light.png")]' 
    },
    { 
      id: 'shag', 
      name: 'High Pile Shag', 
      price: 40, 
      desc: 'Deep, fluffy, soft texture',
      textureOverlay: 'opacity-[0.2] blur-[0.5px]' 
    }
  ];

  const shapes = [
    { id: 'rectangular', name: 'Rectangular' },
    { id: 'square', name: 'Square' },
    { id: 'round', name: 'Round' },
    { id: 'runner', name: 'Runner' },
    { id: 'oval', name: 'Oval' },
    { id: 'octagon', name: 'Octagon' },
    { id: 'half-round', name: 'Half Round' },
    { id: 'irregular', name: 'Irregular/Organic' }
  ];

  const standardSizes = {
    rectangular: [
      { w: 2, h: 3 }, { w: 3, h: 5 }, { w: 4, h: 6 }, { w: 5, h: 7 }, { w: 5, h: 8 },
      { w: 6, h: 9 }, { w: 8, h: 10 }, { w: 9, h: 12 }, { w: 10, h: 14 }, { w: 12, h: 15 },
      { w: 12, h: 18 }, { w: 13, h: 22 }
    ],
    square: [
      { w: 3, h: 3 }, { w: 4, h: 4 }, { w: 5, h: 5 }, { w: 6, h: 6 }, 
      { w: 7, h: 7 }, { w: 8, h: 8 }, { w: 9, h: 9 }, { w: 10, h: 10 }, { w: 12, h: 12 }
    ],
    round: [
      { w: 3, h: 3 }, { w: 4, h: 4 }, { w: 5, h: 5 }, { w: 6, h: 6 }, 
      { w: 7, h: 7 }, { w: 8, h: 8 }, { w: 9, h: 9 }, { w: 10, h: 10 }, { w: 12, h: 12 }
    ],
    runner: [
      { w: 2.5, h: 6 }, { w: 2.5, h: 8 }, { w: 2.5, h: 10 }, { w: 2.5, h: 12 }, { w: 2.5, h: 14 },
      { w: 3, h: 8 }, { w: 3, h: 10 }, { w: 3, h: 12 }
    ],
    oval: [
      { w: 2, h: 3 }, { w: 5, h: 8 }, { w: 6, h: 9 }, { w: 8, h: 10 }, { w: 9, h: 12 }
    ],
    octagon: [
      { w: 6, h: 6 }, { w: 8, h: 8 }, { w: 10, h: 10 }
    ],
    'half-round': [
      { w: 4, h: 2 }, { w: 5, h: 2.5 }, { w: 6, h: 3 }
    ],
    irregular: [
      { w: 6, h: 9 }, { w: 8, h: 10 }, { w: 9, h: 12 }
    ]
  };

  const colorCategories = {
    naturals: {
      title: "Naturals & Earth",
      colors: [
        { name: 'Cream', hex: '#F2E8D5' }, { name: 'Ivory', hex: '#FFFFF0' }, { name: 'Oatmeal', hex: '#E0DCC8' },
        { name: 'Beige', hex: '#F5F5DC' }, { name: 'Sand', hex: '#C2B280' }, { name: 'Taupe', hex: '#8B8589' },
        { name: 'Camel', hex: '#C19A6B' }, { name: 'Tan', hex: '#D2B48C' }, { name: 'Cocoa', hex: '#D2691E' },
        { name: 'Brown', hex: '#654321' }, { name: 'Espresso', hex: '#3b2f2f' }, { name: 'Terracotta', hex: '#E2725B' },
        { name: 'Rust', hex: '#B7410E' }, { name: 'Olive', hex: '#708238' }, { name: 'Sage', hex: '#9CAF88' },
        { name: 'Forest', hex: '#228B22' }
      ]
    },
    vibrant: {
      title: "Vibrant & Jewel Tones",
      colors: [
        { name: 'Gold', hex: '#D4AF37' }, { name: 'Mustard', hex: '#FFDB58' }, { name: 'Yellow', hex: '#FFFF00' },
        { name: 'Orange', hex: '#FFA500' }, { name: 'Coral', hex: '#FF7F50' }, { name: 'Rose', hex: '#FF007F' },
        { name: 'Pink', hex: '#FFC0CB' }, { name: 'Magenta', hex: '#FF00FF' }, { name: 'Red', hex: '#FF0000' },
        { name: 'Crimson', hex: '#DC143C' }, { name: 'Maroon', hex: '#800000' }, { name: 'Purple', hex: '#800080' },
        { name: 'Violet', hex: '#EE82EE' }, { name: 'Indigo', hex: '#4B0082' }, { name: 'Navy', hex: '#000080' },
        { name: 'Teal', hex: '#008080' }
      ]
    },
    monochrome: {
      title: "Monochrome & Modern",
      colors: [
        { name: 'White', hex: '#FFFFFF' }, { name: 'Snow', hex: '#FFFAFA' }, { name: 'Pearl', hex: '#F0EAD6' },
        { name: 'Platinum', hex: '#E5E4E2' }, { name: 'Silver', hex: '#C0C0C0' }, { name: 'Ash', hex: '#B2BEB5' },
        { name: 'Grey', hex: '#808080' }, { name: 'Granite', hex: '#676767' }, { name: 'Slate', hex: '#708090' },
        { name: 'Charcoal', hex: '#36454F' }, { name: 'Onyx', hex: '#353839' }, { name: 'Jet Black', hex: '#0A0A0A' },
        { name: 'Midnight', hex: '#191970' }, { name: 'Gunmetal', hex: '#2a3439' }
      ]
    }
  };

  // --- 3. Analysis Logic ---

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImage(event.target.result);
        setAnalysisComplete(false);
        analyzeImage(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = (imageSrc) => {
    setAnalyzing(true);
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const scale = Math.min(1, 300 / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      const ratio = img.width / img.height;
      
      // Determine Initial Properties
      let shape = 'rectangular';
      let w = 8, h = 10;
      if (ratio > 2.2 || ratio < 0.45) { shape = 'runner'; w = 2.5; h = 10; }
      else if (ratio > 0.9 && ratio < 1.1) { shape = 'square'; w = 8; h = 8; }
      else { shape = 'rectangular'; w = ratio > 1 ? 10 : 8; h = ratio > 1 ? 8 : 10; }

      const detected = extractDominantColors(imageData);

      // SET IMMUTABLE ORIGINAL DATA (Locks in Reference Box)
      setOriginalData({
        shape: shape,
        colors: JSON.parse(JSON.stringify(detected)), // Deep copy
        width: w,
        height: h,
        aspectRatio: ratio
      });

      // SET MUTABLE MODIFIED DATA (For editing)
      setModShape(shape);
      setModColors(detected);
      setModDimensions({ width: w, height: h });
      
      setAnalyzing(false);
      setAnalysisComplete(true);
    };
    img.src = imageSrc;
  };

  const extractDominantColors = (imageData) => {
    const data = imageData.data;
    const colorMap = {};
    const quantization = 35; 
    for (let i = 0; i < data.length; i += 16) { 
      const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      if (a < 128) continue;
      const rQ = Math.round(r / quantization) * quantization;
      const gQ = Math.round(g / quantization) * quantization;
      const bQ = Math.round(b / quantization) * quantization;
      colorMap[`${rQ},${gQ},${bQ}`] = (colorMap[`${rQ},${gQ},${bQ}`] || 0) + 1;
    }
    return Object.entries(colorMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5) // Grab top 5 colors
      .map(([key, count], idx) => {
        const [r, g, b] = key.split(',').map(Number);
        const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
        return { id: idx, originalRgb: { r, g, b }, hex: hex, name: 'Detected' };
      });
  };

  // --- 4. Preview Generation ---
  useEffect(() => {
    if (uploadedImage && analysisComplete) generatePreview();
  }, [uploadedImage, modShape, modDimensions, modColors, analysisComplete]);

  const generatePreview = () => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const maxSize = 800;
      let cW, cH;
      
      // Calculate Preview Canvas Dimensions
      if (['round', 'square', 'octagon'].includes(modShape)) { cW = cH = maxSize; } 
      else {
        const ar = modDimensions.width / modDimensions.height;
        if (ar >= 1) { cW = maxSize; cH = maxSize / ar; }
        else { cH = maxSize; cW = maxSize * ar; }
      }
      
      canvas.width = cW;
      canvas.height = cH;
      ctx.drawImage(img, 0, 0, cW, cH);
      
      // Color Replacement
      const imageData = ctx.getImageData(0, 0, cW, cH);
      const data = imageData.data;
      const replacements = modColors.map(c => ({
        or: c.originalRgb.r, og: c.originalRgb.g, ob: c.originalRgb.b,
        tr: parseInt(c.hex.slice(1, 3), 16),
        tg: parseInt(c.hex.slice(3, 5), 16),
        tb: parseInt(c.hex.slice(5, 7), 16)
      }));

      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        for (let rc of replacements) {
          const dist = Math.sqrt(Math.pow(r - rc.or, 2) + Math.pow(g - rc.og, 2) + Math.pow(b - rc.ob, 2));
          if (dist < 40) { data[i] = rc.tr; data[i+1] = rc.tg; data[i+2] = rc.tb; break; }
        }
      }
      ctx.putImageData(imageData, 0, 0);
      
      // Shape Clipping
      ctx.globalCompositeOperation = 'destination-in';
      ctx.beginPath();
      const cx = cW/2, cy = cH/2;
      
      if (modShape === 'round') ctx.arc(cx, cy, Math.min(cW, cH)/2, 0, Math.PI*2);
      else if (modShape === 'oval') ctx.ellipse(cx, cy, cW/2, cH/2, 0, 0, Math.PI*2);
      else if (modShape === 'octagon') {
         const r = Math.min(cW, cH)/2;
         for(let i=0; i<8; i++) {
           ctx.lineTo(cx + r * Math.cos(i * 2 * Math.PI / 8), cy + r * Math.sin(i * 2 * Math.PI / 8));
         }
         ctx.closePath();
      }
      else if (modShape === 'half-round') {
         ctx.arc(cx, cH, cW/2, Math.PI, 0); // Bottom flat
      }
      else if (modShape === 'irregular') {
         // Simple "Organic" blob simulation
         ctx.moveTo(cW*0.2, cH*0.2);
         ctx.bezierCurveTo(cW*0.5, 0, cW, cH*0.3, cW*0.9, cH*0.6);
         ctx.bezierCurveTo(cW*0.8, cH, cW*0.3, cH*0.9, cW*0.1, cH*0.7);
         ctx.bezierCurveTo(0, cH*0.4, 0, cH*0.1, cW*0.2, cH*0.2);
      }
      else if (modShape === 'runner' || modShape === 'rectangular') ctx.roundRect(0, 0, cW, cH, 20);
      else ctx.rect(0, 0, cW, cH);
      
      ctx.fill();
      setPreviewImage(canvas.toDataURL());
    };
    img.src = uploadedImage;
  };

  const getPricePerSqFt = () => constructionOptions.find(c => c.id === constructionType)?.price || 35;
  
  const calculateArea = () => {
    if (modShape === 'round') return Math.PI * Math.pow(modDimensions.width / 2, 2);
    if (modShape === 'oval') return Math.PI * (modDimensions.width / 2) * (modDimensions.height / 2);
    return modDimensions.width * modDimensions.height;
  };

  const area = calculateArea();
  const totalPrice = area * getPricePerSqFt();

  const updateActiveColor = (newHex, newName) => {
    const updated = [...modColors];
    updated[activeColorIndex] = { ...updated[activeColorIndex], hex: newHex, name: newName };
    setModColors(updated);
  };

  // Texture Overlay Helper
  const activeTexture = constructionOptions.find(c => c.id === constructionType)?.textureOverlay || '';

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 font-sans p-8">
      
      {/* Upload Screen */}
      {!uploadedImage && (
         <div className="max-w-xl mx-auto mt-20 text-center bg-white p-12 rounded-2xl shadow-sm border border-stone-200">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-stone-300 rounded-xl p-12 cursor-pointer hover:border-orange-400 hover:bg-orange-50/50 transition-all"
          >
            <Upload className="w-16 h-16 mx-auto text-stone-300 mb-6" />
            <h2 className="text-2xl font-medium text-stone-800 mb-2">Upload Your Concept</h2>
            <p className="text-stone-500">Drag & drop or click to browse</p>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        </div>
      )}

      {/* Loading */}
      {analyzing && (
        <div className="text-center py-40">
          <RefreshCw className="w-12 h-12 animate-spin mx-auto text-orange-600 mb-4" />
          <p className="text-xl font-light">Analyzing Colors & Composition...</p>
        </div>
      )}

      {/* Main Interface */}
      {analysisComplete && (
        <div className="max-w-[1800px] mx-auto grid grid-cols-12 gap-8">
          
          {/* ================= LEFT COLUMN: CONTROLS (Span 7) ================= */}
          <div className="col-span-7 flex flex-col gap-8 pb-20">
            
            {/* 1. Global Color Palette */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-stone-200">
              <div className="flex items-center gap-3 mb-6">
                <Palette className="w-6 h-6 text-orange-600" />
                <h3 className="text-xl font-medium">Color Customization</h3>
              </div>

              {/* Step A: Select Which Color to Edit */}
              <div className="mb-6 bg-stone-50 p-4 rounded-lg border border-stone-100">
                <p className="text-sm font-bold text-stone-400 uppercase tracking-widest mb-3">1. Select Detected Color To Edit</p>
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {modColors.map((color, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveColorIndex(idx)}
                      className={`relative group flex flex-col items-center gap-2 p-2 rounded-lg transition-all min-w-[80px] ${
                        activeColorIndex === idx ? 'bg-white shadow-md ring-2 ring-orange-500' : 'hover:bg-white hover:shadow-sm'
                      }`}
                    >
                      <div 
                        className="w-14 h-14 rounded-full border border-stone-200 shadow-inner" 
                        style={{backgroundColor: color.hex}}
                      />
                      <div className="text-center">
                        <div className="text-xs font-bold text-stone-700">{color.hex}</div>
                      </div>
                      {activeColorIndex === idx && (
                        <div className="absolute -top-2 -right-2 bg-orange-500 text-white p-1 rounded-full shadow-sm">
                          <MousePointer2 className="w-3 h-3" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step B: The Master Palette */}
              <div>
                <p className="text-sm font-bold text-stone-400 uppercase tracking-widest mb-4">2. Choose New Color from Palette</p>
                <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {Object.entries(colorCategories).map(([key, cat]) => (
                    <div key={key}>
                      <h4 className="text-xs font-semibold text-stone-500 mb-2 border-b border-stone-100 pb-1">{cat.title}</h4>
                      <div className="flex flex-wrap gap-2">
                        {cat.colors.map((c) => (
                          <button
                            key={c.hex}
                            onClick={() => updateActiveColor(c.hex, c.name)}
                            title={`${c.name} (${c.hex})`}
                            className="w-10 h-10 rounded-lg border border-stone-200 hover:scale-110 hover:shadow-md transition-all relative group"
                            style={{ backgroundColor: c.hex }}
                          >
                             <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-stone-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-10 shadow-xl">
                               {c.name} <br/> {c.hex}
                             </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Construction Technique (Expanded) */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-stone-200">
              <div className="flex items-center gap-3 mb-6">
                <Layers className="w-6 h-6 text-orange-600" />
                <h3 className="text-xl font-medium">Technique & Texture</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {constructionOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setConstructionType(opt.id)}
                    className={`text-left p-4 rounded-xl border transition-all ${
                      constructionType === opt.id
                        ? 'border-orange-500 bg-orange-50 ring-1 ring-orange-500 shadow-sm'
                        : 'border-stone-200 hover:border-orange-200 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold text-stone-800">{opt.name}</span>
                      <span className="text-sm font-bold text-orange-600">${opt.price}<span className="text-xs font-normal text-stone-500">/sf</span></span>
                    </div>
                    <p className="text-xs text-stone-500">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Shape & Size (Expanded) */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-stone-200">
               <div className="flex items-center gap-3 mb-6">
                <Ruler className="w-6 h-6 text-orange-600" />
                <h3 className="text-xl font-medium">Dimensions</h3>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-6">
                {shapes.map(s => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setModShape(s.id);
                      const def = standardSizes[s.id] ? standardSizes[s.id][0] : {w:8,h:10};
                      setModDimensions(def);
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      modShape === s.id 
                      ? 'bg-stone-800 text-white shadow-lg' 
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div>
                   <label className="block text-xs font-bold text-stone-400 uppercase mb-2">Standard Sizes</label>
                   <div className="flex flex-wrap gap-2 max-h-[150px] overflow-y-auto pr-1 custom-scrollbar">
                    {(standardSizes[modShape] || []).map((size, idx) => (
                      <button
                        key={idx}
                        onClick={() => setModDimensions({ width: size.w, height: size.h })}
                        className={`px-3 py-2 text-sm rounded-md border ${
                          modDimensions.width === size.w && modDimensions.height === size.h
                          ? 'border-orange-500 bg-orange-50 text-orange-700 font-bold'
                          : 'border-stone-200 text-stone-600 hover:border-stone-300'
                        }`}
                      >
                        {size.w}' × {size.h}'
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 h-fit">
                   <div>
                     <label className="block text-xs font-bold text-stone-400 uppercase mb-2">Width (ft)</label>
                     <input 
                       type="number" value={modDimensions.width}
                       onChange={(e) => setModDimensions({...modDimensions, width: Number(e.target.value)})} 
                       className="w-full p-3 bg-stone-50 border border-stone-200 rounded-lg font-mono text-lg"
                     />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-stone-400 uppercase mb-2">Length (ft)</label>
                     <input 
                       type="number" value={modDimensions.height}
                       onChange={(e) => setModDimensions({...modDimensions, height: Number(e.target.value)})}
                       disabled={['round','square','octagon'].includes(modShape)}
                       className="w-full p-3 bg-stone-50 border border-stone-200 rounded-lg font-mono text-lg disabled:opacity-50"
                     />
                   </div>
                </div>
              </div>
            </div>

            {/* 4. Price Estimation */}
            <div className="bg-stone-900 text-white p-8 rounded-xl shadow-xl">
               <div className="flex items-center gap-3 mb-6 border-b border-stone-700 pb-4">
                <DollarSign className="w-6 h-6 text-orange-500" />
                <h3 className="text-xl font-medium">Production Estimate</h3>
              </div>
              
              <div className="grid grid-cols-3 gap-8 mb-6">
                <div>
                   <div className="text-stone-400 text-xs uppercase tracking-wider mb-1">Total Area</div>
                   <div className="text-2xl font-light">{area.toFixed(2)} <span className="text-sm font-normal text-stone-500">sq ft</span></div>
                </div>
                <div>
                   <div className="text-stone-400 text-xs uppercase tracking-wider mb-1">Technique</div>
                   <div className="text-2xl font-light capitalize">{constructionOptions.find(c => c.id === constructionType)?.name.split(' ')[0]}</div>
                </div>
                <div>
                   <div className="text-stone-400 text-xs uppercase tracking-wider mb-1">Est. Total</div>
                   <div className="text-3xl font-bold text-orange-400">${totalPrice.toLocaleString()}</div>
                </div>
              </div>
              
              <button className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white rounded-lg font-bold tracking-wide transition-all flex items-center justify-center gap-2">
                Download Spec Sheet & Quote <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            
          </div>

          {/* ================= RIGHT COLUMN: VISUALS (Span 5) ================= */}
          <div className="col-span-5 flex flex-col gap-6 sticky top-6 h-fit">
            
            {/* A. Original Image Reference (IMMUTABLE) */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-stone-200">
               <div className="flex justify-between items-center mb-4">
                 <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 flex items-center gap-2">
                   <Lock className="w-3 h-3" /> Original Reference
                 </h3>
                 <div className="text-[10px] bg-stone-100 px-2 py-1 rounded text-stone-500">Read Only</div>
               </div>
               
               <div className="flex gap-4">
                  <div className="w-32 h-32 bg-stone-100 rounded-lg overflow-hidden border border-stone-200 shrink-0">
                    <img src={uploadedImage} alt="Original" className="w-full h-full object-contain" />
                  </div>
                  <div className="flex-1 space-y-3 pt-1">
                    <div className="flex justify-between text-sm border-b border-stone-100 pb-1">
                      <span className="text-stone-500">Detected Shape</span>
                      <span className="font-medium capitalize">{originalData.shape}</span>
                    </div>
                    <div className="flex justify-between text-sm border-b border-stone-100 pb-1">
                      <span className="text-stone-500">Original Size</span>
                      <span className="font-medium">{originalData.width}' × {originalData.height}'</span>
                    </div>
                    <div>
                      <span className="text-stone-500 text-xs block mb-1">Original Palette</span>
                      <div className="flex gap-1 flex-wrap">
                        {originalData.colors.map((c, i) => (
                          <div key={i} title={c.hex} className="w-5 h-5 rounded-full border border-stone-200" style={{backgroundColor: c.hex}} />
                        ))}
                      </div>
                    </div>
                  </div>
               </div>
            </div>

            {/* B. Modified Preview */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-stone-200 flex-1 relative">
              <h3 className="text-sm font-bold uppercase tracking-widest text-orange-600 mb-4 flex items-center gap-2">
                 <RefreshCw className="w-4 h-4" /> Live Preview
               </h3>
               
               {/* Visual Container */}
               <div className="aspect-[3/4] bg-stone-100 rounded-lg flex items-center justify-center overflow-hidden border border-stone-100 relative bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
                 
                 {previewImage ? (
                   <div className="relative max-w-[90%] max-h-[90%] transition-all duration-500">
                     {/* The Rendered Image */}
                     <img 
                       src={previewImage} 
                       alt="Preview" 
                       className="w-full h-full object-contain shadow-2xl relative z-10" 
                     />
                     
                     {/* TEXTURE OVERLAY LAYER (Simulates Weave) */}
                     <div 
                       className={`absolute inset-0 z-20 pointer-events-none mix-blend-multiply ${activeTexture}`} 
                     />
                   </div>
                 ) : (
                   <div className="text-stone-400">Rendering...</div>
                 )}

                 {/* Floating Label for Texture */}
                 <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-stone-600 shadow-sm z-30 border border-white">
                   Texture: {constructionOptions.find(c => c.id === constructionType)?.name}
                 </div>
               </div>
               
               <div className="mt-4 text-center">
                 <p className="text-xs text-stone-400 flex items-center justify-center gap-1">
                   <Info className="w-3 h-3" /> Texture simulation is approximate. Physical samples recommended.
                 </p>
               </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
export const clamp=(v,a=0,b=255)=>Math.max(a,Math.min(b,v));
export const luma=(r,g,b)=>.2126*r+.7152*g+.0722*b;
export const glyph=(v,ramp)=>ramp[Math.min(ramp.length-1,Math.floor(clamp(v)/256*ramp.length))]||' ';
export const palettes={Original:null,Mono:['#070707','#ffffff'],Gameboy:['#0f380f','#306230','#8bac0f','#9bbc0f'],C64:['#171332','#50459b','#887ecb','#6abfc6','#9ae29b','#c9d487','#a1683c','#cb7e75'],Sunset:['#171426','#51345c','#ad4263','#ed8554','#f8ce81'],Ice:['#061b2b','#174b65','#408e9e','#b7e5df'],Neon:['#070014','#5716a0','#ec287a','#16e5c4','#fff0ad']};
export const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
export const nearest=(rgb,p)=>p.reduce((a,b)=>rgb.reduce((s,v,i)=>s+(v-b[i])**2,0)<rgb.reduce((s,v,i)=>s+(v-a[i])**2,0)?b:a);
export const groups={
 'ASCII & TEXT':['Characters','ASCII Studio','Keycap ASCII','Block','Dots','Mixed','Braille','Binary','Matrix','Terminal'],
 'PIXEL & BLOCKS':['Pixel Art','Mosaic','LEGO','Voxel','Hex Mosaic','LED Matrix','Gameboy','C64','16-Bit Sprite','Teletext'],
 'PRINT & PAPER':['Dither','Stippling','Risograph','Comic','Sketch','Engraving','Warhol','Blueprint','Halftone','Woodblock','Posterize','Mezzotint','Pointillize','Crosshatch','CMYK Drops','Cyanotype','Honeycomb Screen','Crumpled Print','Xerox Zine','Newspaper'],
 'GEOMETRIC':['Cross','Diamond','Lines','Diagonal','Specimen','Low Poly','Droste','Truchet','Iso Extrude','Flow Field','Lattice','Topography','Forms','Schematic','Neon Grid'],
 'DISTORT & SIGNAL':['Smudge','Pinch','Spherize','Twirl','ZigZag','Ripple','Polar','Shear','CRT Screen','Pixel Sort','Forensics','Digital Distortion','Datamosh','Lofi','RGB Split','Scanline','Slit Scan','VHS','Glitch Matrix','Motion Track'],
 'LIGHT & COLOR':['Disco','Anaglyph 3D','Gradient Map','Prism','Dreamdust','Light Wind','Kaleidoscope','Warpbloom','Duotone','Edge Glow','Aberration','Thermal','Beacon','Petrol Sheen','Heat Tint','Negative Burn','Vaporwave','Neon Sign'],
 'GLASS & MATERIAL':['Frosted Glass','Tinted Glass','Shatter','Vitrine','Glass Orb','Fluted Glass','Cross Reeded','Hammered','Diamond Glass','Hexagon','Glass Ripple','Ice Crackle','Chevron Prism','Seedy Bubbles','Glass Pixel','Jello','Waves','Oil Paint','Watercolor','Chrome','Thin-Film','Marble','Molten Metal','Crystallize','Emboss','Stained Glass','Clay','Papercraft','Charcoal','Pencil'],
 'BLUR & FOCUS':['Motion Blur','Tilt-Shift','Gaussian Blur','Radial Blur']
};
export const names=Object.values(groups).flat();
export function recipe(name){
 const has=(...w)=>w.some(x=>name.includes(x));let mode='cells',shape='square',palette='Original',mono=false,levels=7,distort='';
 if(has('Characters','ASCII','Binary','Matrix','Terminal','Mixed','Braille','Teletext'))mode='ascii';
 if(has('Dots','Stippling','Pointillize','Halftone','Disco','Seedy','Mezzotint'))shape='circle';
 if(has('Hex','Honeycomb'))shape='hex';if(has('Cross','Lattice'))shape='cross';if(has('Diamond'))shape='diamond';
 if(has('Lines','Engraving','Topography','Scanline','Slit'))shape='line';if(has('Diagonal','Sketch','Charcoal','Pencil','Woodblock'))shape='diagonal';
 if(has('LEGO'))shape='lego';if(has('Voxel','Iso Extrude'))shape='cube';if(has('Low Poly','Papercraft','Forms','Shatter','Stained Glass'))shape='triangle';
 if(has('Dither','C64','Gameboy','Xerox','Newspaper','Cyanotype','Blueprint','Risograph'))mode='dither';
 if(has('Gameboy','Matrix','Terminal'))palette='Gameboy';if(has('C64','Sprite','Lofi'))palette='C64';if(has('Cyanotype','Blueprint','Ice'))palette='Ice';
 if(has('Vaporwave','Thermal','Neon','Prism','RGB','Heat','Petrol','Thin-Film','Warhol'))palette='Neon';if(has('Risograph','Woodblock','Clay','Oil','Watercolor'))palette='Sunset';
 if(has('Xerox','Newspaper','Charcoal','Sketch','Pencil','Emboss','Engraving','Forensics','Halftone','Mezzotint')){palette='Mono';mono=true;}
 if(has('Glass','Vitrine','Hammered','Jello')){mode='distort';distort='glass';}if(has('Twirl','Smudge','Waves','Ripple','Light Wind','Warpbloom','Marble','Molten','Flow Field')){mode='distort';distort='wave';}
 if(has('Pinch','Spherize','Glass Orb','Polar')){mode='distort';distort='radial';}if(has('Kaleidoscope')){mode='distort';distort='mirror';}if(has('Droste'))mode='droste';
 if(has('Glitch','Datamosh','Distortion','VHS','Pixel Sort','Motion Track','ZigZag','Shear')){mode='distort';distort='glitch';}
 if(has('Blur','Tilt-Shift','Negative Burn','Gradient Map','Duotone'))mode='filter';
 if(has('Chrome','Edge Glow','Neon Sign','Emboss','Sketch','Pencil'))mode='edge';if(has('Anaglyph','RGB Split','Aberration')){mode='distort';distort='rgb';}
 if(has('Oil Paint','Watercolor','Clay'))levels=4;if(has('LED','CRT','Neon Grid'))shape='led';
 return{name,mode,shape,palette,mono,levels,distort};
}

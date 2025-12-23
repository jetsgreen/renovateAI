import { Project } from '../types';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import FileSaver from 'file-saver';

// Handle file-saver import compatibility
const saveAs = (FileSaver as any).saveAs || FileSaver;

/**
 * Attempts to fetch a blob from a URL.
 * Strategies:
 * 1. Direct fetch (standard)
 * 2. Direct fetch + Cache Busting (avoids browser cache CORS issues)
 * 3. CORS Proxy: corsproxy.io (High reliability for raw files)
 * 4. Image Proxy: wsrv.nl (Fallback image processing service)
 */
const safeFetchBlob = async (url: string): Promise<Blob | null> => {
  if (!url) return null;
  
  // Handle Data URLs directly
  if (url.startsWith('data:')) {
    try {
      const arr = url.split(',');
      const mime = arr[0].match(/:(.*?);/)?.[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new Blob([u8arr], { type: mime });
    } catch (e) {
      console.warn("Invalid data URL");
      return null;
    }
  }

  // Define fetch helper
  const fetchWithStrategy = async (fetchUrl: string): Promise<Blob> => {
    const response = await fetch(fetchUrl, { mode: 'cors', credentials: 'omit' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.blob();
  };

  // Strategy 1: Direct Fetch
  try {
    return await fetchWithStrategy(url);
  } catch (e) { 
    // console.log("Strategy 1 (Direct) failed"); 
  }

  // Strategy 2: Direct Fetch with Cache Busting
  try {
    const cacheBustUrl = url + (url.includes('?') ? '&' : '?') + 't=' + new Date().getTime();
    return await fetchWithStrategy(cacheBustUrl);
  } catch (e) {
    // console.log("Strategy 2 (Cache Bust) failed");
  }

  // Strategy 3: corsproxy.io
  // Good for raw file access. 
  try {
    const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
    return await fetchWithStrategy(proxyUrl);
  } catch (e) {
    // console.log("Strategy 3 (corsproxy.io) failed");
  }

  // Strategy 4: wsrv.nl
  // Good generic image proxy, might convert format but highly available.
  try {
    // wsrv.nl expects URL without protocol usually, but handles encoded well.
    // We strip protocol to match their standard usage pattern better.
    const cleanUrl = url.replace(/^https?:\/\//, '');
    const proxyUrl = `https://wsrv.nl/?url=${encodeURIComponent(cleanUrl)}&output=jpg`;
    return await fetchWithStrategy(proxyUrl);
  } catch (e) {
    console.error(`All export fetch strategies failed for: ${url}`, e);
    return null;
  }
};

const convertImageToBase64 = async (url: string): Promise<string> => {
  if (!url) return "";
  if (url.startsWith('data:')) return url;

  // Primary method: Fetch Blob -> FileReader (supports proxy logic inside safeFetchBlob)
  const blob = await safeFetchBlob(url);
  if (blob) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = () => resolve(""); 
        reader.readAsDataURL(blob);
      });
  }

  // Fallback: Try loading via Image object with cache busting
  // This is a last resort. If fetch fails, we try to draw it to a canvas.
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous"; // Crucial for exporting canvas
    
    // Add timestamp to bypass cache
    const cacheBustedUrl = url + (url.includes('?') ? '&' : '?') + 't=' + new Date().getTime();
    img.src = cacheBustedUrl;
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) { resolve(""); return; }
      
      try {
        ctx.drawImage(img, 0, 0);
        // This might throw SecurityError if CORS failed despite crossOrigin="Anonymous"
        const dataURL = canvas.toDataURL("image/jpeg");
        resolve(dataURL);
      } catch (err) {
        console.warn("Canvas tainted, cannot export image via fallback.", err);
        resolve(""); 
      }
    };
    
    img.onerror = () => {
      console.warn(`Fallback image load failed for: ${url.substring(0, 50)}...`);
      resolve("");
    };
  });
};

const getImageDimensions = (base64: string): Promise<{ width: number; height: number; ratio: number }> => {
    return new Promise((resolve) => {
        const i = new Image();
        i.onload = () => {
            resolve({
                width: i.width,
                height: i.height,
                ratio: i.width / i.height
            });
        };
        i.onerror = () => resolve({ width: 0, height: 0, ratio: 1 });
        i.src = base64;
    });
}

export const exportToPDF = async (project: Project) => {
  const PdfClass = (jsPDF as any).jsPDF || jsPDF;
  const doc = new PdfClass();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const maxContentWidth = pageWidth - (margin * 2);
  
  // Title
  doc.setFontSize(24);
  doc.text(project.name || "RenovateAI Project", margin, 20);
  
  // Date
  doc.setFontSize(10);
  const dateStr = project.createdAt?.seconds 
    ? new Date(project.createdAt.seconds * 1000).toLocaleDateString() 
    : new Date().toLocaleDateString();
  doc.text(`Created: ${dateStr}`, margin, 30);
  
  // Description
  doc.setFontSize(12);
  const descText = `Description: ${project.description || "No description"}`;
  const descLines = doc.splitTextToSize(descText, maxContentWidth);
  doc.text(descLines, margin, 40);

  let yPos = 40 + (descLines.length * 5) + 10;

  // Helper function to handle image addition with aspect ratio preservation
  const processAndAddImage = async (url: string, label: string) => {
    try {
      // Check for page break space for header
      if (yPos > 260) {
        doc.addPage();
        yPos = 20;
      }

      doc.setFontSize(12);
      doc.text(label, margin, yPos);
      yPos += 7;

      const base64 = await convertImageToBase64(url);
      if (base64) {
        const dims = await getImageDimensions(base64);
        
        // Calculate dimensions to fit within max width and reasonable height
        let imgWidth = maxContentWidth;
        let imgHeight = imgWidth / dims.ratio;
        
        const maxImgHeight = 120; // Maximum height constraint (mm)
        if (imgHeight > maxImgHeight) {
          imgHeight = maxImgHeight;
          imgWidth = imgHeight * dims.ratio;
        }

        // Check for page break for image
        if (yPos + imgHeight > 280) {
          doc.addPage();
          yPos = 20;
        }

        const format = base64.includes('image/png') ? 'PNG' : 'JPEG';
        doc.addImage(base64, format, margin, yPos, imgWidth, imgHeight);
        yPos += imgHeight + 15;
      } else {
        doc.setFontSize(10);
        doc.setTextColor(150);
        doc.text("[Image unavailable - check internet/permissions]", margin, yPos + 5);
        doc.setTextColor(0);
        yPos += 20;
      }
    } catch (e) {
      console.error(`Failed to add ${label}`, e);
    }
  };
  
  if (project.originalImageUrl) {
    await processAndAddImage(project.originalImageUrl, "Original Space:");
  }

  if (project.generatedImageUrl) {
    await processAndAddImage(project.generatedImageUrl, "Renovated Space:");
  }

  // Prompt & Notes
  if (yPos > 240) {
      doc.addPage();
      yPos = 20;
  }
  
  doc.setFontSize(14);
  doc.text("Design Details", margin, yPos);
  yPos += 10;
  
  doc.setFontSize(10);
  const promptText = `Prompt: ${project.prompt || ''}`;
  const promptLines = doc.splitTextToSize(promptText, maxContentWidth);
  doc.text(promptLines, margin, yPos);
  yPos += (promptLines.length * 5) + 10;

  if (project.notes) {
      if (yPos > 250) {
         doc.addPage();
         yPos = 20;
      }
      const notesText = `Notes: ${project.notes}`;
      const notesLines = doc.splitTextToSize(notesText, maxContentWidth);
      doc.text(notesLines, margin, yPos);
  }

  doc.save(`${project.name || 'project'}.pdf`);
};

export const exportToZIP = async (project: Project) => {
  const zip = new JSZip();
  const folder = zip.folder(project.name || "project");

  // Add Metadata
  const metadata = `
    Name: ${project.name}
    Description: ${project.description}
    Date: ${new Date().toLocaleDateString()}
    Prompt: ${project.prompt}
    Notes: ${project.notes || ''}
  `;
  folder?.file("details.txt", metadata);

  // Add Original Image
  if (project.originalImageUrl) {
    const blob = await safeFetchBlob(project.originalImageUrl);
    if (blob) {
      folder?.file("original.jpg", blob);
    }
  }

  // Add Generated Image
  if (project.generatedImageUrl) {
    const blob = await safeFetchBlob(project.generatedImageUrl);
    if (blob) {
      folder?.file("renovated.png", blob);
    }
  }

  // Add Materials
  if (project.materialUrls && project.materialUrls.length > 0) {
    const matFolder = folder?.folder("materials");
    await Promise.all(project.materialUrls.map(async (url, idx) => {
       const blob = await safeFetchBlob(url);
       if (blob) {
         matFolder?.file(`material_${idx + 1}.jpg`, blob);
       }
    }));
  }

  // Generate and download
  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, `${project.name || 'project'}_assets.zip`);
};
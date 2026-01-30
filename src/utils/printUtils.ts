/**
 * Unified print utility that works in both web browsers and Electron
 * This handles the differences between browser printing and Electron's print API
 */

// Type definition for the Electron API exposed via preload
declare global {
  interface Window {
    electronAPI?: {
      isElectron: boolean;
      platform: string;
      version: string;
      printContent: (htmlContent: string) => Promise<boolean>;
    };
  }
}

// Check if running in Electron
export const isElectron = (): boolean => {
  return !!(window.electronAPI?.isElectron);
};

// Common print styles used across all print functions
export const getPrintStyles = (hospitalName?: string): string => `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { 
    font-family: 'Times New Roman', serif; 
    margin: 0; 
    padding: 0; 
    line-height: 1.6; 
    color: #333;
    background: white;
  }
  .page { 
    min-height: 100vh; 
    page-break-after: always; 
    padding: 40px 30px;
    box-sizing: border-box;
    position: relative;
  }
  .page:last-child { page-break-after: avoid; }
  .header { 
    position: relative;
    text-align: center; 
    border-bottom: 3px solid #2c5aa0; 
    padding-bottom: 20px; 
    margin-bottom: 30px; 
  }
  .hospital-name { 
    font-size: 32px; 
    font-weight: bold; 
    color: #2c5aa0; 
    margin: 0 0 10px 0;
    letter-spacing: 2px;
  }
  .aimmed-logo {
    position: absolute;
    top: 0;
    right: 0;
    font-size: 14px;
    font-weight: bold;
    color: #667eea;
  }
  .report-title { 
    font-size: 18px; 
    margin: 5px 0; 
    color: #666;
    font-weight: 500;
  }
  .patient-info { 
    background: #f8f9fa; 
    padding: 25px; 
    border-radius: 8px; 
    margin-bottom: 30px;
    border: 2px solid #e9ecef;
  }
  .info-grid { 
    display: grid; 
    grid-template-columns: 1fr 1fr; 
    gap: 20px; 
    margin-bottom: 20px;
  }
  .info-item { 
    margin-bottom: 15px; 
    display: flex;
    align-items: flex-start;
  }
  .info-label { 
    font-weight: bold; 
    color: #2c5aa0; 
    display: inline-block; 
    min-width: 140px;
    margin-right: 10px;
  }
  .info-value {
    flex: 1;
    color: #333;
  }
  .section { 
    margin-bottom: 40px; 
  }
  .section-title { 
    font-size: 22px; 
    font-weight: bold; 
    color: #2c5aa0; 
    border-bottom: 2px solid #2c5aa0; 
    padding-bottom: 10px; 
    margin-bottom: 25px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  table { 
    width: 100%; 
    border-collapse: collapse; 
    margin: 20px 0; 
    background: white;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  }
  th, td { 
    border: 1px solid #dee2e6; 
    padding: 12px 8px; 
    text-align: left; 
    vertical-align: top;
    font-size: 14px;
  }
  th { 
    background-color: #2c5aa0 !important; 
    font-weight: bold; 
    color: white !important;
    text-transform: uppercase;
    font-size: 12px;
    letter-spacing: 0.5px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  tr:nth-child(even) {
    background-color: #f8f9fa;
  }
  .badge { 
    background: #2c5aa0; 
    color: white; 
    padding: 4px 12px; 
    border-radius: 4px; 
    font-size: 12px;
    font-weight: bold;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .emergency-contact { 
    background: #fff3cd; 
    padding: 20px; 
    border-radius: 8px; 
    margin-top: 20px;
    border: 2px solid #ffeaa7;
  }
  .alert-box {
    background: #f8d7da;
    border: 2px solid #f5c6cb;
    padding: 15px;
    border-radius: 6px;
    margin: 15px 0;
    color: #721c24;
  }
  .footer { 
    text-align: center; 
    font-size: 12px; 
    color: #666; 
    margin-top: 50px; 
    border-top: 2px solid #dee2e6; 
    padding-top: 20px;
  }
  .page-number {
    position: absolute;
    bottom: 10px;
    right: 30px;
    font-size: 12px;
    color: #666;
  }
  @media print { 
    body { margin: 0; background: white; }
    .page { page-break-after: always; margin: 0; }
    .page:last-child { page-break-after: avoid; }
    * { -webkit-print-color-adjust: exact !important; color-adjust: exact !important; print-color-adjust: exact !important; }
    th { 
      background-color: #2c5aa0 !important; 
      color: white !important;
    }
  }
`;

interface PrintOptions {
  title: string;
  content: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

/**
 * Print content using the appropriate method for the current environment
 * Uses Electron's native print when available, falls back to browser print
 */
export const printDocument = async (options: PrintOptions): Promise<void> => {
  const { title, content, onSuccess, onError } = options;
  
  const htmlDocument = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${title}</title>
        <style>${getPrintStyles()}</style>
      </head>
      <body>${content}</body>
    </html>
  `;

  try {
    if (isElectron() && window.electronAPI?.printContent) {
      // Use Electron's native print
      await window.electronAPI.printContent(htmlDocument);
      onSuccess?.();
    } else {
      // Use browser print with improved handling
      await printInBrowser(htmlDocument, onSuccess, onError);
    }
  } catch (error) {
    console.error('Print error:', error);
    onError?.(error instanceof Error ? error : new Error('Print failed'));
  }
};

/**
 * Browser-based printing using iframe with blob URL
 * This avoids about:blank issues and is more reliable across browsers
 */
const printInBrowser = (htmlContent: string, onSuccess?: () => void, onError?: (error: Error) => void): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      // Create a blob with the HTML content
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const blobUrl = URL.createObjectURL(blob);
      
      // Create a hidden iframe for printing
      const printFrame = document.createElement('iframe');
      printFrame.style.position = 'fixed';
      printFrame.style.right = '0';
      printFrame.style.bottom = '0';
      printFrame.style.width = '0';
      printFrame.style.height = '0';
      printFrame.style.border = 'none';
      printFrame.style.visibility = 'hidden';
      
      // Generate unique ID for cleanup
      const frameId = `print-frame-${Date.now()}`;
      printFrame.id = frameId;
      
      // Clean up function
      const cleanup = () => {
        URL.revokeObjectURL(blobUrl);
        const frame = document.getElementById(frameId);
        if (frame && frame.parentNode) {
          frame.parentNode.removeChild(frame);
        }
      };
      
      printFrame.onload = () => {
        try {
          // Ensure content is fully rendered before printing
          setTimeout(() => {
            const frameWindow = printFrame.contentWindow;
            if (frameWindow) {
              frameWindow.focus();
              frameWindow.print();
            }
            
            // Clean up after a delay to allow print dialog to open
            setTimeout(() => {
              cleanup();
              onSuccess?.();
              resolve();
            }, 1000);
          }, 300);
        } catch (error) {
          cleanup();
          const err = error instanceof Error ? error : new Error('Print failed');
          onError?.(err);
          reject(err);
        }
      };
      
      printFrame.onerror = () => {
        cleanup();
        const err = new Error('Failed to load print content');
        onError?.(err);
        reject(err);
      };
      
      document.body.appendChild(printFrame);
      
      // Set the src to the blob URL - this triggers onload properly
      printFrame.src = blobUrl;
      
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Print initialization failed');
      onError?.(err);
      reject(err);
    }
  });
};

/**
 * Clean up any orphaned print frames (memory leak prevention)
 */
export const cleanupPrintFrames = (): void => {
  const frames = document.querySelectorAll('iframe[id^="print-frame-"]');
  frames.forEach(frame => frame.remove());
};

// Auto-cleanup old print frames periodically
if (typeof window !== 'undefined') {
  setInterval(cleanupPrintFrames, 60000); // Clean up every minute
}

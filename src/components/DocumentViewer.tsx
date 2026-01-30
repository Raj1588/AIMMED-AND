import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Printer, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface DocumentViewerProps {
  isOpen: boolean;
  onClose: () => void;
  filePath: string;
  fileName: string;
  title?: string;
}

export const DocumentViewer = ({ isOpen, onClose, filePath, fileName, title }: DocumentViewerProps) => {
  const { toast } = useToast();
  const [fileUrl, setFileUrl] = React.useState<string>('');

  React.useEffect(() => {
    let objectUrl: string | null = null;
    async function loadFile() {
      try {
        if (isOpen && filePath) {
          const { data, error } = await supabase.storage
            .from('medical-documents')
            .download(filePath);
          if (error) throw error;
          objectUrl = URL.createObjectURL(data);
          setFileUrl(objectUrl);
        }
      } catch (err) {
        toast({
          variant: 'destructive',
          title: 'Unable to open document',
          description: 'The file could not be loaded. Please try again or download it.',
        });
      }
    }
    loadFile();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setFileUrl('');
    };
  }, [isOpen, filePath]);

  const handleDownload = async () => {
    try {
      const { data, error } = await supabase.storage
        .from('medical-documents')
        .download(filePath);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Download Complete",
        description: `${fileName} has been downloaded successfully.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "Failed to download the document.",
      });
    }
  };

  const handlePrint = () => {
    if (!fileUrl) return;
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.src = fileUrl;
    document.body.appendChild(iframe);
    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        setTimeout(() => document.body.removeChild(iframe), 200);
      }
    };
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex justify-between items-center">
            <DialogTitle>{title || fileName}</DialogTitle>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              <Button variant="outline" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>
        <DialogDescription>Preview the document. Use Print or Download to act.</DialogDescription>
        
        <div className="flex-1 overflow-hidden rounded-lg border">
          {fileUrl && (
            (() => {
              const fileExt = fileName.split('.').pop()?.toLowerCase();
              if (['jpg', 'jpeg', 'png', 'gif'].includes(fileExt || '')) {
                return (
                  <div className="w-full h-full flex items-center justify-center bg-muted p-4">
                    <img 
                      src={fileUrl} 
                      alt={fileName}
                      className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                      style={{ minHeight: '400px' }}
                    />
                  </div>
                );
              } else {
                return (
                  <iframe
                    src={fileUrl}
                    className="w-full h-full border-0"
                    title={fileName}
                    style={{ minHeight: '600px' }}
                  />
                );
              }
            })()
          )}
        </div>
        
        <div className="flex-shrink-0 text-sm text-gray-500 text-center p-2">
          {fileName} - Use the toolbar above to print or download this document
        </div>
      </DialogContent>
    </Dialog>
  );
};
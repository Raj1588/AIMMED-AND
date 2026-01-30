import React from 'react';
import { Download, Monitor, Smartphone, Globe } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const DownloadSection = () => {
  const handleDownload = (platform: string, filename: string) => {
    // Create a download link for the desktop app
    const link = document.createElement('a');
    link.href = `/downloads/${filename}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="py-20 bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-foreground">
            Download AIMMED
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Get AIMMED on all your devices. Desktop app for full functionality, 
            mobile app for on-the-go access, or use our web version.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Desktop Applications */}
          <Card className="text-center group hover:shadow-lg transition-all duration-300">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Monitor className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-xl">Desktop App</CardTitle>
              <CardDescription>
                Full-featured desktop application with offline capabilities
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                onClick={() => handleDownload('Windows', 'AIMMED-Setup.exe')}
                variant="outline" 
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Windows
              </Button>
              <Button 
                onClick={() => handleDownload('macOS', 'AIMMED.dmg')}
                variant="outline" 
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                macOS
              </Button>
              <Button 
                onClick={() => handleDownload('Linux', 'AIMMED.AppImage')}
                variant="outline" 
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Linux
              </Button>
            </CardContent>
          </Card>

          {/* Mobile App */}
          <Card className="text-center group hover:shadow-lg transition-all duration-300">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Smartphone className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-xl">Mobile App</CardTitle>
              <CardDescription>
                Access your medical practice on-the-go with our mobile apps
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full" disabled>
                <Download className="w-4 h-4 mr-2" />
                iOS (Coming Soon)
              </Button>
              <Button variant="outline" className="w-full" disabled>
                <Download className="w-4 h-4 mr-2" />
                Android (Coming Soon)
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                Mobile apps are currently in development
              </p>
            </CardContent>
          </Card>

          {/* Web Application */}
          <Card className="text-center group hover:shadow-lg transition-all duration-300">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Globe className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-xl">Web App</CardTitle>
              <CardDescription>
                Access AIMMED from any browser, anywhere, anytime
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => window.open('/auth', '_blank')}
                className="w-full"
              >
                <Globe className="w-4 h-4 mr-2" />
                Launch Web App
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                No download required - works in any modern browser
              </p>
            </CardContent>
          </Card>
        </div>

        {/* System Requirements */}
        <div className="mt-16 max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-center">System Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold mb-2">Windows</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>Windows 10 or later</li>
                    <li>4GB RAM minimum</li>
                    <li>500MB disk space</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">macOS</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>macOS 10.15 or later</li>
                    <li>4GB RAM minimum</li>
                    <li>500MB disk space</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Linux</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>Ubuntu 18.04+ or equivalent</li>
                    <li>4GB RAM minimum</li>
                    <li>500MB disk space</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default DownloadSection;
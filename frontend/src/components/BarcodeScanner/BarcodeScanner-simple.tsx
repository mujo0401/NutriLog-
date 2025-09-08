import React, { useState } from 'react';
import { Camera, X, Zap, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button.tsx';
import { Input } from '../ui/Input.tsx';
import { Card } from '../ui/Card.tsx';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
  isOpen: boolean;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({
  onScan,
  onClose,
  isOpen
}) => {
  const [manualBarcode, setManualBarcode] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  const handleStartScan = () => {
    setIsScanning(true);
    // Simulate scanning for demo
    setTimeout(() => {
      setIsScanning(false);
      // Mock barcode for demo
      const mockBarcode = '041570053997'; // Example UPC
      onScan(mockBarcode);
    }, 3000);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualBarcode.trim()) {
      onScan(manualBarcode.trim());
      setManualBarcode('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white rounded-lg shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Camera className="w-5 h-5" />
            Barcode Scanner
          </h2>
          <Button
            onClick={onClose}
            variant="ghost"
            size="sm"
            className="p-1"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Camera View */}
          <div className="relative">
            <div className="w-full h-48 bg-gray-900 rounded-lg flex items-center justify-center relative overflow-hidden">
              {isScanning ? (
                <div className="text-center text-white">
                  <div className="animate-pulse">
                    <Camera className="w-12 h-12 mx-auto mb-2" />
                    <p className="text-sm">Scanning...</p>
                  </div>
                  {/* Scanning line animation */}
                  <div className="absolute inset-x-0 top-1/2 h-0.5 bg-green-400 animate-pulse"></div>
                </div>
              ) : (
                <div className="text-center text-gray-400">
                  <Camera className="w-12 h-12 mx-auto mb-2" />
                  <p className="text-sm">Camera preview</p>
                </div>
              )}
            </div>
          </div>

          {/* Demo Notice */}
          <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <p className="text-sm text-amber-800">
              Demo Mode: Camera scanning simulated for development
            </p>
          </div>

          {/* Scan Button */}
          <Button
            onClick={handleStartScan}
            disabled={isScanning}
            className="w-full"
            variant="primary"
          >
            {isScanning ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Scanning...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Start Scan
              </>
            )}
          </Button>

          {/* Manual Entry */}
          <div className="space-y-3">
            <div className="text-center">
              <div className="inline-flex items-center">
                <div className="flex-grow border-t border-gray-300"></div>
                <span className="px-3 text-sm text-gray-500">or</span>
                <div className="flex-grow border-t border-gray-300"></div>
              </div>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-3">
              <Input
                type="text"
                placeholder="Enter barcode manually"
                value={manualBarcode}
                onChange={(e) => setManualBarcode(e.target.value)}
                className="w-full"
              />
              <Button
                type="submit"
                variant="secondary"
                className="w-full"
                disabled={!manualBarcode.trim()}
              >
                Submit Barcode
              </Button>
            </form>
          </div>
        </div>
      </Card>
    </div>
  );
};

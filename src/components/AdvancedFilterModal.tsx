import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface AdvancedFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'cargo' | 'fleet';
}

export function AdvancedFilterModal({ isOpen, onClose, type }: AdvancedFilterModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#0F1216] border-white/20 text-white max-w-2xl rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl">Advanced Filter - {type === 'cargo' ? 'Cargo' : 'Fleet'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {type === 'cargo' ? (
            <>
              {/* Cargo Type */}
              <div className="space-y-3">
                <Label className="text-gray-300">Cargo Type</Label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="grain" className="border-white/20" />
                    <label htmlFor="grain" className="text-sm text-gray-300 cursor-pointer">
                      Grain
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="coal" className="border-white/20" />
                    <label htmlFor="coal" className="text-sm text-gray-300 cursor-pointer">
                      Coal
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="steel" className="border-white/20" />
                    <label htmlFor="steel" className="text-sm text-gray-300 cursor-pointer">
                      Steel Coil
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="clinker" className="border-white/20" />
                    <label htmlFor="clinker" className="text-sm text-gray-300 cursor-pointer">
                      Clinker
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="fertilizer" className="border-white/20" />
                    <label htmlFor="fertilizer" className="text-sm text-gray-300 cursor-pointer">
                      Fertilizer
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="aggregates" className="border-white/20" />
                    <label htmlFor="aggregates" className="text-sm text-gray-300 cursor-pointer">
                      Aggregates
                    </label>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="space-y-3">
                <Label className="text-gray-300">Status</Label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="on-order" className="border-white/20" />
                    <label htmlFor="on-order" className="text-sm text-gray-300 cursor-pointer">
                      On Order
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="firm" className="border-white/20" />
                    <label htmlFor="firm" className="text-sm text-gray-300 cursor-pointer">
                      Firm
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="failed" className="border-white/20" />
                    <label htmlFor="failed" className="text-sm text-gray-300 cursor-pointer">
                      Failed
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="done" className="border-white/20" />
                    <label htmlFor="done" className="text-sm text-gray-300 cursor-pointer">
                      2y+Done
                    </label>
                  </div>
                </div>
              </div>

              {/* Region */}
              <div className="space-y-3">
                <Label className="text-gray-300">Loading Region</Label>
                <Select>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white rounded-xl">
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1A1D24] border-white/20 text-white">
                    <SelectItem value="mediterranean">Mediterranean</SelectItem>
                    <SelectItem value="black-sea">Black Sea</SelectItem>
                    <SelectItem value="atlantic">Atlantic</SelectItem>
                    <SelectItem value="pacific">Pacific</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Tags */}
              <div className="space-y-3">
                <Label className="text-gray-300">Account Tags</Label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="vip" className="border-white/20" />
                    <label htmlFor="vip" className="text-sm text-gray-300 cursor-pointer">
                      VIP
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="high-volume" className="border-white/20" />
                    <label htmlFor="high-volume" className="text-sm text-gray-300 cursor-pointer">
                      High Volume
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="regular" className="border-white/20" />
                    <label htmlFor="regular" className="text-sm text-gray-300 cursor-pointer">
                      Regular
                    </label>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Ship Status */}
              <div className="space-y-3">
                <Label className="text-gray-300">Status</Label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="open" className="border-white/20" />
                    <label htmlFor="open" className="text-sm text-gray-300 cursor-pointer">
                      Open
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="fixed" className="border-white/20" />
                    <label htmlFor="fixed" className="text-sm text-gray-300 cursor-pointer">
                      Fixed
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="live-tender" className="border-white/20" />
                    <label htmlFor="live-tender" className="text-sm text-gray-300 cursor-pointer">
                      Live Tender
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="low-tender" className="border-white/20" />
                    <label htmlFor="low-tender" className="text-sm text-gray-300 cursor-pointer">
                      Low Tender
                    </label>
                  </div>
                </div>
              </div>

              {/* DWT Range */}
              <div className="space-y-3">
                <Label className="text-gray-300">DWT Range</Label>
                <Select>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white rounded-xl">
                    <SelectValue placeholder="Select DWT range" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1A1D24] border-white/20 text-white">
                    <SelectItem value="0-5000">0 - 5,000</SelectItem>
                    <SelectItem value="5000-10000">5,000 - 10,000</SelectItem>
                    <SelectItem value="10000-20000">10,000 - 20,000</SelectItem>
                    <SelectItem value="20000+">20,000+</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Gear */}
              <div className="space-y-3">
                <Label className="text-gray-300">Equipment</Label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="geared" className="border-white/20" />
                    <label htmlFor="geared" className="text-sm text-gray-300 cursor-pointer">
                      Geared
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="gearless" className="border-white/20" />
                    <label htmlFor="gearless" className="text-sm text-gray-300 cursor-pointer">
                      Gearless
                    </label>
                  </div>
                </div>
              </div>

              {/* Open Port Region */}
              <div className="space-y-3">
                <Label className="text-gray-300">Open Port Region</Label>
                <Select>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white rounded-xl">
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1A1D24] border-white/20 text-white">
                    <SelectItem value="mediterranean">Mediterranean</SelectItem>
                    <SelectItem value="china">China</SelectItem>
                    <SelectItem value="thailand">Thailand</SelectItem>
                    <SelectItem value="netherlands">Netherlands</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-white/10 bg-white/5 text-white hover:bg-white/10 rounded-xl"
          >
            Cancel
          </Button>
          <Button
            onClick={onClose}
            className="bg-[#1E90FF] hover:bg-[#1873CC] text-white rounded-xl"
          >
            Apply Filters
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

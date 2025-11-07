import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { CargoTable } from './components/CargoTable';
import { FleetTable } from './components/FleetTable';
import { AdvancedFilterModal } from './components/AdvancedFilterModal';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from './components/ui/resizable';

export default function App() {
  const [activeMenuItem, setActiveMenuItem] = useState('trading-desk');
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [filterType, setFilterType] = useState<'cargo' | 'fleet'>('cargo');

  const handleCargoFilterClick = () => {
    setFilterType('cargo');
    setFilterModalOpen(true);
  };

  const handleFleetFilterClick = () => {
    setFilterType('fleet');
    setFilterModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-[#0A0D12] overflow-hidden">
      {/* Sidebar */}
      <Sidebar activeItem={activeMenuItem} onItemClick={setActiveMenuItem} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-gradient-to-r from-[#0A0D12] to-[#151820]">
          <div className="flex-1"></div>
          <h1 className="text-white tracking-wider font-semibold">TRADING DESK</h1>
          <div className="flex-1 flex justify-end">
            <div className="text-xs text-gray-400">
              Send your Cargo & Fleet positions to{' '}
              <a href="mailto:info@marinsco.com" className="text-[#1E90FF] hover:underline">
                info@marinsco.com
              </a>
            </div>
          </div>
        </div>

        {/* Resizable Split View */}
        <div className="flex-1 p-4 overflow-hidden">
          <ResizablePanelGroup direction="horizontal" className="h-full gap-4">
            {/* Cargo Panel */}
            <ResizablePanel defaultSize={50} minSize={30}>
              <CargoTable onFilterClick={handleCargoFilterClick} />
            </ResizablePanel>

            <ResizableHandle withHandle className="bg-white/5 w-px hover:bg-white/10 transition-colors" />

            {/* Fleet Panel */}
            <ResizablePanel defaultSize={50} minSize={30}>
              <FleetTable onFilterClick={handleFleetFilterClick} />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>

      {/* Advanced Filter Modal */}
      <AdvancedFilterModal
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        type={filterType}
      />
    </div>
  );
}

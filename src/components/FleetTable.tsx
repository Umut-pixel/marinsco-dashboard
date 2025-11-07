import { useState } from 'react';
import { Search, Filter, Plus, MoreHorizontal, Anchor } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/select';

interface FleetData {
  id: string;
  shipowner: string;
  shipName: string;
  imo: string;
  dwt: string;
  gear: boolean;
  openDate: string;
  port: string;
  tcIndex: string;
  status: 'Open' | 'Fixed' | 'Live Tender' | 'Low Tender';
}

const mockFleetData: FleetData[] = [
  {
    id: '1',
    shipowner: 'WEST AEGEARES LTD',
    shipName: 'ECHO ETESIA',
    imo: '9377345',
    dwt: '3,800',
    gear: true,
    openDate: '01.11.25 - 01.11.25',
    port: 'NETERLANDS',
    tcIndex: '$3,500',
    status: 'Open'
  },
  {
    id: '2',
    shipowner: 'FLEUR',
    shipName: 'M/V SEANAT',
    imo: '9123478 / BULK',
    dwt: '26,192',
    gear: false,
    openDate: '00.11.25 - 11.11.25',
    port: 'CHINA',
    tcIndex: 'Add offer',
    status: 'Live Tender'
  },
  {
    id: '3',
    shipowner: 'SHIP MANAGEMENT',
    shipName: 'MH1 EMPTY',
    imo: '9777 ...',
    dwt: '4,200',
    gear: true,
    openDate: '01.08.25 - 27.11.25',
    port: 'MED/ITALIAN',
    tcIndex: '--',
    status: 'Open'
  },
  {
    id: '4',
    shipowner: 'TM. H/MARINE TRADING',
    shipName: 'NASSER / BWF',
    imo: '8987555 / BWF',
    dwt: 'R-U35',
    gear: false,
    openDate: '17.11.25 - 29.11.25',
    port: '--',
    tcIndex: 'Add offer',
    status: 'Live Tender'
  },
  {
    id: '5',
    shipowner: 'SEAWAYS NL',
    shipName: 'PACIFIC VIOLET',
    imo: '9272558',
    dwt: '09.12.05',
    gear: true,
    openDate: '15.11.25 - 13.11.25',
    port: 'DOMARA',
    tcIndex: '$5,200',
    status: 'Open'
  },
  {
    id: '6',
    shipowner: 'SEAGATH HOLDING',
    shipName: 'OCEAN OSERIUS',
    imo: '7433556',
    dwt: '24,745',
    gear: false,
    openDate: '14.11.25 - 11.11.25',
    port: 'THAILAND (THAI)',
    tcIndex: 'Add offer',
    status: 'Fixed'
  },
  {
    id: '7',
    shipowner: 'DANIEL OCEAN TC.',
    shipName: 'OCEAN OSERUS-C',
    imo: '5899785',
    dwt: '08.13.09',
    gear: true,
    openDate: '18.08.25 - 18.08.25',
    port: 'CHINA',
    tcIndex: '$8,800',
    status: 'Open'
  },
  {
    id: '8',
    shipowner: 'PMS INTERNATION.',
    shipName: 'SMH EMPTY',
    imo: '9389 ...',
    dwt: '4,200',
    gear: false,
    openDate: '14.11.25 - 11.11.25',
    port: 'SPANISH MEDITERREAN',
    tcIndex: '$5,800',
    status: 'Low Tender'
  },
];

interface FleetTableProps {
  onFilterClick: () => void;
}

export function FleetTable({ onFilterClick }: FleetTableProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Fixed':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      case 'Live Tender':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Low Tender':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <Tabs defaultValue="fleet" className="flex flex-col h-full">
      <div className="flex flex-col h-full bg-[#0F1216] rounded-2xl border border-white/10">
        {/* Header */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between mb-4">
            <TabsList className="bg-white/5 border border-white/10 p-1">
              <TabsTrigger 
                value="fleet" 
                className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-gray-400"
              >
                Fleet
              </TabsTrigger>
              <TabsTrigger 
                value="routes" 
                className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-gray-400"
              >
                Routes
              </TabsTrigger>
            </TabsList>
            <Button 
              className="bg-[#1E90FF] hover:bg-[#1873CC] text-white rounded-xl"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Position
            </Button>
          </div>

          {/* Search & Filter */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Enter tag or text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500 rounded-xl"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onFilterClick}
              className="border-white/10 bg-white/5 text-white hover:bg-white/10 rounded-xl"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Select>
              <SelectTrigger className="w-[120px] bg-white/5 border-white/10 text-white hover:bg-white/10 rounded-xl">
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="api">API</SelectItem>
                <SelectItem value="manual">Manual</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <TabsContent value="fleet" className="flex-1 overflow-auto mt-0">
          <div className="h-full overflow-auto">
            <table className="w-full">
              <thead className="sticky top-0 bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm">
                <tr className="border-b border-white/10">
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">SHIPOWNER</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">SHIP NAME</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">IMO</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">DWT</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">GEAR</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">OPEN DATE</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">PORT</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">T/C INDEX</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">STATUS</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {mockFleetData.map((fleet) => (
                  <tr
                    key={fleet.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 text-sm text-gray-300">{fleet.shipowner}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Anchor className="w-4 h-4 text-[#1E90FF]" />
                        <span className="text-sm text-white font-medium">{fleet.shipName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-300">{fleet.imo}</td>
                    <td className="px-4 py-3 text-sm text-gray-300">{fleet.dwt}</td>
                    <td className="px-4 py-3">
                      {fleet.gear ? (
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                          Yes
                        </Badge>
                      ) : (
                        <span className="text-gray-500">--</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-300">{fleet.openDate}</td>
                    <td className="px-4 py-3 text-sm text-gray-300">{fleet.port}</td>
                    <td className="px-4 py-3">
                      {fleet.tcIndex.startsWith('$') ? (
                        <span className="text-sm text-[#25D366] font-medium">{fleet.tcIndex}</span>
                      ) : fleet.tcIndex === 'Add offer' ? (
                        <button className="text-xs text-[#1E90FF] hover:underline font-medium">
                          {fleet.tcIndex}
                        </button>
                      ) : (
                        <span className="text-gray-500">--</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={getStatusColor(fleet.status)}
                      >
                        {fleet.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-gray-400 hover:text-white transition-colors">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
        
        <TabsContent value="routes" className="flex-1 overflow-auto mt-0">
          <div className="h-full flex items-center justify-center text-gray-400">
            No routes yet
          </div>
        </TabsContent>
      </div>
    </Tabs>
  );
}

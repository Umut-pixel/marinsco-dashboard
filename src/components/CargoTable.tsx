import { useState } from 'react';
import { Search, Filter, Plus, MoreHorizontal } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/select';

interface CargoData {
  id: string;
  account: string;
  tags: string[];
  loadingPort: string;
  dischargingPort: string;
  cargoType: string;
  quantity: string;
  laycan: string;
  offers: number;
  freightIndex: string;
  status: 'On Order' | 'Firm' | 'Failed' | '2y+Done';
}

const mockCargoData: CargoData[] = [
  {
    id: '1',
    account: 'CERCOLINES',
    tags: ['VIP', 'HIGH VOLUME'],
    loadingPort: 'BARCELONA',
    dischargingPort: 'HAIFA',
    cargoType: 'Grain',
    quantity: '25,000 mt',
    laycan: '05.11.2025 - 12.2025',
    offers: 3,
    freightIndex: 'REG_2X',
    status: 'On Order'
  },
  {
    id: '2',
    account: 'AREGUELLES',
    tags: ['REGULAR'],
    loadingPort: 'ROEDERBURG RELIEF',
    dischargingPort: 'ISKENDERUN RELIEF',
    cargoType: 'Coal',
    quantity: '7,500 mt',
    laycan: '11.11.2025 - 01.11.2025',
    offers: 7,
    freightIndex: '--',
    status: 'Firm'
  },
  {
    id: '3',
    account: 'PODAX',
    tags: [],
    loadingPort: 'BARCELONA',
    dischargingPort: 'GIJON',
    cargoType: 'Steel Coil',
    quantity: '3,200 mt',
    laycan: '05.11.2025 - 15.11.2025',
    offers: 0,
    freightIndex: 'REG_2X',
    status: 'Failed'
  },
  {
    id: '4',
    account: 'PODAX',
    tags: [],
    loadingPort: 'BARCELONA',
    dischargingPort: 'GIJON',
    cargoType: 'Steel Coil',
    quantity: '15,000 mt',
    laycan: '05.11.2025 - 15.11.2025',
    offers: 2,
    freightIndex: 'REG_2X',
    status: '2y+Done'
  },
  {
    id: '5',
    account: 'KING-CEDAR',
    tags: ['VIP'],
    loadingPort: 'BARCELONA',
    dischargingPort: 'ALEXANDRIA',
    cargoType: 'Grain',
    quantity: '30,000 mt',
    laycan: '12.11.2025 - 21.11.2025',
    offers: 5,
    freightIndex: 'REG_2X',
    status: 'On Order'
  },
  {
    id: '6',
    account: 'ATLAS',
    tags: [],
    loadingPort: 'GIJON',
    dischargingPort: 'GIJON',
    cargoType: 'Clinker',
    quantity: '22,000 mt',
    laycan: '18.11.2025 - 25.11.2025',
    offers: 1,
    freightIndex: '--',
    status: 'Firm'
  },
];

interface CargoTableProps {
  onFilterClick: () => void;
}

export function CargoTable({ onFilterClick }: CargoTableProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'On Order':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Firm':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Failed':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case '2y+Done':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <Tabs defaultValue="cargo" className="flex flex-col h-full">
      <div className="flex flex-col h-full bg-[#0F1216] rounded-2xl border border-white/10">
        {/* Header */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between mb-4">
            <TabsList className="bg-white/5 border border-white/10 p-1">
              <TabsTrigger 
                value="cargo" 
                className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-gray-400"
              >
                Cargo
              </TabsTrigger>
              <TabsTrigger 
                value="orders" 
                className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-gray-400"
              >
                Orders
              </TabsTrigger>
            </TabsList>
            <Button 
              className="bg-[#25D366] hover:bg-[#20BD5A] text-white rounded-xl"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Cargo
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
        <TabsContent value="cargo" className="flex-1 overflow-auto mt-0">
          <div className="h-full overflow-auto">
            <table className="w-full">
              <thead className="sticky top-0 bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm">
                <tr className="border-b border-white/10">
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">ACCOUNT / TAGS</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">LOADING PORT</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">DISCHARGING PORT</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">CARGO TYPE</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">QUANTITY</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">LAYCAN</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">OFFERS</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">INDEX</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold tracking-wider">STATUS</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {mockCargoData.map((cargo, index) => (
                  <tr
                    key={cargo.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <div className="text-sm text-white font-medium">{cargo.account}</div>
                      <div className="flex gap-1 mt-1">
                        {cargo.tags.map((tag, i) => (
                          <Badge
                            key={i}
                            variant="outline"
                            className="text-xs bg-blue-500/10 text-blue-400 border-blue-500/30"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-300">{cargo.loadingPort}</td>
                    <td className="px-4 py-3 text-sm text-gray-300">{cargo.dischargingPort}</td>
                    <td className="px-4 py-3">
                      <Badge 
                        variant="outline" 
                        className="bg-green-500/10 text-green-400 border-green-500/30"
                      >
                        {cargo.cargoType}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-300">{cargo.quantity}</td>
                    <td className="px-4 py-3 text-sm text-gray-300">{cargo.laycan}</td>
                    <td className="px-4 py-3">
                      {cargo.offers > 0 ? (
                        <Badge className="bg-[#1E90FF]/20 text-[#1E90FF] border-[#1E90FF]/30">
                          {cargo.offers}
                        </Badge>
                      ) : (
                        <span className="text-gray-500">--</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-300">{cargo.freightIndex}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={getStatusColor(cargo.status)}
                      >
                        {cargo.status}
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
        
        <TabsContent value="orders" className="flex-1 overflow-auto mt-0">
          <div className="h-full flex items-center justify-center text-gray-400">
            No orders yet
          </div>
        </TabsContent>
      </div>
    </Tabs>
  );
}

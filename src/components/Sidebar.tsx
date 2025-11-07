import { 
  LayoutDashboard, 
  RefreshCw, 
  Package, 
  Ship, 
  Calculator, 
  TrendingUp, 
  FileText, 
  Settings 
} from 'lucide-react';

interface SidebarProps {
  activeItem: string;
  onItemClick: (item: string) => void;
}

export function Sidebar({ activeItem, onItemClick }: SidebarProps) {
  const menuItems = [
    { id: 'trading-desk', label: 'Trading Desk', icon: LayoutDashboard },
    { id: 'exchange', label: 'Exchange', icon: RefreshCw },
    { id: 'cargo', label: 'Cargo', icon: Package },
    { id: 'fleet', label: 'Fleet', icon: Ship },
    { id: 'calculator', label: 'Calculator', icon: Calculator },
    { id: 'markets', label: 'Markets', icon: TrendingUp },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-64 h-screen flex flex-col" style={{
      background: 'linear-gradient(180deg, #0A0D12 0%, #151820 100%)'
    }}>
      {/* Logo & User Info */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#25D366] to-[#1E90FF] flex items-center justify-center">
            <Ship className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-white">Marinsco</div>
            <div className="text-xs text-gray-400">Trading Desk</div>
          </div>
        </div>
        <div className="pt-4 border-t border-white/5">
          <div className="text-sm text-white">B. Demiray</div>
          <div className="text-xs text-gray-400">info@marinsco.com</div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onItemClick(item.id)}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-xl
                transition-all duration-200
                ${isActive 
                  ? 'bg-white/10 text-white shadow-lg' 
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }
              `}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10">
        <div className="text-xs text-gray-500 text-center">
          © 2025 Marinsco
        </div>
      </div>
    </div>
  );
}

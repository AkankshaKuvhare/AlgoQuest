declare module 'lucide-react' {
  import * as React from 'react';

  export interface LucideProps extends React.SVGProps<SVGSVGElement> {
    size?: string | number;
    color?: string;
    strokeWidth?: string | number;
  }

  export type Icon = React.FC<LucideProps>;

  export const Swords: Icon;
  export const LayoutDashboard: Icon;
  export const Home: Icon;
  export const Menu: Icon;
  export const X: Icon;
  export const LogIn: Icon;
  export const LogOut: Icon;
  export const UserPlus: Icon;
  export const Code2: Icon;
  export const Zap: Icon;
  export const BarChart3: Icon;
  export const Trophy: Icon;
  export const ArrowRight: Icon;
  export const ShieldCheck: Icon;
  export const Shield: Icon;
  export const AlertCircle: Icon;
  export const Cpu: Icon;
  export const Lock: Icon;
  export const Mail: Icon;
  export const User: Icon;
  export const Activity: Icon;
  export const Server: Icon;
  export const RefreshCw: Icon;
  export const Target: Icon;
  export const BarChart2: Icon;
  export const Clock: Icon;
  export const Sparkles: Icon;
  export const ArrowUpRight: Icon;
  export const Award: Icon;
  export const Flame: Icon;
  export const Calendar: Icon;
  export const Play: Icon;
  export const Pause: Icon;
  export const RotateCcw: Icon;
  export const SkipBack: Icon;
  export const SkipForward: Icon;
  export const FastForward: Icon;
  export const Gauge: Icon;
  export const CheckCircle2: Icon;
  export const XCircle: Icon;
  export const Info: Icon;
  export const Sliders: Icon;
  export const HelpCircle: Icon;
  export const Check: Icon;
  export const Shuffle: Icon;
  export const Layers: Icon;
  export const Crown: Icon;
  export const Medal: Icon;
  export const Flag: Icon;
  export const GraduationCap: Icon;
  export const BookOpen: Icon;
  export const Lightbulb: Icon;
  export const Compass: Icon;
  export const ChevronRight: Icon;
}

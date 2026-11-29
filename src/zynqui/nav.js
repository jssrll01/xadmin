import { LayoutDashboard, Table, Database, Network, Terminal, Activity, ScrollText, Search, Download, KeyRound, HardDrive } from 'lucide-react';

export const ZYNQUI_GROUPS = [
  { id: 'zq-overview', label: 'Overview', items: [['/', 'Dashboard', LayoutDashboard]] },
  { id: 'zq-control', label: 'Control pages', items: [['/db', 'Tables (add, edit, delete)', Database], ['/data', 'Data Manager', Table]] },
  { id: 'zq-system', label: 'Data and System', items: [
    ['/schema', 'Schema', Network], ['/sql', 'SQL editor', Terminal], ['/health', 'Health', Activity], ['/backup', 'Backup', HardDrive],
    ['/audit', 'Audit log', ScrollText], ['/audit-search', 'Audit search', Search], ['/audit-export', 'Audit export', Download],
    ['/admin-sessions', 'Admin sessions', KeyRound]] },
];

import { LayoutDashboard, Table, Database, Network, Terminal, Activity, ScrollText, Search, Download, KeyRound, HardDrive } from 'lucide-react';

export const XENTRA_GROUPS = [
  { id: 'xe-overview', label: 'Overview', items: [['/', 'Dashboard', LayoutDashboard]] },
  { id: 'xe-control', label: 'Control pages', items: [['/db', 'Tables (add, edit, delete)', Database], ['/data', 'Data Manager', Table]] },
  { id: 'xe-system', label: 'Data and System', items: [
    ['/schema', 'Schema', Network], ['/sql', 'SQL editor', Terminal], ['/health', 'Health', Activity], ['/backup', 'Backup', HardDrive],
    ['/audit', 'Audit log', ScrollText], ['/audit-search', 'Audit search', Search], ['/audit-export', 'Audit export', Download],
    ['/admin-sessions', 'Admin sessions', KeyRound]] },
];

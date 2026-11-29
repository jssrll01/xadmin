echo "== wiring =="; grep -n "Dashboard" src/App.jsx | cut -c1-120
wc -l src/pages/Dashboard.jsx src/pages/DashboardMain.jsx src/analytics/*.jsx src/analytics/*.js src/components/AnimatedNumber.jsx 2>/dev/null
echo; echo "== Dashboard.jsx =="; cut -c1-170 src/pages/Dashboard.jsx
echo; echo "== DashboardMain.jsx =="; cut -c1-170 src/pages/DashboardMain.jsx
echo; echo "== DashboardHub.jsx (first 220 lines) =="; cut -c1-170 src/analytics/DashboardHub.jsx | head -n 220
echo; echo "== Panel.jsx and styles.js =="; cut -c1-170 src/analytics/Panel.jsx | head -n 80; cut -c1-170 src/analytics/styles.js | head -n 60
echo; echo "== libs =="; grep -E '"(framer-motion|recharts)"' package.json

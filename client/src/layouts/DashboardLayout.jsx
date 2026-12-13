import Sidebar from "../components/Sidebar.jsx"
import Topbar from "../components/Topbar.jsx"

export default function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-slate-50" >
      <Sidebar />
      <div className="flex-1">
        <Topbar />
        {children}
      </div>
    </div >
  )
};

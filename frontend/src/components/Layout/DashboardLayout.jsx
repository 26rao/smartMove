import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './DashboardLayout.css';

const DashboardLayout = ({ children, isConnected, vehicleCount, congestionScore }) => {
    return (
        <div className="dashboard-layout">
            <Sidebar />

            <div className="main-wrapper">
                <Topbar
                    isConnected={isConnected}
                    vehicleCount={vehicleCount}
                    congestionScore={congestionScore}
                />

                <main className="content-area">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;


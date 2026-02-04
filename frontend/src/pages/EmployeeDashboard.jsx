import { useState, useEffect } from 'react';
import { employeeAPI } from '../services/api';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const COLORS = ['#3b82f6', '#fbbf24', '#ef4444', '#10b981'];

export default function EmployeeDashboard() {
  const [stats, setStats] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveForm, setLeaveForm] = useState({ type: 'Full Day', date: '', reason: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const statsRes = await employeeAPI.getStats();
      const leavesRes = await employeeAPI.getLeaves();
      setStats(statsRes.data);
      setLeaves(leavesRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    try {
      await employeeAPI.applyLeave(leaveForm);
      setShowLeaveModal(false);
      fetchData();
    } catch (error) {
      alert('Failed to apply leave. Remember the 6-hour rule for non-emergency leaves.');
    }
  };

  if (!stats) return <div className="p-10 text-center">Loading Dashboard...</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <header className="mb-8 flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
           <p className="text-slate-500">Welcome back, {stats.fullName}</p>
        </div>
        <div className="space-x-4">
             <button onClick={() => setShowLeaveModal(true)} className="btn-primary">Apply Leave</button>
             <button className="text-slate-500 hover:text-slate-700 font-medium" onClick={() => {
                 localStorage.clear();
                 window.location.href = '/login';
             }}>Logout</button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card p-6">
          <h3 className="text-sm font-medium text-slate-500">Productivity Score</h3>
          <div className="mt-4 flex items-end">
            <span className="text-4xl font-bold text-primary-600">{stats.score}</span>
            <span className="text-sm text-slate-400 mb-1 ml-2">/ 100</span>
          </div>
        </div>
        <div className="card p-6">
          <h3 className="text-sm font-medium text-slate-500">Weekly Hours</h3>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900">{stats.workedHours}</span>
            <span className="text-sm text-slate-400"> / {stats.allottedHours} h</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 mt-3">
             <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${(stats.workedHours/stats.allottedHours)*100}%` }}></div>
          </div>
        </div>
        <div className="card p-6">
           <h3 className="text-sm font-medium text-slate-500">Burnout Risk</h3>
           <div className={`mt-4 text-2xl font-bold ${stats.burnoutRisk === 'High' ? 'text-red-600' : 'text-green-600'}`}>
               {stats.burnoutRisk}
           </div>
           <p className="text-xs text-slate-400 mt-1">{stats.burnoutMsg}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card p-6 h-80">
           <h3 className="text-lg font-medium text-slate-900 mb-4">Time Distribution</h3>
           <ResponsiveContainer width="100%" height="100%">
             <PieChart>
               <Pie
                 data={stats.timeDistribution}
                 cx="50%"
                 cy="50%"
                 innerRadius={60}
                 outerRadius={80}
                 paddingAngle={5}
                 dataKey="value"
               >
                 {stats.timeDistribution.map((entry, index) => (
                   <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                 ))}
               </Pie>
               <Tooltip />
             </PieChart>
           </ResponsiveContainer>
           <div className="flex justify-center space-x-4 text-xs text-slate-500 mt-2">
               {stats.timeDistribution.map((item, idx) => (
                   <span key={idx} className="flex items-center">
                       <span className="w-3 h-3 rounded-full mr-1" style={{backgroundColor: COLORS[idx]}}></span>
                       {item.name}
                   </span>
               ))}
           </div>
        </div>

        <div className="card p-6 h-80">
            <h3 className="text-lg font-medium text-slate-900 mb-4">Weekly Trend</h3>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.weeklyTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
            </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-6">
          <h3 className="text-lg font-medium text-slate-900 mb-4">Recent Leaves</h3>
          <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-left text-slate-500">
                  <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                      <tr>
                          <th className="px-6 py-3">Type</th>
                          <th className="px-6 py-3">Date</th>
                          <th className="px-6 py-3">Status</th>
                      </tr>
                  </thead>
                  <tbody>
                      {leaves.map((leave) => (
                          <tr key={leave.id} className="bg-white border-b hover:bg-slate-50">
                              <td className="px-6 py-4 font-medium text-slate-900">{leave.type}</td>
                              <td className="px-6 py-4">{leave.date}</td>
                              <td className="px-6 py-4">
                                  <span className={`px-2 py-1 rounded text-xs text-white ${leave.status === 'Approved' ? 'bg-green-500' : leave.status === 'Rejected' ? 'bg-red-500' : 'bg-yellow-500'}`}>
                                      {leave.status}
                                  </span>
                              </td>
                          </tr>
                      ))}
                      {leaves.length === 0 && <tr><td colSpan="3" className="px-6 py-4 text-center">No leave history</td></tr>}
                  </tbody>
              </table>
          </div>
      </div>

      {showLeaveModal && (
          <div className="fixed inset-0 bg-slate-500 bg-opacity-75 flex items-center justify-center z-50">
               <div className="bg-white rounded-lg p-6 max-w-sm w-full">
                   <h3 className="text-lg font-medium text-slate-900 mb-4">Apply Leave</h3>
                   <form onSubmit={handleApplyLeave}>
                       <div className="mb-4">
                           <label className="label-text">Type</label>
                           <select className="input-field" 
                              value={leaveForm.type} 
                              onChange={e => setLeaveForm({...leaveForm, type: e.target.value})}>
                               <option>Full Day</option>
                               <option>Half Day</option>
                               <option>Permission</option>
                               <option>Sick Leave</option>
                           </select>
                       </div>
                       <div className="mb-4">
                           <label className="label-text">Date</label>
                           <input type="date" className="input-field" required
                               value={leaveForm.date}
                               onChange={e => setLeaveForm({...leaveForm, date: e.target.value})}
                           />
                       </div>
                       <div className="mb-4">
                           <label className="label-text">Reason</label>
                           <textarea className="input-field" required
                               value={leaveForm.reason}
                               onChange={e => setLeaveForm({...leaveForm, reason: e.target.value})}
                           ></textarea>
                       </div>
                       <div className="flex justify-end space-x-3">
                           <button type="button" onClick={() => setShowLeaveModal(false)} className="btn-secondary">Cancel</button>
                           <button type="submit" className="btn-primary">Submit</button>
                       </div>
                   </form>
               </div>
          </div>
      )}
    </div>
  );
}
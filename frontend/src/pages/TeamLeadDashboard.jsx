import { useState, useEffect } from 'react';
import { teamAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

export default function TeamLeadDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [members, setMembers] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  const teamId = user?.team_id;

  useEffect(() => {
    if (teamId) {
      fetchTeamData(teamId);
    }
  }, [teamId]);

  const fetchTeamData = async (id) => {
    try {
      const [statsRes, membersRes, leavesRes] = await Promise.all([
        teamAPI.getTeamStats(id),
        teamAPI.getTeamMembers(id),
        teamAPI.getTeamLeaveRequests(id)
      ]);
      setStats(statsRes.data);
      setMembers(membersRes.data);
      setLeaves(leavesRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleLeaveAction = async (leaveId, status) => {
      try {
          await teamAPI.approveLeave(leaveId, status);
          fetchTeamData(teamId);
      } catch (e) {
          alert('Action failed');
      }
  };

  if (!teamId) return <div className="p-10 text-center">You are not assigned to a team.</div>;
  if (!stats) return <div className="p-10 text-center">Loading Team Data...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
        <nav className="bg-white shadow-sm mb-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center"><h1 className="text-xl font-bold text-primary-600">Team Lead Portal</h1></div>
                    <div className="flex items-center space-x-4">
                         <button onClick={() => setActiveTab('overview')} className={`text-sm font-medium ${activeTab === 'overview' ? 'text-primary-600' : 'text-slate-500'}`}>Overview</button>
                         <button onClick={() => setActiveTab('members')} className={`text-sm font-medium ${activeTab === 'members' ? 'text-primary-600' : 'text-slate-500'}`}>Members</button>
                         <button onClick={() => setActiveTab('approvals')} className={`text-sm font-medium ${activeTab === 'approvals' ? 'text-primary-600' : 'text-slate-500'}`}>Approvals</button>
                         <div className="h-6 w-px bg-slate-300 mx-2"></div>
                         <button className="text-slate-500 hover:text-slate-700" onClick={() => { localStorage.clear(); window.location.href = '/login'; }}>Logout</button>
                    </div>
                </div>
            </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {activeTab === 'overview' && stats && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="card p-6"><h3 className="text-sm font-medium text-slate-500">Team Score</h3><p className="mt-2 text-3xl font-bold text-slate-900">{stats.avgScore}</p></div>
                        <div className="card p-6"><h3 className="text-sm font-medium text-slate-500">Active Members</h3><p className="mt-2 text-3xl font-bold text-slate-900">{stats.activeCount}/{stats.totalCount}</p></div>
                        <div className="card p-6"><h3 className="text-sm font-medium text-slate-500">Idle Alert</h3><p className="mt-2 text-3xl font-bold text-yellow-600">{stats.idleCount}</p></div>
                        <div className="card p-6"><h3 className="text-sm font-medium text-slate-500">Burnout Risk</h3><p className="mt-2 text-3xl font-bold text-red-600">{stats.burnoutCount}</p></div>
                    </div>
                    <div className="card p-6 h-96">
                        <h3 className="text-lg font-medium text-slate-900 mb-4">Member Performance (Today)</h3>
                        <ResponsiveContainer width="100%" height="100%"><BarChart data={members} layout="vertical" margin={{ left: 50 }}><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" domain={[0, 100]} /><YAxis dataKey="name" type="category" width={120} /><Tooltip /><Legend /><Bar dataKey="score" fill="#3b82f6" name="Productivity Score" /></BarChart></ResponsiveContainer>
                    </div>
                </div>
            )}
            {activeTab === 'members' && (
                <div className="card overflow-hidden">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Employee</th><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Score</th><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Work Hours (Today)</th></tr></thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {members.map(member => (<tr key={member.id}><td className="px-6 py-4 whitespace-nowrap"><div className="flex items-center"><div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">{member.name.charAt(0)}</div><div className="ml-4"><div className="text-sm font-medium text-slate-900">{member.name}</div><div className="text-sm text-slate-500">{member.email}</div></div></div></td><td className="px-6 py-4 whitespace-nowrap"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${member.isOnline ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}`}>{member.isOnline ? 'Online' : 'Offline'}</span></td><td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-bold">{member.score}</td><td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{member.workedHours} / {member.allottedHours}</td></tr>))}
                        </tbody>
                    </table>
                </div>
            )}
            {activeTab === 'approvals' && (
                <div className="card p-6">
                    <h3 className="text-lg font-medium text-slate-900 mb-4">Pending Leave Requests</h3>
                    {leaves.length === 0 ? (<p className="text-slate-500">No pending requests.</p>) : (<ul className="divide-y divide-slate-200">{leaves.map(leave => (<li key={leave.id} className="py-4 flex justify-between items-center"><div><p className="text-sm font-medium text-slate-900">{leave.employeeName}</p><p className="text-sm text-slate-500">{leave.type} on {format(new Date(leave.start_date), 'MMM dd, yyyy')}</p>{leave.is_late_request && <p className="text-xs text-red-500">Late Request</p>}</div><div className="space-x-3"><button onClick={() => handleLeaveAction(leave.id, 'Approved')} className="text-green-600 hover:text-green-800 font-medium text-sm">Approve</button><button onClick={() => handleLeaveAction(leave.id, 'Rejected')} className="text-red-600 hover:text-red-800 font-medium text-sm">Reject</button></div></li>))}</ul>)}
                </div>
            )}
        </main>
    </div>
  );
}
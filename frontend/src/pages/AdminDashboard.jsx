import { useState, useEffect } from 'react';
import { adminAPI, teamAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ArrowLeft, X } from 'lucide-react';

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const TeamDetailView = ({ team, employees, onBack, refreshData }) => {
  const [teamDetails, setTeamDetails] = useState({ members: [], stats: null });
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showEditTeamModal, setShowEditTeamModal] = useState(false);
  
  const unassignedEmployees = employees.filter(emp => !emp.team_id && emp.role === 'EMPLOYEE');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [editedTeam, setEditedTeam] = useState({});

  const fetchDetails = async () => {
    try {
      const [membersRes, statsRes] = await Promise.all([
        teamAPI.getTeamMembers(team.id),
        teamAPI.getTeamStats(team.id)
      ]);
      setTeamDetails({ members: membersRes.data, stats: statsRes.data });
      setEditedTeam({ ...team, leaderId: team.lead_id });
    } catch (error) { console.error(error); }
  };

  useEffect(() => {
    fetchDetails();
  }, [team]);
  
  const handleAddMembers = async () => {
    try {
      await teamAPI.addTeamMembers(team.id, { user_ids: selectedMembers });
      setShowAddMemberModal(false);
      setSelectedMembers([]);
      fetchDetails();
      refreshData();
    } catch (error) {
      alert("Failed to add members.");
    }
  };
  
  const handleRemoveMember = async (userId) => {
    if (window.confirm("Are you sure you want to remove this member?")) {
      try {
        await teamAPI.removeTeamMember(team.id, userId);
        fetchDetails();
        refreshData();
      } catch (error) {
        alert("Failed to remove member.");
      }
    }
  };
  
  const handleEditTeam = async (e) => {
    e.preventDefault();
    try {
      await teamAPI.updateTeam(team.id, editedTeam);
      setShowEditTeamModal(false);
      fetchDetails();
      refreshData();
    } catch (error) {
      alert("Failed to update team.");
    }
  };

  const handleCheckboxChange = (employeeId) => {
    setSelectedMembers(prev => prev.includes(employeeId) ? prev.filter(id => id !== employeeId) : [...prev, employeeId]);
  };

  return (
    <div>
      <button onClick={onBack} className="flex items-center text-sm font-medium text-slate-600 hover:text-slate-900 mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Teams
      </button>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">{team.name} - Team Dashboard</h2>
        <button onClick={() => setShowEditTeamModal(true)} className="btn-secondary">Edit Team</button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="card p-6"><h3 className="text-sm font-medium text-slate-500">Avg Productivity</h3><p className="mt-2 text-3xl font-bold text-slate-900">{teamDetails.stats?.avgScore || 0}</p></div>
        <div className="card p-6"><h3 className="text-sm font-medium text-slate-500">Active Members</h3><p className="mt-2 text-3xl font-bold text-slate-900">{teamDetails.stats?.activeCount || 0}/{teamDetails.stats?.totalCount || 0}</p></div>
        <div className="card p-6"><h3 className="text-sm font-medium text-slate-500">Burnout Risk</h3><p className="mt-2 text-3xl font-bold text-red-600">{teamDetails.stats?.burnoutCount || 0}</p></div>
      </div>

      <div className="card p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-medium">Team Members ({teamDetails.members.length})</h3>
            <p className="text-sm text-slate-500">Team Lead: {teamDetails.stats?.leadName || 'Not Assigned'}</p>
          </div>
          <button onClick={() => setShowAddMemberModal(true)} className="btn-primary">Add Members</button>
        </div>
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50"><tr><th className="px-4 py-2 text-left">Name</th><th className="px-4 py-2 text-left">Status</th><th className="px-4 py-2 text-left">Score (Today)</th><th className="px-4 py-2 text-center">Action</th></tr></thead>
          <tbody>
            {teamDetails.members.map(member => (
              <tr key={member.id}>
                <td className="px-4 py-2 font-medium">{member.name}</td>
                <td className="px-4 py-2"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${member.isOnline ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}`}>{member.isOnline ? 'Online' : 'Offline'}</span></td>
                <td className="px-4 py-2">{member.score}</td>
                <td className="px-4 py-2 text-center">
                  <button onClick={() => handleRemoveMember(member.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {showAddMemberModal && (
         <div className="fixed inset-0 bg-slate-500 bg-opacity-75 flex items-center justify-center z-50">
           <div className="bg-white rounded-lg p-6 max-w-md w-full">
             <div className="flex justify-between items-center mb-4">
               <h3 className="text-lg font-medium">Add Members to {team.name}</h3>
               <button onClick={() => setShowAddMemberModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
             </div>
             <div className="space-y-2 max-h-60 overflow-y-auto">
                {unassignedEmployees.length > 0 ? unassignedEmployees.map(emp => (
                  <div key={emp.id} className="flex items-center">
                    <input type="checkbox" id={`emp-${emp.id}`} checked={selectedMembers.includes(emp.id)} onChange={() => handleCheckboxChange(emp.id)} className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500" />
                    <label htmlFor={`emp-${emp.id}`} className="ml-3 block text-sm font-medium text-slate-700">{emp.full_name}</label>
                  </div>
                )) : <p className="text-slate-500">No unassigned employees found.</p>}
             </div>
             <div className="flex justify-end space-x-3 mt-6">
               <button type="button" onClick={() => {setShowAddMemberModal(false); setSelectedMembers([]);}} className="btn-secondary">Cancel</button>
               <button onClick={handleAddMembers} className="btn-primary" disabled={selectedMembers.length === 0}>Add Selected</button>
             </div>
           </div>
         </div>
      )}
      
      {showEditTeamModal && (
          <div className="fixed inset-0 bg-slate-500 bg-opacity-75 flex items-center justify-center z-50 overflow-y-auto py-10">
              <div className="bg-white rounded-lg p-6 max-w-md w-full">
                  <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-medium">Edit Team: {editedTeam.name}</h3><button onClick={() => setShowEditTeamModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button></div>
                  <form onSubmit={handleEditTeam}>
                      <div className="mb-4"><label className="label-text">Team Name</label><input type="text" className="input-field" value={editedTeam.name || ''} onChange={e => setEditedTeam({...editedTeam, name: e.target.value})} required /></div>
                      <div className="mb-4"><label className="label-text">Allotted Hours / Week</label><input type="number" className="input-field" value={editedTeam.allottedHours === '' ? '' : (editedTeam.allottedHours || 0)} onChange={e => setEditedTeam({...editedTeam, allottedHours: e.target.value === '' ? '' : parseInt(e.target.value)})} required /></div>
                      <div className="mb-4"><label className="label-text">Team Lead</label><select className="input-field" value={editedTeam.leaderId || ''} onChange={e => setEditedTeam({...editedTeam, leaderId: e.target.value ? parseInt(e.target.value) : null})}><option value="">No Team Lead</option>{employees.filter(emp => emp.role === 'TEAM_ADMIN').map(emp => (<option key={emp.id} value={emp.id}>{emp.full_name}</option>))}</select></div>
                      <div className="mb-4"><label className="label-text">Working Days</label><div className="grid grid-cols-3 gap-2">{DAYS_OF_WEEK.map(day => (<div key={day} className="flex items-center"><input type="checkbox" id={day} checked={editedTeam.working_days?.includes(day) || false} onChange={e => { const currentDays = editedTeam.working_days || []; const newDays = e.target.checked ? [...currentDays, day] : currentDays.filter(d => d !== day); setEditedTeam({...editedTeam, working_days: newDays}); }} className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500" /><label htmlFor={day} className="ml-2 text-sm text-slate-700">{day}</label></div>))}</div></div>
                      <div className="grid grid-cols-2 gap-4">
                          <div><label className="label-text">Shift Start</label><input type="time" className="input-field" value={editedTeam.shift_start_time || ''} onChange={e => setEditedTeam({...editedTeam, shift_start_time: e.target.value})} /></div>
                          <div><label className="label-text">Shift End</label><input type="time" className="input-field" value={editedTeam.shift_end_time || ''} onChange={e => setEditedTeam({...editedTeam, shift_end_time: e.target.value})} /></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                           <div><label className="label-text">Lunch Start</label><input type="time" className="input-field" value={editedTeam.lunch_start_time || ''} onChange={e => setEditedTeam({...editedTeam, lunch_start_time: e.target.value})} /></div>
                           <div><label className="label-text">Lunch End</label><input type="time" className="input-field" value={editedTeam.lunch_end_time || ''} onChange={e => setEditedTeam({...editedTeam, lunch_end_time: e.target.value})} /></div>
                      </div>
                      <div className="flex justify-end space-x-3 pt-4"><button type="button" onClick={() => setShowEditTeamModal(false)} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">Save Changes</button></div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showCompanySettingsModal, setShowCompanySettingsModal] = useState(false);

  const [newTeam, setNewTeam] = useState({ name: '', allottedHours: 40, working_days: DAYS_OF_WEEK.slice(0, 5), shift_start_time: '09:00', shift_end_time: '17:00', lunch_start_time: '13:00', lunch_end_time: '14:00' });
  const [newEmployee, setNewEmployee] = useState({ fullName: '', email: '', password: '', role: 'EMPLOYEE', teamId: '', allottedHours: 40 });
  const [companySettings, setCompanySettings] = useState({ working_days: [], shift_start_time: '09:00', shift_end_time: '17:00', lunch_start_time: '13:00', lunch_end_time: '14:00' });

  const fetchData = async () => {
    try {
      const [statsRes, teamsRes, empRes, settingsRes] = await Promise.all([adminAPI.getCompanyStats(), adminAPI.getTeams(), adminAPI.getEmployees(), adminAPI.getCompanySettings()]);
      setStats(statsRes.data);
      setTeams(teamsRes.data);
      setEmployees(empRes.data);
      setCompanySettings(settingsRes.data);
    } catch (error) { console.error(error); }
  };
  
  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createTeam(newTeam);
      setShowTeamModal(false); 
      setNewTeam({ name: '', allottedHours: 40, working_days: DAYS_OF_WEEK.slice(0, 5), shift_start_time: '09:00', shift_end_time: '17:00', lunch_start_time: '13:00', lunch_end_time: '14:00' });
      fetchData();
    } catch (error) { alert('Failed to create team'); }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    const payload = {...newEmployee, teamId: newEmployee.teamId ? parseInt(newEmployee.teamId, 10) : null, allottedHours: parseInt(newEmployee.allottedHours, 10)};
    try {
      await adminAPI.addEmployee(payload);
      setShowEmployeeModal(false);
      setNewEmployee({ fullName: '', email: '', password: '', role: 'EMPLOYEE', teamId: '', allottedHours: 40 });
      fetchData();
    } catch (error) {
      const errorMsg = error.response?.data?.detail;
      if (typeof errorMsg === 'string') alert(errorMsg);
      else alert('Failed to add employee.');
    }
  };
  
  const handleUpdateCompanySettings = async (e) => {
      e.preventDefault();
      try {
          await adminAPI.updateCompanySettings(companySettings);
          setShowCompanySettingsModal(false);
          alert('Company settings updated!');
          fetchData();
      } catch (error) {
          alert('Failed to update company settings.');
      }
  };

  const findTeamName = (teamId) => teams.find(t => t.id === teamId)?.name || '-';

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white shadow-sm"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="flex justify-between h-16"><div className="flex"><div className="flex-shrink-0 flex items-center"><h1 className="text-xl font-bold text-primary-600">Company Admin</h1></div><div className="hidden sm:ml-6 sm:flex sm:space-x-8"><button onClick={() => { setActiveTab('overview'); setSelectedTeam(null); }} className={`${activeTab === 'overview' ? 'border-primary-500 text-slate-900' : 'border-transparent text-slate-500'} hover:text-slate-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium`}>Overview</button><button onClick={() => { setActiveTab('teams'); setSelectedTeam(null); }} className={`${activeTab === 'teams' ? 'border-primary-500 text-slate-900' : 'border-transparent text-slate-500'} hover:text-slate-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium`}>Teams</button><button onClick={() => { setActiveTab('employees'); setSelectedTeam(null); }} className={`${activeTab === 'employees' ? 'border-primary-500 text-slate-900' : 'border-transparent text-slate-500'} hover:text-slate-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium`}>Employees</button><button onClick={() => { setActiveTab('settings'); setShowCompanySettingsModal(true); }} className={`${activeTab === 'settings' ? 'border-primary-500 text-slate-900' : 'border-transparent text-slate-500'} hover:text-slate-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium`}>Settings</button></div></div><div className="flex items-center"><button className="text-slate-500 hover:text-slate-700" onClick={() => {localStorage.clear(); window.location.href = '/login';}}>Logout</button></div></div></div></nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {activeTab === 'overview' && stats && (
          <div className="space-y-6"><div className="grid grid-cols-1 gap-5 sm:grid-cols-4"><div className="card p-5"><dt className="text-sm font-medium text-slate-500 truncate">Avg Productivity</dt><dd className="mt-1 text-3xl font-semibold text-slate-900">{stats.avgProductivity}%</dd></div><div className="card p-5"><dt className="text-sm font-medium text-slate-500 truncate">Active Teams</dt><dd className="mt-1 text-3xl font-semibold text-slate-900">{stats.activeTeams}</dd></div><div className="card p-5"><dt className="text-sm font-medium text-slate-500 truncate">Total Employees</dt><dd className="mt-1 text-3xl font-semibold text-slate-900">{stats.totalEmployees}</dd></div><div className="card p-5"><dt className="text-sm font-medium text-slate-500 truncate">Burnout Risk</dt><dd className="mt-1 text-3xl font-semibold text-red-600">{stats.burnoutRisk}%</dd></div></div><div className="card p-6 h-96"><h3 className="text-lg font-medium leading-6 text-slate-900 mb-4">Company Productivity Trend</h3><ResponsiveContainer width="100%" height="100%"><BarChart data={stats.trendData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis domain={[0, 100]} /><Tooltip /><Legend /><Bar dataKey="score" fill="#3b82f6" /></BarChart></ResponsiveContainer></div></div>
        )}
        {activeTab === 'teams' && (
          selectedTeam ? <TeamDetailView team={selectedTeam} employees={employees} onBack={() => {setSelectedTeam(null); fetchData();}} refreshData={fetchData} /> :
          <div className="space-y-6"><div className="flex justify-end"><button onClick={() => setShowTeamModal(true)} className="btn-primary">Create Team</button></div><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{teams.map(team => (<div key={team.id} onClick={() => setSelectedTeam(team)} className="card p-6 cursor-pointer hover:shadow-lg transition-shadow"><h3 className="text-lg font-medium text-slate-900">{team.name}</h3><p className="mt-1 text-sm text-slate-500">Members: {team.memberCount}</p><div className="mt-4"><div className="text-sm text-slate-500">Avg Score</div><div className="text-2xl font-bold text-primary-600">{team.avgScore}</div></div></div>))}</div></div>
        )}
        {activeTab === 'employees' && (
          <div><div className="flex justify-end mb-4"><button onClick={() => setShowEmployeeModal(true)} className="btn-primary">Add Employee</button></div><div className="card overflow-hidden"><table className="min-w-full divide-y divide-slate-200"><thead className="bg-slate-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Role</th><th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Team</th></tr></thead><tbody className="bg-white divide-y divide-slate-200">{employees.map(emp => (<tr key={emp.id}><td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{emp.full_name}</td><td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{emp.role}</td><td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{findTeamName(emp.team_id)}</td></tr>))}</tbody></table></div></div>
        )}
      </main>
      {showTeamModal && (
          <div className="fixed inset-0 bg-slate-500 bg-opacity-75 flex items-center justify-center z-50"><div className="bg-white rounded-lg p-6 max-w-sm w-full"><h3 className="text-lg font-medium text-slate-900 mb-4">Create Team</h3><form onSubmit={handleCreateTeam}><div className="mb-4"><label className="label-text">Team Name</label><input type="text" className="input-field" value={newTeam.name} onChange={e => setNewTeam({...newTeam, name: e.target.value})} required /></div><div className="mb-4"><label className="label-text">Allotted Hours / Week</label><input type="number" className="input-field" value={newTeam.allottedHours} onChange={e => setNewTeam({...newTeam, allottedHours: e.target.value})} required /></div><div className="flex justify-end space-x-3"><button type="button" onClick={() => setShowTeamModal(false)} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">Create</button></div></form></div></div>
      )}
      {showEmployeeModal && (
          <div className="fixed inset-0 bg-slate-500 bg-opacity-75 flex items-center justify-center z-50"><div className="bg-white rounded-lg p-6 max-w-md w-full"><h3 className="text-lg font-medium text-slate-900 mb-4">Add Employee</h3><form onSubmit={handleAddEmployee} className="space-y-4"><div className="grid grid-cols-2 gap-4"><div><label className="label-text">Full Name</label><input type="text" className="input-field" value={newEmployee.fullName} onChange={e => setNewEmployee({...newEmployee, fullName: e.target.value})} required /></div><div><label className="label-text">Email</label><input type="email" className="input-field" value={newEmployee.email} onChange={e => setNewEmployee({...newEmployee, email: e.target.value})} required /></div></div><div><label className="label-text">Password</label><input type="password" className="input-field" value={newEmployee.password} onChange={e => setNewEmployee({...newEmployee, password: e.target.value})} required /></div><div className="grid grid-cols-2 gap-4"><div><label className="label-text">Role</label><select className="input-field" value={newEmployee.role} onChange={e => setNewEmployee({...newEmployee, role: e.target.value})}><option value="EMPLOYEE">Employee</option><option value="TEAM_ADMIN">Team Lead</option></select></div><div><label className="label-text">Team</label><select className="input-field" value={newEmployee.teamId} onChange={e => setNewEmployee({...newEmployee, teamId: e.target.value})}><option value="">No Team</option>{teams.map(t => (<option key={t.id} value={t.id}>{t.name}</option>))}</select></div></div><div><label className="label-text">Allotted Hours / Week</label><input type="number" className="input-field" value={newEmployee.allottedHours} onChange={e => setNewEmployee({...newEmployee, allottedHours: e.target.value})} /></div><div className="flex justify-end space-x-3 pt-4"><button type="button" onClick={() => setShowEmployeeModal(false)} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">Add Employee</button></div></form></div></div>
      )}
      {showCompanySettingsModal && (
          <div className="fixed inset-0 bg-slate-500 bg-opacity-75 flex items-center justify-center z-50 overflow-y-auto py-10">
              <div className="bg-white rounded-lg p-6 max-w-md w-full">
                  <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-medium text-slate-900">Company Settings</h3><button onClick={() => setShowCompanySettingsModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button></div>
                  <form onSubmit={handleUpdateCompanySettings}>
                      <div className="mb-4"><label className="label-text">Working Days</label><div className="grid grid-cols-3 gap-2 mt-2">{DAYS_OF_WEEK.map(day => (<div key={day} className="flex items-center"><input type="checkbox" id={`cs-${day}`} checked={companySettings.working_days?.includes(day) || false} onChange={e => { const currentDays = companySettings.working_days || []; const newDays = e.target.checked ? [...currentDays, day] : currentDays.filter(d => d !== day); setCompanySettings({...companySettings, working_days: newDays}); }} className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500" /><label htmlFor={`cs-${day}`} className="ml-2 text-sm text-slate-700">{day}</label></div>))}</div></div>
                      <div className="grid grid-cols-2 gap-4">
                          <div><label className="label-text">Shift Start</label><input type="time" className="input-field" value={companySettings.shift_start_time || ''} onChange={e => setCompanySettings({...companySettings, shift_start_time: e.target.value})} /></div>
                          <div><label className="label-text">Shift End</label><input type="time" className="input-field" value={companySettings.shift_end_time || ''} onChange={e => setCompanySettings({...companySettings, shift_end_time: e.target.value})} /></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-4">
                           <div><label className="label-text">Lunch Start</label><input type="time" className="input-field" value={companySettings.lunch_start_time || ''} onChange={e => setCompanySettings({...companySettings, lunch_start_time: e.target.value})} /></div>
                           <div><label className="label-text">Lunch End</label><input type="time" className="input-field" value={companySettings.lunch_end_time || ''} onChange={e => setCompanySettings({...companySettings, lunch_end_time: e.target.value})} /></div>
                      </div>
                      <div className="flex justify-end space-x-3 pt-6">
                          <button type="button" onClick={() => setShowCompanySettingsModal(false)} className="btn-secondary">Cancel</button>
                          <button type="submit" className="btn-primary">Save Changes</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};
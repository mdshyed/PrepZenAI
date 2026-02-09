import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuPlus, LuCalendar, LuClock, LuTrash2 } from 'react-icons/lu';
import toast from 'react-hot-toast';
import moment from 'moment';

import { UserContext } from '../../context/userContext';
import { BASE_URL } from '../../utils/apiPaths';
import DashboardLayout from '../../components/Layouts/DashboardLayout';
import Modal from '../../components/Modal';
import CreateSessionForm from './CreateSessionForm';
import DeleteAlertContent from '../../components/DeleteAlertContent';

// Card background colors
const CARD_COLORS = [
  { bgcolor: 'linear-gradient(135deg, #e6f8f3 0%, #f7fcfa 100%)' },
  { bgcolor: 'linear-gradient(135deg, #fef9e7 0%, #fffdf4 100%)' },
  { bgcolor: 'linear-gradient(135deg, #eaf7ff 0%, #f3fbff 100%)' },
  { bgcolor: 'linear-gradient(135deg, #fff2e9 0%, #fff8f3 100%)' },
  { bgcolor: 'linear-gradient(135deg, #e7f6fe 0%, #f4fafd 100%)' },
  { bgcolor: 'linear-gradient(135deg, #f5f5f5 0%, #fbfbfb 100%)' },
];

// Session Card Component
const SessionCard = ({ session, index, onSelect, onDelete }) => {
  const colors = CARD_COLORS[index % CARD_COLORS.length];

  const getInitials = (text) => {
    if (!text) return 'S';
    return text.split(' ').map(word => word[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div
      className="bg-white border border-gray-300/40 rounded-xl p-2 overflow-hidden cursor-pointer hover:shadow-xl shadow-gray-100 relative group transition-all duration-200"
      onClick={onSelect}
    >
      {/* Header Section */}
      <div
        className="rounded-lg p-4 cursor-pointer relative"
        style={{ background: colors.bgcolor }}
      >
        <div className="flex items-start">
          {/* Icon */}
          <div className="flex-shrink-0 w-12 h-12 bg-white rounded-md flex items-center justify-center mr-4">
            <span className="text-xl font-semibold text-black">
              {getInitials(session.role || session.title)}
            </span>
          </div>

          {/* Content */}
          <div className="flex-grow">
            <h2 className="text-[17px] font-medium text-gray-900 mb-1">
              {session.title || session.role}
            </h2>
            <p className="text-xs text-gray-700">
              {session.topicsToFocus || session.topic}
            </p>
          </div>
        </div>

        {/* Delete Button */}
        <button
          className="hidden group-hover:flex items-center gap-2 text-xs text-rose-500 font-medium bg-rose-50 px-3 py-1 rounded text-nowrap border border-rose-100 hover:border-rose-200 cursor-pointer absolute top-2 right-2 transition-all"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(session);
          }}
        >
          <LuTrash2 />
          Delete
        </button>
      </div>

      {/* Footer Section */}
      <div className="px-3 pb-3">
        <div className="flex items-center gap-2 mt-4 flex-wrap">
          <div className="text-[10px] font-medium text-black px-3 py-1 border-[0.5px] border-gray-900 rounded-full">
            Experience: {session.experience || '1-3'} Years
          </div>
          <div className="text-[10px] font-medium text-black px-3 py-1 border-[0.5px] border-gray-900 rounded-full">
            {session.questionCount || 0} Questions
          </div>
          <div className="text-[10px] font-medium text-black px-3 py-1 border-[0.5px] border-gray-900 rounded-full flex items-center gap-1">
            <LuCalendar className="w-3 h-3" />
            {moment(session.updatedAt || session.createdAt).format('MMM DD')}
          </div>
        </div>

        <p className="text-[12px] text-gray-500 font-medium line-clamp-3 mt-3">
          {session.description || 'Interview preparation session'}
        </p>
      </div>
    </div>
  );
};

// Main Dashboard Component
function Dashboard() {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    open: false,
    data: null,
  });

  // Fetch user sessions
  const fetchAllSessions = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      if (!token) {
        console.log('No token found, redirecting to login');
        navigate('/login');
        return;
      }

      console.log('Fetching user sessions...');

      const response = await fetch(`${BASE_URL}/api/sessions/my-sessions`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch sessions');
      }

      const data = await response.json();
      console.log('Sessions fetched:', data);

      setSessions(data.sessions || []);
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  // Delete session
  const deleteSession = async (sessionData) => {
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        toast.error('Authentication required');
        return;
      }

      console.log('Deleting session:', sessionData._id);

      const response = await fetch(`${BASE_URL}/api/sessions/${sessionData._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete session');
      }

      toast.success('Session deleted successfully');
      setOpenDeleteAlert({ open: false, data: null });

      // Refresh sessions
      fetchAllSessions();

    } catch (error) {
      console.error('Failed to delete session:', error);
      toast.error('Failed to delete session');
    }
  };

  // Handle session creation success
  const handleSessionCreated = () => {
    setOpenCreateModal(false);
    fetchAllSessions();
  };

  // Fetch sessions on component mount
  useEffect(() => {
    fetchAllSessions();
  }, []);

  return (
    <DashboardLayout>
      <div className="container mx-auto pt-4 pb-20">
        {/* Header */}
        <div className="px-4 md:px-0 mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            Welcome back, {user?.name || 'User'}!
          </h1>
          <p className="text-gray-600">
            Manage your interview preparation sessions and track your progress.
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading your sessions...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Sessions Grid */}
            {sessions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 px-4 md:px-0">
                {sessions.map((session, index) => (
                  <SessionCard
                    key={session._id}
                    session={session}
                    index={index}
                    onSelect={() => navigate(`/prepzen/${session._id}`)}
                    onDelete={(sessionData) => setOpenDeleteAlert({ open: true, data: sessionData })}
                  />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="flex flex-col items-center justify-center py-20 px-4">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                  <LuCalendar className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-medium text-gray-900 mb-2">
                  No interview sessions yet
                </h3>
                <p className="text-gray-500 text-center mb-6 max-w-md">
                  Create your first interview preparation session to get started with personalized questions and practice.
                </p>
                <button
                  className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors font-medium"
                  onClick={() => setOpenCreateModal(true)}
                >
                  Create Your First Session
                </button>
              </div>
            )}
          </>
        )}

        {/* Floating Add Button */}
        <button
          className="fixed bottom-10 right-10 md:bottom-20 md:right-20 h-14 w-14 flex items-center justify-center bg-gradient-to-r from-[#FF9324] to-[#e99a4b] text-white rounded-full hover:shadow-2xl hover:shadow-orange-300 transition-all duration-300 hover:scale-110 z-50"
          onClick={() => setOpenCreateModal(true)}
          title="Create New Session"
        >
          <LuPlus className="text-2xl" />
        </button>
      </div>

      {/* Create Session Modal */}
      <Modal
        isOpen={openCreateModal}
        onClose={() => setOpenCreateModal(false)}
        hideHeader
      >
        <CreateSessionForm
          onClose={() => setOpenCreateModal(false)}
          onSuccess={handleSessionCreated}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={openDeleteAlert.open}
        onClose={() => setOpenDeleteAlert({ open: false, data: null })}
        title="Confirm Deletion"
      >
        <div className="w-full max-w-md">
          <DeleteAlertContent
            content={`Are you sure you want to delete "${openDeleteAlert.data?.title || 'this session'}"? This action cannot be undone.`}
            onDelete={() => deleteSession(openDeleteAlert.data)}
            onCancel={() => setOpenDeleteAlert({ open: false, data: null })}
          />
        </div>
      </Modal>
    </DashboardLayout>
  );
}

export default Dashboard;

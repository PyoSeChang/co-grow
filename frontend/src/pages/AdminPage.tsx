import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import MemberTable from '../components/admin/MemberTable';
import InquiryTable, { InquiryData } from '../components/admin/InquiryTable';
import InquiryDetailModal from '../components/admin/InquiryDetailModal';
import { memberService, MemberResponse } from '../services/memberService';
import { apiService } from '../services/api';
import { requireAdmin, logout } from '../utils/auth';

function AdminPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState<MemberResponse[]>([]);
  const [recentMembers, setRecentMembers] = useState<MemberResponse[]>([]);
  const [inquiries, setInquiries] = useState<InquiryData[]>([]);
  const [allInquiries, setAllInquiries] = useState<InquiryData[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'members' | 'inquiries'>('dashboard');
  const [admin, setAdmin] = useState<any>(null);

  useEffect(() => {
    try {
      const adminUser = requireAdmin();
      setAdmin(adminUser);
      fetchData();
    } catch (error) {
      alert('관리자 권한이 필요합니다.');
      navigate('/login');
    }
  }, [navigate]);

  const fetchData = async () => {
    try {
      const adminUser = requireAdmin();
      
      // 각 API 호출을 독립적으로 처리
      // 회원 데이터 가져오기
      try {
        const membersRes = await memberService.getAllMembers(adminUser.email);
        if (membersRes.success) setMembers(membersRes.data || []);
      } catch (error) {
        console.error('Failed to fetch members:', error);
      }

      try {
        const recentRes = await memberService.getRecentMembers(adminUser.email);
        if (recentRes.success) setRecentMembers(recentRes.data || []);
      } catch (error) {
        console.error('Failed to fetch recent members:', error);
      }

      // 문의 데이터 가져오기
      try {
        const inquiriesRes = await apiService.getRecentInquiries();
        if (inquiriesRes.success) setInquiries(inquiriesRes.data || []);
      } catch (error) {
        console.error('Failed to fetch recent inquiries:', error);
      }

      try {
        const allInquiriesRes = await apiService.getAllInquiries(0, 50);
        if (allInquiriesRes.success) {
          // 페이지네이션된 응답에서 데이터 추출
          const inquiryData = allInquiriesRes.data?.content || allInquiriesRes.data || [];
          setAllInquiries(inquiryData);
        }
      } catch (error) {
        console.error('Failed to fetch all inquiries:', error);
      }
      
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleMemberUpdate = () => {
    fetchData();
  };

  const handleInquirySelect = (inquiry: InquiryData) => {
    setSelectedInquiry(inquiry);
    setIsModalOpen(true);
  };

  const handleInquiryStatusUpdate = async (inquiryId: number, newStatus: string) => {
    try {
      const response = await apiService.updateInquiryStatus(inquiryId, newStatus);
      
      if (response.success) {
        // 상태 업데이트 성공 시 로컬 상태 업데이트
        setAllInquiries(prev => 
          prev.map(inquiry => 
            inquiry.id === inquiryId 
              ? { ...inquiry, status: newStatus }
              : inquiry
          )
        );
        setSelectedInquiry(prev => 
          prev && prev.id === inquiryId 
            ? { ...prev, status: newStatus }
            : prev
        );
      } else {
        alert('상태 업데이트에 실패했습니다: ' + (response.message || response.error));
      }
    } catch (error) {
      console.error('Failed to update inquiry status:', error);
      alert('상태 업데이트 중 오류가 발생했습니다.');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-brand-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">데이터를 불러오는 중...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">관리자 대시보드</h1>
                <p className="text-sm text-gray-600">안녕하세요, {admin?.name} 관리자님</p>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-100 text-red-700 px-4 py-2 rounded-lg hover:bg-red-200 transition-colors"
              >
                로그아웃
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-8">
              {[
                { key: 'dashboard' as const, label: '대시보드' },
                { key: 'members' as const, label: '회원 관리' },
                { key: 'inquiries' as const, label: '문의 관리' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.key
                      ? 'border-brand-500 text-brand-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">전체 회원</dt>
                        <dd className="text-lg font-medium text-gray-900">{members.length}명</dd>
                      </dl>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">최근 가입자</dt>
                        <dd className="text-lg font-medium text-gray-900">{recentMembers.length}명</dd>
                      </dl>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                          <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">문의 건수</dt>
                        <dd className="text-lg font-medium text-gray-900">{inquiries.length}건</dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Members */}
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">최근 가입 회원</h3>
                </div>
                <div className="p-6">
                  {recentMembers.length > 0 ? (
                    <MemberTable members={recentMembers.slice(0, 5)} onMemberUpdate={handleMemberUpdate} />
                  ) : (
                    <p className="text-gray-500">최근 가입한 회원이 없습니다.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">전체 회원 관리</h2>
                <button
                  onClick={fetchData}
                  className="bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 transition-colors"
                >
                  새로고침
                </button>
              </div>
              <MemberTable members={members} onMemberUpdate={handleMemberUpdate} />
            </div>
          )}

          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">전체 문의 관리</h2>
                  <p className="text-sm text-gray-500">문의 개수: {allInquiries.length}개</p>
                </div>
                <button
                  onClick={fetchData}
                  className="bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 transition-colors"
                >
                  새로고침
                </button>
              </div>
              <InquiryTable 
                inquiries={allInquiries} 
                onInquirySelect={handleInquirySelect}
              />
            </div>
          )}
        </div>
      </div>

      {/* Inquiry Detail Modal */}
      <InquiryDetailModal
        inquiry={selectedInquiry}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedInquiry(null);
        }}
        onStatusUpdate={handleInquiryStatusUpdate}
      />
    </Layout>
  );
}

export default AdminPage;
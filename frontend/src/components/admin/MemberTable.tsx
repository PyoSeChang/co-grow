import { useState } from 'react';
import { MemberResponse, memberService } from '../../services/memberService';
import { requireAdmin } from '../../utils/auth';

interface MemberTableProps {
  members: MemberResponse[];
  onMemberUpdate: () => void;
}

function MemberTable({ members, onMemberUpdate }: MemberTableProps) {
  const [updating, setUpdating] = useState<number | null>(null);

  const handleStatusChange = async (memberId: number, newStatus: string) => {
    try {
      setUpdating(memberId);
      const admin = requireAdmin();
      
      await memberService.updateMemberStatus(memberId, newStatus, admin.email);
      onMemberUpdate();
    } catch (error) {
      console.error('Status update failed:', error);
      alert('상태 변경에 실패했습니다.');
    } finally {
      setUpdating(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      suspended: 'bg-red-100 text-red-800'
    };
    const labels = {
      active: '활성',
      inactive: '비활성',
      suspended: '정지'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const getRoleBadge = (role: string) => {
    const isAdminRole = role === 'admin';
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        isAdminRole ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
      }`}>
        {isAdminRole ? '관리자' : '일반'}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                회원 정보
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                역할
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                상태
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                가입일
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                액션
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {members.map((member) => (
              <tr key={member.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{member.name}</div>
                    <div className="text-sm text-gray-500">{member.email}</div>
                    {member.company && (
                      <div className="text-xs text-gray-400">{member.company}</div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getRoleBadge(member.role)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(member.status)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(member.createdAt).toLocaleDateString('ko-KR')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {member.role !== 'admin' && (
                    <div className="flex space-x-2">
                      {member.status !== 'active' && (
                        <button
                          onClick={() => handleStatusChange(member.id, 'active')}
                          disabled={updating === member.id}
                          className="text-green-600 hover:text-green-900 text-sm font-medium disabled:opacity-50"
                        >
                          {updating === member.id ? '처리중...' : '활성화'}
                        </button>
                      )}
                      {member.status !== 'suspended' && (
                        <button
                          onClick={() => handleStatusChange(member.id, 'suspended')}
                          disabled={updating === member.id}
                          className="text-red-600 hover:text-red-900 text-sm font-medium disabled:opacity-50"
                        >
                          {updating === member.id ? '처리중...' : '정지'}
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {members.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">등록된 회원이 없습니다.</p>
        </div>
      )}
    </div>
  );
}

export default MemberTable;
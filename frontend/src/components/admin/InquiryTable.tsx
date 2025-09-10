import { useState } from 'react';

export interface InquiryFeature {
  featureType: string;
  featureValue: string;
}

export interface InquiryPage {
  pageName: string;
  pageDescription?: string;
  pageOrder: number;
}

export interface InquiryData {
  id: number;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  memberId?: number;
  projectDescription: string;
  projectType: string;
  projectTypeOther?: string;
  design: string;
  additionalRequests?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  features: InquiryFeature[];
  pages: InquiryPage[];
}

interface InquiryTableProps {
  inquiries: InquiryData[];
  onInquirySelect: (inquiry: InquiryData) => void;
}

function InquiryTable({ inquiries, onInquirySelect }: InquiryTableProps) {
  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      REVIEWED: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800'
    };
    const labels = {
      PENDING: '대기중',
      REVIEWED: '검토중',
      COMPLETED: '완료',
      REJECTED: '거절'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  const getProjectTypeBadge = (type: string) => {
    const labels = {
      PUBLISHING: '퍼블리싱 (HTML/CSS/JS)',
      WEBSITE: '웹사이트 (CMS 기반)',
      WEBAPP: '웹앱 (React/Vue 등)',
      SAAS: 'SaaS 플랫폼',
      OTHER: '기타',
      // 소문자도 지원
      publishing: '퍼블리싱 (HTML/CSS/JS)',
      website: '웹사이트 (CMS 기반)',
      webapp: '웹앱 (React/Vue 등)',
      saas: 'SaaS 플랫폼',
      other: '기타'
    };
    
    return (
      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
        {labels[type as keyof typeof labels] || type}
      </span>
    );
  };

  const truncateText = (text: string, maxLength: number = 50) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                문의자 정보
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                프로젝트 정보
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                상태
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                문의일
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                액션
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {inquiries.map((inquiry) => (
              <tr key={inquiry.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{inquiry.name}</div>
                    <div className="text-sm text-gray-500">{inquiry.email}</div>
                    {inquiry.phone && (
                      <div className="text-xs text-gray-400">{inquiry.phone}</div>
                    )}
                    {inquiry.company && (
                      <div className="text-xs text-gray-400">{inquiry.company}</div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      {getProjectTypeBadge(inquiry.projectType)}
                    </div>
                    <div className="text-sm text-gray-600 max-w-xs">
                      {truncateText(inquiry.projectDescription)}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(inquiry.status)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <div>
                    <div>{new Date(inquiry.createdAt).toLocaleDateString('ko-KR')}</div>
                    <div className="text-xs text-gray-400">
                      {new Date(inquiry.createdAt).toLocaleTimeString('ko-KR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => onInquirySelect(inquiry)}
                    className="text-brand-600 hover:text-brand-900 text-sm font-medium"
                  >
                    상세보기
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {inquiries.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">등록된 문의가 없습니다.</p>
        </div>
      )}
    </div>
  );
}

export default InquiryTable;
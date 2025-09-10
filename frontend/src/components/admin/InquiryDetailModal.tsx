import { useState } from 'react';
import { InquiryData } from './InquiryTable';

interface InquiryDetailModalProps {
  inquiry: InquiryData | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdate?: (inquiryId: number, newStatus: string) => void;
}

function InquiryDetailModal({ inquiry, isOpen, onClose, onStatusUpdate }: InquiryDetailModalProps) {
  const [isUpdating, setIsUpdating] = useState(false);

  if (!isOpen || !inquiry) return null;

  const handleStatusUpdate = async (newStatus: string) => {
    if (!onStatusUpdate) return;
    
    setIsUpdating(true);
    try {
      await onStatusUpdate(inquiry.id, newStatus);
    } finally {
      setIsUpdating(false);
    }
  };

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
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  const getProjectTypeLabel = (type: string) => {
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
    return labels[type as keyof typeof labels] || type;
  };

  const getDesignLabel = (design: string) => {
    const labels = {
      HAS_DESIGN: '디자인 시안 있음',
      NEED_DESIGN: '디자인부터 필요',
      // 소문자도 지원
      has_design: '디자인 시안 있음',
      need_design: '디자인부터 필요'
    };
    return labels[design as keyof typeof labels] || design;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-bold text-gray-900">
              문의 상세 정보 #{inquiry.id}
            </h2>
            {getStatusBadge(inquiry.status)}
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex flex-wrap gap-2">
              {['PENDING', 'REVIEWED', 'COMPLETED', 'REJECTED'].map(status => (
                <button
                  key={status}
                  onClick={() => handleStatusUpdate(status)}
                  disabled={inquiry.status === status || isUpdating}
                  className={`px-3 py-1 rounded-lg font-medium text-xs transition-colors ${
                    inquiry.status === status
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-brand-100 text-brand-700 hover:bg-brand-200'
                  } ${isUpdating ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isUpdating ? '처리중...' : (
                    {
                      PENDING: '대기중',
                      REVIEWED: '검토중',
                      COMPLETED: '완료',
                      REJECTED: '거절'
                    }[status]
                  )}
                </button>
              ))}
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* 기본 정보 */}
          <div>
            <h3 className="text-lg font-bold text-brand-600 mb-6">기본 정보</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-base font-bold text-gray-900 mb-2">이름</h4>
                <p className="text-sm text-gray-700 pl-3 border-l-3 border-blue-400">{inquiry.name}</p>
              </div>
              <div>
                <h4 className="text-base font-bold text-gray-900 mb-2">이메일</h4>
                <p className="text-sm text-gray-700 pl-3 border-l-3 border-green-400">{inquiry.email}</p>
              </div>
              {inquiry.phone && (
                <div>
                  <h4 className="text-base font-bold text-gray-900 mb-2">전화번호</h4>
                  <p className="text-sm text-gray-700 pl-3 border-l-3 border-yellow-400">{inquiry.phone}</p>
                </div>
              )}
              {inquiry.company && (
                <div>
                  <h4 className="text-base font-bold text-gray-900 mb-2">회사명</h4>
                  <p className="text-sm text-gray-700 pl-3 border-l-3 border-purple-400">{inquiry.company}</p>
                </div>
              )}
              <div>
                <h4 className="text-base font-bold text-gray-900 mb-2">문의일</h4>
                <p className="text-sm text-gray-700 pl-3 border-l-3 border-orange-400">
                  {new Date(inquiry.createdAt).toLocaleString('ko-KR')}
                </p>
              </div>
            </div>
          </div>

          {/* 프로젝트 정보 */}
          <div>
            <h3 className="text-lg font-bold text-brand-600 mb-6 mt-8">프로젝트 정보</h3>
            <div className="space-y-6">
              <div>
                <h4 className="text-base font-bold text-gray-900 mb-2">프로젝트 타입</h4>
                <p className="text-sm text-gray-700 pl-3 border-l-3 border-blue-400">
                  {getProjectTypeLabel(inquiry.projectType)}
                  {inquiry.projectTypeOther && ` - ${inquiry.projectTypeOther}`}
                </p>
              </div>
              <div>
                <h4 className="text-base font-bold text-gray-900 mb-2">디자인</h4>
                <p className="text-sm text-gray-700 pl-3 border-l-3 border-green-400">{getDesignLabel(inquiry.design)}</p>
              </div>
              <div>
                <h4 className="text-base font-bold text-gray-900 mb-2">프로젝트 설명</h4>
                <p className="text-sm text-gray-700 whitespace-pre-wrap pl-3 border-l-3 border-purple-400">{inquiry.projectDescription}</p>
              </div>
              {inquiry.additionalRequests && (
                <div>
                  <h4 className="text-base font-bold text-gray-900 mb-2">추가 요청사항</h4>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap pl-3 border-l-3 border-orange-400">{inquiry.additionalRequests}</p>
                </div>
              )}
            </div>
          </div>

          {/* 요청 기능 */}
          {inquiry.features && inquiry.features.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-brand-600 mb-6 mt-8">요청 기능</h3>
              <div className="space-y-3">
                {['basic', 'additional', 'custom'].map(featureType => {
                  const features = inquiry.features.filter(f => f.featureType === featureType);
                  if (features.length === 0) return null;
                  
                  const typeLabels = {
                    basic: '기본 기능',
                    additional: '부가 기능', 
                    custom: '커스텀 기능'
                  };
                  
                  return (
                    <div key={featureType}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {typeLabels[featureType as keyof typeof typeLabels]}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {features.map((feature, index) => (
                          <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                            {feature.featureValue}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 페이지 구성 */}
          {inquiry.pages && inquiry.pages.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-brand-600 mb-6 mt-8">페이지 구성</h3>
              <div className="space-y-3">
                {inquiry.pages.map((page, index) => (
                  <div key={index} className="border-l-4 border-brand-500 pl-4">
                    <h4 className="font-medium text-gray-900">{page.pageName}</h4>
                    {page.pageDescription && (
                      <p className="text-sm text-gray-600 mt-1">{page.pageDescription}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default InquiryDetailModal;